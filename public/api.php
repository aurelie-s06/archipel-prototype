<?php
declare(strict_types=1);

const HEROS = ['ignis', 'vespera', 'aria', 'sombrelune'];
const ABSENT_APRES = 20;
const OUBLI_APRES = 900;
const ATTENTE_MAX = 8;
const TAILLE_MAX = 400000;

header('Content-Type: application/json; charset=utf-8');
header('Cache-Control: no-store');
header('X-Accel-Buffering: no');

function repondre(array $donnees, int $code = 200): never
{
    http_response_code($code);
    echo json_encode($donnees, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES);
    exit;
}

function dossier(): string
{
    $dossier = getenv('ARCHIPEL_DONNEES') ?: __DIR__ . '/donnees';
    if (!is_dir($dossier) && !@mkdir($dossier, 0755, true) && !is_dir($dossier)) {
        repondre(['erreur' => 'stockage'], 500);
    }
    if (!is_file($dossier . '/.htaccess')) {
        @file_put_contents($dossier . '/.htaccess', "Require all denied\n");
    }
    return $dossier;
}

function salonVide(): array
{
    return ['id' => bin2hex(random_bytes(6)), 'version' => 0, 'etat' => null, 'commencee' => false, 'places' => [], 'vu' => time()];
}

function estPresent(array $place): bool
{
    return time() - $place['vu'] < ABSENT_APRES;
}

function personne(array $salon): bool
{
    foreach ($salon['places'] as $place) {
        if (estPresent($place)) {
            return false;
        }
    }
    return true;
}

function vider(array &$salon): void
{
    $salon['etat'] = null;
    $salon['commencee'] = false;
    $salon['version']++;
    foreach ($salon['places'] as $heros => $place) {
        $salon['places'][$heros]['pret'] = false;
    }
}

function nettoyer(array &$salon): void
{
    if ($salon['etat'] !== null && personne($salon) && time() - $salon['vu'] > OUBLI_APRES) {
        vider($salon);
    }
    if (!$salon['commencee']) {
        foreach ($salon['places'] as $heros => $place) {
            if (!estPresent($place)) {
                unset($salon['places'][$heros]);
            }
        }
    }
}

function avecSalon(callable $agir): mixed
{
    $fichier = fopen(dossier() . '/salon.json', 'c+');
    if (!$fichier || !flock($fichier, LOCK_EX)) {
        repondre(['erreur' => 'stockage'], 500);
    }
    $brut = stream_get_contents($fichier);
    $salon = json_decode($brut ?: '', true);
    if (!is_array($salon) || !isset($salon['id'], $salon['version'], $salon['places'])) {
        $salon = salonVide();
    }
    nettoyer($salon);
    $resultat = $agir($salon);
    $nouveau = json_encode($salon, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES);
    if ($nouveau !== $brut) {
        rewind($fichier);
        ftruncate($fichier, 0);
        fwrite($fichier, $nouveau);
        fflush($fichier);
    }
    flock($fichier, LOCK_UN);
    fclose($fichier);
    return $resultat;
}

function herosDe(array $salon, string $cle): ?string
{
    foreach ($salon['places'] as $heros => $place) {
        if ($place['cle'] === $cle) {
            return $heros;
        }
    }
    return null;
}

function vue(array $salon, string $cle, array $demande): array
{
    $places = [];
    foreach (HEROS as $heros) {
        $place = $salon['places'][$heros] ?? null;
        $places[$heros] = $place ? ['present' => estPresent($place), 'pret' => $place['pret']] : null;
    }
    $vue = [
        'id' => $salon['id'],
        'version' => $salon['version'],
        'moi' => herosDe($salon, $cle),
        'places' => $places,
        'commencee' => $salon['commencee'],
        'maintenant' => (int) floor(microtime(true) * 1000),
    ];
    $vue['signature'] = md5(json_encode([$vue['moi'], $places, $salon['commencee']]));
    $aJour = ($demande['id'] ?? null) === $salon['id'] && ($demande['version'] ?? null) === $salon['version'];
    if (!$aJour && $vue['moi'] !== null) {
        $vue['etat'] = $salon['etat'];
    }
    return $vue;
}

if (($_SERVER['REQUEST_METHOD'] ?? '') !== 'POST') {
    repondre(['erreur' => 'methode'], 405);
}
$corps = file_get_contents('php://input', false, null, 0, TAILLE_MAX + 1);
if (strlen($corps) > TAILLE_MAX) {
    repondre(['erreur' => 'taille'], 413);
}
$demande = json_decode($corps, true);
$jeton = is_array($demande) ? ($demande['jeton'] ?? '') : '';
if (!is_string($jeton) || !preg_match('/^[a-f0-9]{32}$/', $jeton)) {
    repondre(['erreur' => 'demande'], 400);
}
$cle = hash('sha256', $jeton);
$action = $demande['action'] ?? '';

$reponse = avecSalon(function (array &$salon) use ($cle, $action, $demande): array {
    $moi = herosDe($salon, $cle);
    if ($action === 'sonder') {
        $place = $moi !== null ? $salon['places'][$moi] : null;
        return vue($salon, $cle, $demande) + ['reprise' => $place !== null && ($place['parti'] || !estPresent($place))];
    }
    if ($moi !== null) {
        $salon['places'][$moi]['parti'] = false;
        $salon['places'][$moi]['vu'] = time();
        $salon['vu'] = time();
    }
    $refus = null;

    switch ($action) {
        case 'suivre':
            break;

        case 'prendre':
            $heros = $demande['heros'] ?? '';
            if (!in_array($heros, HEROS, true) || $heros === $moi) {
                break;
            }
            $occupant = $salon['places'][$heros] ?? null;
            if ($occupant && estPresent($occupant)) {
                $refus = 'pris';
                break;
            }
            if ($salon['commencee'] && ($moi !== null || !$occupant)) {
                $refus = 'commencee';
                break;
            }
            if ($moi !== null) {
                unset($salon['places'][$moi]);
            }
            $salon['places'][$heros] = ['cle' => $cle, 'vu' => time(), 'pret' => $salon['commencee'], 'parti' => false];
            $salon['vu'] = time();
            break;

        case 'liberer':
            if ($moi !== null && !$salon['commencee']) {
                unset($salon['places'][$moi]);
            }
            break;

        case 'pret':
            if ($moi !== null && !$salon['commencee']) {
                $salon['places'][$moi]['pret'] = ($demande['pret'] ?? false) === true;
            }
            break;

        case 'etat':
            $etat = $demande['etat'] ?? null;
            if ($moi === null || !is_string($etat)) {
                $refus = 'place';
                break;
            }
            if (($demande['id'] ?? null) !== $salon['id'] || ($demande['version'] ?? null) !== $salon['version']) {
                $refus = 'conflit';
                break;
            }
            $commencee = ($demande['commencee'] ?? false) === true;
            if ($commencee && !$salon['commencee']) {
                $prets = array_filter($salon['places'], fn (array $place): bool => $place['pret'] && estPresent($place));
                if (count($prets) < count(HEROS)) {
                    $refus = 'attente';
                    break;
                }
            }
            $salon['etat'] = $etat;
            $salon['commencee'] = $commencee;
            $salon['version']++;
            $demande['id'] = $salon['id'];
            $demande['version'] = $salon['version'];
            break;

        case 'nouvelle':
            if ($moi !== null || personne($salon)) {
                vider($salon);
                nettoyer($salon);
            } else {
                $refus = 'place';
            }
            break;

        case 'quitter':
            if ($moi !== null) {
                $salon['places'][$moi]['vu'] = time() - ABSENT_APRES + 5;
                $salon['places'][$moi]['parti'] = true;
            }
            break;

        default:
            $refus = 'action';
    }

    $vue = vue($salon, $cle, $demande);
    if ($refus !== null) {
        $vue['refus'] = $refus;
    }
    return $vue;
});

if ($action === 'suivre' && $reponse['moi'] !== null && isset($demande['signature'])) {
    $fin = microtime(true) + ATTENTE_MAX;
    while (!array_key_exists('etat', $reponse) && $reponse['signature'] === $demande['signature'] && microtime(true) < $fin) {
        usleep(150000);
        $reponse = avecSalon(fn (array &$salon): array => vue($salon, $cle, $demande));
    }
}

repondre($reponse);
