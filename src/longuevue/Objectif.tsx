import { useEffect, useMemo, useRef, useState } from 'react'
import { HEROS, type HerosId, type Lieu } from '../data'
import type { Icone, Indice, Marque, Objet } from './contenu'

const LARGEUR = 1400
const VUE = 360
const LARGE = 720
const SOL = 268

type Structure = { type: 'tour' | 'cheminee' | 'maison' | 'dome' | 'rocher' | 'arbre' | 'arche' | 'stalactites' | 'colonne' | 'phare' | 'telescope'; x: number; h: number }

const CIELS: Record<HerosId, [string, string, string]> = {
  ignis: ['#1c120d', '#7a3d1c', '#e09a4c'],
  vespera: ['#12080f', '#4b1820', '#a5453a'],
  aria: ['#0e1a17', '#3c6152', '#b9d2b4'],
  sombrelune: ['#04060f', '#141e45', '#3d5296'],
}

const DECORS: Record<HerosId, Record<Lieu | 'quai', Structure[]>> = {
  ignis: {
    '1': [{ type: 'maison', x: 180, h: 150 }, { type: 'cheminee', x: 520, h: 230 }, { type: 'maison', x: 900, h: 120 }, { type: 'cheminee', x: 1210, h: 190 }],
    '2': [{ type: 'maison', x: 300, h: 170 }, { type: 'colonne', x: 700, h: 140 }, { type: 'maison', x: 1100, h: 150 }],
    '3': [{ type: 'cheminee', x: 250, h: 260 }, { type: 'cheminee', x: 640, h: 210 }, { type: 'cheminee', x: 1080, h: 250 }],
    pont: [{ type: 'colonne', x: 250, h: 110 }, { type: 'arche', x: 700, h: 120 }, { type: 'colonne', x: 1150, h: 110 }],
    quai: [{ type: 'phare', x: 700, h: 250 }],
  },
  vespera: {
    '1': [{ type: 'stalactites', x: 0, h: 120 }, { type: 'rocher', x: 300, h: 130 }, { type: 'rocher', x: 1050, h: 160 }],
    '2': [{ type: 'rocher', x: 200, h: 220 }, { type: 'rocher', x: 640, h: 90 }, { type: 'rocher', x: 1180, h: 240 }],
    '3': [{ type: 'maison', x: 260, h: 140 }, { type: 'dome', x: 720, h: 150 }, { type: 'rocher', x: 1150, h: 120 }],
    pont: [{ type: 'rocher', x: 260, h: 100 }, { type: 'arche', x: 720, h: 110 }, { type: 'rocher', x: 1160, h: 120 }],
    quai: [{ type: 'phare', x: 700, h: 250 }],
  },
  aria: {
    '1': [{ type: 'arbre', x: 200, h: 150 }, { type: 'arbre', x: 560, h: 120 }, { type: 'arbre', x: 920, h: 170 }, { type: 'arbre', x: 1250, h: 130 }],
    '2': [{ type: 'tour', x: 350, h: 250 }, { type: 'tour', x: 1050, h: 210 }],
    '3': [{ type: 'tour', x: 150, h: 160 }, { type: 'colonne', x: 600, h: 130 }, { type: 'tour', x: 1000, h: 170 }],
    pont: [{ type: 'tour', x: 400, h: 190 }, { type: 'arche', x: 700, h: 150 }, { type: 'tour', x: 1000, h: 190 }],
    quai: [{ type: 'phare', x: 700, h: 250 }],
  },
  sombrelune: {
    '1': [{ type: 'colonne', x: 220, h: 120 }, { type: 'arbre', x: 760, h: 110 }, { type: 'colonne', x: 1200, h: 120 }],
    '2': [{ type: 'dome', x: 700, h: 200 }, { type: 'colonne', x: 200, h: 150 }, { type: 'colonne', x: 1200, h: 150 }],
    '3': [{ type: 'telescope', x: 680, h: 200 }, { type: 'dome', x: 1150, h: 130 }],
    pont: [{ type: 'colonne', x: 300, h: 160 }, { type: 'arche', x: 700, h: 140 }, { type: 'colonne', x: 1100, h: 160 }],
    quai: [{ type: 'phare', x: 700, h: 250 }],
  },
}

function aleatoire(graine: number) {
  let x = graine
  return () => {
    x = (x * 9301 + 49297) % 233280
    return x / 233280
  }
}

function collines(graine: number, base: number, amplitude: number) {
  const r = aleatoire(graine)
  const a = r() * 6
  const b = r() * 6
  let d = `M0 ${VUE}`
  for (let x = 0; x <= LARGEUR; x += 40) {
    const y = base - amplitude * (0.55 * Math.sin(x / 170 + a) + 0.35 * Math.sin(x / 63 + b) + 0.1 * Math.sin(x / 23))
    d += ` L${x} ${y.toFixed(1)}`
  }
  return `${d} L${LARGEUR} ${VUE} Z`
}

function Silhouette({ s, couleur }: { s: Structure; couleur: string }) {
  const { x, h } = s
  const y = SOL
  switch (s.type) {
    case 'tour':
      return (
        <g fill={couleur}>
          <rect x={x - 38} y={y - h} width={76} height={h} />
          {[-38, -18, 2, 22].map((dx) => (
            <rect key={dx} x={x + dx} y={y - h - 14} width={14} height={14} />
          ))}
          <rect x={x - 6} y={y - h + 40} width={12} height={26} rx={6} fill="rgba(255,220,140,0.55)" />
        </g>
      )
    case 'cheminee':
      return (
        <g>
          <rect x={x - 20} y={y - h} width={40} height={h} fill={couleur} />
          <rect x={x - 26} y={y - h} width={52} height={10} fill={couleur} />
          <circle cx={x + 6} cy={y - h - 24} r={18} fill="rgba(200,190,180,0.22)" />
          <circle cx={x + 26} cy={y - h - 52} r={24} fill="rgba(200,190,180,0.16)" />
          <circle cx={x + 52} cy={y - h - 86} r={30} fill="rgba(200,190,180,0.1)" />
        </g>
      )
    case 'maison':
      return (
        <g fill={couleur}>
          <rect x={x - 80} y={y - h * 0.65} width={160} height={h * 0.65} />
          <path d={`M${x - 96} ${y - h * 0.65} L${x} ${y - h} L${x + 96} ${y - h * 0.65} Z`} />
          <rect x={x - 50} y={y - h * 0.45} width={22} height={26} fill="rgba(255,190,100,0.6)" />
          <rect x={x + 28} y={y - h * 0.45} width={22} height={26} fill="rgba(255,190,100,0.45)" />
        </g>
      )
    case 'dome':
      return (
        <g fill={couleur}>
          <rect x={x - 90} y={y - h * 0.5} width={180} height={h * 0.5} />
          <path d={`M${x - 90} ${y - h * 0.5} A90 ${h * 0.5} 0 0 1 ${x + 90} ${y - h * 0.5} Z`} />
          <rect x={x - 6} y={y - h} width={12} height={h * 0.5} fill="rgba(255,255,255,0.08)" />
        </g>
      )
    case 'rocher':
      return <path fill={couleur} d={`M${x - 110} ${y} L${x - 70} ${y - h * 0.7} L${x - 20} ${y - h} L${x + 40} ${y - h * 0.75} L${x + 95} ${y - h * 0.3} L${x + 120} ${y} Z`} />
    case 'arbre':
      return (
        <g fill={couleur}>
          <rect x={x - 7} y={y - h * 0.5} width={14} height={h * 0.5} />
          <circle cx={x} cy={y - h * 0.65} r={h * 0.3} />
          <circle cx={x - h * 0.2} cy={y - h * 0.5} r={h * 0.2} />
          <circle cx={x + h * 0.22} cy={y - h * 0.52} r={h * 0.2} />
        </g>
      )
    case 'arche':
      return <path fill={couleur} d={`M${x - 130} ${y} L${x - 130} ${y - h} L${x + 130} ${y - h} L${x + 130} ${y} L${x + 80} ${y} A80 ${h * 0.7} 0 0 0 ${x - 80} ${y} Z`} />
    case 'stalactites':
      return (
        <g fill={couleur}>
          {Array.from({ length: 18 }, (_, i) => {
            const cx = x + i * 82 + 20
            const l = 40 + ((i * 37) % 70)
            return <path key={i} d={`M${cx - 26} 0 L${cx} ${l} L${cx + 26} 0 Z`} />
          })}
        </g>
      )
    case 'colonne':
      return (
        <g fill={couleur}>
          <rect x={x - 18} y={y - h} width={36} height={h} />
          <rect x={x - 28} y={y - h - 10} width={56} height={12} />
          <rect x={x - 28} y={y - 10} width={56} height={10} />
        </g>
      )
    case 'telescope':
      return (
        <g fill={couleur}>
          <path d={`M${x - 40} ${y} L${x} ${y - 90} L${x + 40} ${y} Z`} />
          <rect x={x - 20} y={y - 150} width={170} height={36} rx={6} transform={`rotate(-28 ${x} ${y - 100})`} />
        </g>
      )
    case 'phare':
      return (
        <g>
          <path d={`M${x - 34} ${y} L${x - 20} ${y - h} L${x + 20} ${y - h} L${x + 34} ${y} Z`} fill={couleur} />
          <rect x={x - 22} y={y - h - 30} width={44} height={30} fill="#ffe08a" />
          <circle cx={x} cy={y - h - 15} r={60} fill="rgba(255,224,138,0.18)" />
        </g>
      )
  }
}

export function IconeDessin({ icone, taille = 1 }: { icone: Icone; taille?: number }) {
  const t = `scale(${taille})`
  const trait = { fill: 'none', stroke: 'currentColor', strokeWidth: 3, strokeLinejoin: 'round' as const, strokeLinecap: 'round' as const }
  switch (icone) {
    case 'minerai':
      return <path transform={t} {...trait} d="M-14 8 L-8 -10 L6 -14 L16 -2 L10 12 L-6 14 Z M-8 -10 L2 0 L16 -2 M2 0 L-6 14" />
    case 'enclume':
      return <path transform={t} {...trait} d="M-18 -8 H14 Q20 -8 20 -3 Q10 -2 8 4 H-8 Q-12 -2 -18 -2 Z M-4 4 V10 M4 4 V10 M-12 14 H12" />
    case 'fiole':
      return <path transform={t} {...trait} d="M-4 -16 H4 M-3 -16 V-6 Q-14 0 -12 8 Q-10 16 0 16 Q10 16 12 8 Q14 0 3 -6 V-16" />
    case 'fleur':
      return (
        <g transform={t} {...trait}>
          {[0, 72, 144, 216, 288].map((a) => (
            <circle key={a} cx={Math.cos((a * Math.PI) / 180) * 9} cy={Math.sin((a * Math.PI) / 180) * 9 - 2} r={6} />
          ))}
          <circle cx={0} cy={-2} r={3} />
        </g>
      )
    case 'poussiere':
      return <path transform={t} {...trait} d="M0 -16 L4 -4 L16 0 L4 4 L0 16 L-4 4 L-16 0 L-4 -4 Z M12 -12 L12 -8 M10 -10 L14 -10" />
    case 'lune':
      return <path transform={t} {...trait} d="M6 -15 A15 15 0 1 0 6 15 A11 11 0 1 1 6 -15 Z" />
    case 'flamme':
      return <path transform={t} {...trait} d="M0 16 Q-14 14 -12 0 Q-10 -8 -2 -16 Q0 -6 6 -4 Q14 2 10 10 Q6 16 0 16 Z" />
    case 'opale':
      return <path transform={t} {...trait} d="M-14 -4 L-7 -13 H7 L14 -4 L0 15 Z M-14 -4 H14 M-7 -13 L-3 -4 L0 15 M7 -13 L3 -4" />
    case 'engrenage':
      return (
        <g transform={t} {...trait}>
          <circle r={9} />
          <circle r={3.5} />
          {[0, 45, 90, 135, 180, 225, 270, 315].map((a) => (
            <line key={a} x1={Math.cos((a * Math.PI) / 180) * 9} y1={Math.sin((a * Math.PI) / 180) * 9} x2={Math.cos((a * Math.PI) / 180) * 15} y2={Math.sin((a * Math.PI) / 180) * 15} strokeWidth={4} />
          ))}
        </g>
      )
    case 'cle':
      return <path transform={t} {...trait} d="M-16 0 A6 6 0 1 0 -4 0 A6 6 0 1 0 -16 0 M-4 0 H16 M10 0 V7 M15 0 V5" />
    case 'etoile':
      return <path transform={t} {...trait} d="M0 -16 L4.7 -5 L16 -5 L7 2.5 L10 15 L0 8 L-10 15 L-7 2.5 L-16 -5 L-4.7 -5 Z" />
    case 'plume':
      return <path transform={t} {...trait} d="M12 -16 Q-12 -10 -10 12 Q6 8 12 -16 Z M-14 16 L4 -6 M-4 0 L4 0 M-7 5 L1 5" />
    case 'couronne':
      return <path transform={t} {...trait} d="M-16 10 L-16 -8 L-8 2 L0 -12 L8 2 L16 -8 L16 10 Z M-16 15 H16" />
    case 'epee':
      return <path transform={t} {...trait} d="M0 -17 L4 -12 V6 H-4 V-12 Z M-10 6 H10 M0 6 V16 M-3 16 H3" />
    case 'champignon':
      return <path transform={t} {...trait} d="M-16 0 Q-16 -15 0 -15 Q16 -15 16 0 Z M-6 0 V14 H6 V0 M-7 -8 A2 2 0 1 0 -6.9 -8 M6 -6 A2 2 0 1 0 6.1 -6" />
    case 'coquillage':
      return <path transform={t} {...trait} d="M0 14 L-15 -2 Q-12 -15 0 -15 Q12 -15 15 -2 Z M0 14 L-7 -14 M0 14 L0 -15 M0 14 L7 -14" />
    case 'phare':
      return <path transform={t} {...trait} d="M-7 15 L-4 -5 H4 L7 15 Z M-5 -5 V-11 H5 V-5 M0 -11 V-15 M-14 -9 H-9 M9 -9 H14 M-3 4 H3" />
  }
}

// La marque d'un gardien. L'imitation de l'Ombre a toujours un détail qui cloche.
export function MarqueDessin({ marque, taille = 1 }: { marque: Marque; taille?: number }) {
  const trait = { fill: 'none', stroke: 'currentColor', strokeWidth: 2, strokeLinejoin: 'round' as const, strokeLinecap: 'round' as const }
  const faux = Boolean(marque.imitation)
  switch (marque.heros) {
    case 'ignis':
      return (
        <g transform={`scale(${taille})`} {...trait}>
          <path d="M-9 -10 H6 L9 -7 L6 -4 H-9 Z" />
          <path d={faux ? 'M0 -4 V1 M1.6 3.5 V11' : 'M0 -4 V11'} strokeWidth={2.6} />
        </g>
      )
    case 'vespera':
      return (
        <g transform={`scale(${taille}) rotate(${faux ? 180 : 0})`} {...trait}>
          <path d="M-11 -3 H11 M-9 -3 Q-9 8 0 8 Q9 8 9 -3 M-5 8 L-6 11 M5 8 L6 11" />
          <circle cx={-3} cy={-7} r={1.4} />
          <circle cx={2} cy={-9} r={1.8} />
        </g>
      )
    case 'aria':
      return (
        <g transform={`scale(${taille})`} {...trait}>
          <path d="M0 -10 Q6 -8 9 -9 Q9 3 0 10 Q-9 3 -9 -9 Q-6 -8 0 -10 Z" />
          {faux ? <path d="M-1 -10 L2 -3 L-2 2 L1 9" /> : <path d="M0 -6 V5 M-4 -1 H4" />}
        </g>
      )
    case 'sombrelune':
      return (
        <g transform={`scale(${taille})`} {...trait}>
          <path d="M-11 -4 Q-11 -9 -5 -9 Q-1 -9 0 -6 Q1 -9 5 -9 Q11 -9 11 -4 Q11 4 5 5 Q1 5 0 2 Q-1 5 -5 5 Q-11 4 -11 -4 Z" />
          <ellipse cx={-5} cy={-3} rx={2.4} ry={1.5} fill="currentColor" />
          {!faux && <ellipse cx={5} cy={-3} rx={2.4} ry={1.5} fill="currentColor" />}
        </g>
      )
  }
}

// Les bougies allumées ne sont pas toujours les premières : il faut les compter.
function Bougies({ allumees, graine }: { allumees: number; graine: number }) {
  const ordre = [[0, 1, 2], [2, 0, 1], [1, 2, 0]][graine % 3]
  const feu = new Set(ordre.slice(0, allumees))
  return (
    <g>
      {[-22, 0, 22].map((x, i) => (
        <g key={x} transform={`translate(${x} 0)`}>
          <rect x={-4} y={-15} width={8} height={15} rx={1.5} fill="#e6dac0" stroke="#8a7d62" strokeWidth={1} />
          <line x1={0} y1={-15} x2={0} y2={-19} stroke="#3b362c" strokeWidth={1.2} />
          {feu.has(i) && (
            <g>
              <circle cx={0} cy={-24} r={8} fill="rgba(255,200,90,0.3)" />
              <path d="M0 -30 Q4 -24 0 -19 Q-4 -24 0 -30 Z" fill="#ffcf5a" />
            </g>
          )}
        </g>
      ))}
    </g>
  )
}

const graineDe = (texte: string) => [...texte].reduce((s, c) => s + c.charCodeAt(0), 0)

const CAP: Record<string, number> = { N: -90, NE: -45, E: 0, SE: 45, S: 90, SO: 135, O: 180, NO: -135 }

function ObjetDessin({ objet }: { objet: Objet }) {
  switch (objet.type) {
    case 'gravure':
      return (
        <g>
          <path d="M-46 0 L-46 -96 Q-46 -116 -26 -118 L26 -118 Q46 -116 46 -96 L46 0 Z" fill="#8d8778" stroke="#5c574b" strokeWidth={3} />
          <path d="M-38 -8 L-38 -94 Q-38 -108 -24 -110 L24 -110 Q38 -108 38 -94 L38 -8 Z" fill="#a39d8c" />
          <g transform="translate(0 -72)" color="#3b362c">
            <IconeDessin icone={objet.icone} taille={1.3} />
          </g>
          <g transform="translate(-25 -97)" color="#5f584a">
            <MarqueDessin marque={objet.marque} taille={0.62} />
          </g>
          <g transform="translate(0 -10)">
            <Bougies allumees={objet.bougies} graine={graineDe(objet.icone + objet.marque.heros)} />
          </g>
        </g>
      )
    case 'cadran':
      return (
        <g>
          <rect x={-5} y={-60} width={10} height={60} fill="#4a3b28" />
          <circle cx={0} cy={-100} r={50} fill="#f3ead6" stroke="#6e5020" strokeWidth={6} />
          {[1, 2, 3, 4, 5, 6].map((n) => {
            const a = ((-210 + (n - 1) * 48) * Math.PI) / 180
            return (
              <text key={n} x={Math.cos(a) * 34} y={-100 + Math.sin(a) * 34 + 6} textAnchor="middle" fontSize={16} fontWeight={700} fill="#3b2a12" fontFamily="Cormorant Garamond, Georgia, serif">
                {n}
              </text>
            )
          })}
          <line
            x1={0}
            y1={-100}
            x2={Math.cos(((-210 + (objet.valeur - 1) * 48) * Math.PI) / 180) * 26}
            y2={-100 + Math.sin(((-210 + (objet.valeur - 1) * 48) * Math.PI) / 180) * 26}
            stroke={objet.couleur}
            strokeWidth={5}
            strokeLinecap="round"
          />
          <circle cx={0} cy={-100} r={6} fill={objet.couleur} />
        </g>
      )
    case 'etoiles': {
      const formes = {
        triangle: [[-22, 18], [0, -22], [22, 18]],
        croix: [[0, -24], [0, 0], [0, 24], [-24, 0], [24, 0]],
        arc: [[-26, 10], [-14, -10], [0, -18], [14, -10], [26, 10]],
      }[objet.forme]
      return (
        <g>
          <path d="M-56 0 L-56 -110 A56 56 0 0 1 56 -110 L56 0 Z" fill="#3b2a12" />
          <path d="M-46 -6 L-46 -108 A46 46 0 0 1 46 -108 L46 -6 Z" fill="#0c1430" />
          <g transform="translate(0 -96)">
            {objet.forme !== 'croix' && <polyline points={formes.map((p) => p.join(',')).join(' ')} fill="none" stroke="rgba(255,240,200,0.4)" strokeWidth={1.5} />}
            {formes.map(([x, y], i) => (
              <circle key={i} cx={x} cy={y} r={3.5} fill="#fff6d8" />
            ))}
          </g>
          <rect x={-60} y={-8} width={120} height={14} fill="#5a4020" />
          <text x={0} y={30} textAnchor="middle" fontSize={20} fontWeight={700} fill="#f3ead6" fontFamily="Cormorant Garamond, Georgia, serif">
            {objet.direction}
          </text>
        </g>
      )
    }
    case 'bassin':
      return (
        <g>
          <ellipse cx={0} cy={-14} rx={80} ry={24} fill="#3e5f4c" stroke="#6f6a5a" strokeWidth={6} />
          <ellipse cx={0} cy={-16} rx={70} ry={18} fill="#4f8b67" />
          {Array.from({ length: objet.valeur }, (_, i) => (
            <ellipse key={i} cx={-45 + i * 30} cy={-16 + (i % 2 ? 4 : -4)} rx={9} ry={4} fill="none" stroke="#d9f2c4" strokeWidth={2.5} />
          ))}
        </g>
      )
    case 'parchemin':
      return (
        <g>
          <path d="M-10 0 L-24 -60 L24 -60 L10 0 Z" fill="#4a3b28" />
          <rect x={-52} y={-130} width={104} height={74} fill="#efe2c2" />
          <rect x={-58} y={-136} width={116} height={10} rx={5} fill="#c9b48a" />
          <rect x={-58} y={-60} width={116} height={10} rx={5} fill="#c9b48a" />
          {[0, 1, 2, 3].map((i) => (
            <line key={i} x1={-40} x2={i === 3 ? 10 : 40} y1={-114 + i * 14} y2={-114 + i * 14} stroke="#7a6a4a" strokeWidth={3} strokeLinecap="round" />
          ))}
        </g>
      )
    case 'cristaux':
      return (
        <g>
          {objet.couleurs.map((c, i) => {
            const x = (i - (objet.couleurs.length - 1) / 2) * 56
            return (
              <g key={i} transform={`translate(${x} 0)`}>
                <path d="M-18 0 L-22 -50 L0 -86 L22 -50 L18 0 Z" fill={c} stroke="rgba(0,0,0,0.35)" strokeWidth={2} />
                <path d="M0 -86 L-4 -30 L-18 0" fill="none" stroke="rgba(255,255,255,0.5)" strokeWidth={2} />
                <circle cx={0} cy={20} r={13} fill="#f3ead6" />
                <text x={0} y={26} textAnchor="middle" fontSize={17} fontWeight={700} fill="#3b2a12" fontFamily="Cormorant Garamond, Georgia, serif">
                  {objet.debut + i}
                </text>
              </g>
            )
          })}
        </g>
      )
    case 'schema': {
      const y = { haut: -116, milieu: -82, bas: -48 }[objet.position as 'haut' | 'milieu' | 'bas']
      const dent = objet.forme === 'carre' ? <rect x={-14} y={-14} width={28} height={28} /> : objet.forme === 'etoile' ? <path d="M0 -16 L5 -5 L16 -5 L7 3 L10 15 L0 8 L-10 15 L-7 3 L-16 -5 L-5 -5 Z" /> : <circle r={15} />
      return (
        <g>
          <rect x={-62} y={-140} width={124} height={120} fill="#1f3f6b" stroke="#c9b48a" strokeWidth={4} />
          {[-116, -82, -48].map((yy) => (
            <g key={yy}>
              <line x1={-50} x2={50} y1={yy} y2={yy} stroke="rgba(200,220,255,0.35)" strokeWidth={2} strokeDasharray="4 4" />
              <circle cx={-34} cy={yy} r={4} fill="rgba(200,220,255,0.5)" />
            </g>
          ))}
          <g transform={`translate(10 ${y})`} fill={objet.couleur} stroke="#e8f0ff" strokeWidth={2}>
            {dent}
          </g>
          <rect x={-4} y={-20} width={8} height={20} fill="#4a3b28" />
        </g>
      )
    }
    case 'fiole':
      return (
        <g>
          <path d="M-60 0 A60 60 0 0 1 60 0" fill="none" stroke="#c9b48a" strokeWidth={3} />
          {[0, 15, 30, 45, 60, 75, 90].map((d) => {
            const a = ((-180 + d) * Math.PI) / 180
            return <line key={d} x1={Math.cos(a) * 60} y1={Math.sin(a) * 60} x2={Math.cos(a) * 52} y2={Math.sin(a) * 52} stroke="#c9b48a" strokeWidth={d === objet.angle ? 5 : 2} />
          })}
          <g transform={`rotate(${-90 + objet.angle})`}>
            <path d="M-6 -78 H6 M-5 -78 V-56 Q-22 -46 -20 -26 Q-18 -6 0 -6 Q18 -6 20 -26 Q22 -46 5 -56 V-78" fill="rgba(180,220,200,0.35)" stroke="#f3ead6" strokeWidth={3} />
          </g>
          <text x={-46} y={-70} fontSize={22} fontWeight={700} fill="#f3ead6" fontFamily="Cormorant Garamond, Georgia, serif">
            {objet.angle}°
          </text>
        </g>
      )
    case 'miroir': {
      const a = ((CAP[objet.direction] ?? 0) * Math.PI) / 180
      return (
        <g>
          <rect x={-4} y={-50} width={8} height={50} fill="#4a3b28" />
          <ellipse cx={0} cy={-90} rx={34} ry={44} fill="#c7d6e0" stroke="#b08a3e" strokeWidth={6} />
          <ellipse cx={-10} cy={-104} rx={8} ry={16} fill="rgba(255,255,255,0.6)" />
          <text x={0} y={-80} textAnchor="middle" fontSize={26} fontWeight={700} fill="#3b2a12" fontFamily="Cormorant Garamond, Georgia, serif">
            {objet.numero}
          </text>
          <line x1={0} y1={22} x2={Math.cos(a) * 34} y2={22 + Math.sin(a) * 14} stroke="#ffe08a" strokeWidth={4} strokeLinecap="round" />
          <text x={0} y={52} textAnchor="middle" fontSize={18} fontWeight={700} fill="#f3ead6" fontFamily="Cormorant Garamond, Georgia, serif">
            {objet.direction}
          </text>
        </g>
      )
    }
    case 'anneau': {
      const r = { extérieur: 52, milieu: 36, intérieur: 20 }[objet.position as 'extérieur' | 'milieu' | 'intérieur']
      return (
        <g transform="translate(0 -80)">
          {[52, 36, 20].map((rr) => (
            <circle key={rr} r={rr} fill="none" stroke={rr === r ? '#ffe08a' : '#8d8778'} strokeWidth={rr === r ? 9 : 6} />
          ))}
          <g transform={`translate(0 ${-r})`} color="#3b2a12">
            <circle r={13} fill="#ffe08a" />
            <IconeDessin icone={objet.icone} taille={0.6} />
          </g>
        </g>
      )
    }
    case 'dalles': {
      const x = (c: number) => -33 + c * 22
      const y = (l: number) => -96 - l * 22
      const bas = objet.cases.find(([l]) => l === 0)
      const haut = objet.cases.find(([l]) => l === 1)
      return (
        <g>
          <path d="M-10 0 L-24 -46 L24 -46 L10 0 Z" fill="#4a3b28" />
          <rect x={-52} y={-146} width={104} height={100} fill="#efe2c2" />
          <rect x={-58} y={-152} width={116} height={10} rx={5} fill="#c9b48a" />
          <rect x={-58} y={-50} width={116} height={10} rx={5} fill="#c9b48a" />
          {[0, 1].map((l) =>
            [0, 1, 2].map((c) => <rect key={`${l}${c}`} x={x(c)} y={y(l)} width={22} height={22} fill="none" stroke="#7a6a4a" strokeWidth={1.5} />),
          )}
          {objet.cases.map(([l, c]) => (
            <path key={`${l}${c}`} d={`M${x(c) + 5} ${y(l) + 5} L${x(c) + 17} ${y(l) + 17} M${x(c) + 17} ${y(l) + 5} L${x(c) + 5} ${y(l) + 17}`} stroke="#5a2a12" strokeWidth={2.5} strokeLinecap="round" />
          ))}
          {objet.bout === 'depart' && bas && <path d={`M${x(bas[1]) + 11} -55 V-70 M${x(bas[1]) + 5} -64 L${x(bas[1]) + 11} -71 L${x(bas[1]) + 17} -64`} fill="none" stroke="#5a2a12" strokeWidth={2.2} strokeLinecap="round" strokeLinejoin="round" />}
          {objet.bout === 'arrivee' && haut && (
            <g transform={`translate(${x(haut[1]) + 8} -120)`}>
              <line x1={0} y1={0} x2={0} y2={-20} stroke="#5a2a12" strokeWidth={2} />
              <path d="M0 -20 L12 -16 L0 -12 Z" fill="#a33a2a" />
            </g>
          )}
        </g>
      )
    }
    case 'frise': {
      const pas = 60
      const debut = -((objet.icones.length - 1) * pas) / 2
      const large = objet.icones.length * pas + 20
      return (
        <g>
          <path d="M-10 0 L-24 -54 L24 -54 L10 0 Z" fill="#4a3b28" />
          <rect x={-large / 2} y={-122} width={large} height={64} fill="#efe2c2" />
          <rect x={-large / 2 - 6} y={-128} width={large + 12} height={10} rx={5} fill="#c9b48a" />
          <rect x={-large / 2 - 6} y={-62} width={large + 12} height={10} rx={5} fill="#c9b48a" />
          {objet.icones.map((icone, i) => (
            <g key={i}>
              <g transform={`translate(${debut + i * pas} -90)`} color="#3b2a12">
                <IconeDessin icone={icone} taille={0.95} />
              </g>
              {i > 0 && <path d={`M${debut + i * pas - 39} -90 H${debut + i * pas - 22} M${debut + i * pas - 27} -95 L${debut + i * pas - 22} -90 L${debut + i * pas - 27} -85`} fill="none" stroke="#7a6a4a" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" />}
            </g>
          ))}
        </g>
      )
    }
    case 'sablier':
      return (
        <g>
          <rect x={-34} y={-124} width={68} height={8} fill="#6e5020" />
          <rect x={-34} y={-8} width={68} height={8} fill="#6e5020" />
          <path d="M-26 -116 L26 -116 L4 -62 L26 -8 L-26 -8 L-4 -62 Z" fill="rgba(220,230,240,0.35)" stroke="#c9b48a" strokeWidth={3} />
          <path d="M-14 -16 L14 -16 L2 -40 Z" fill="#e0c07a" />
          <text x={48} y={-56} fontSize={24} fontWeight={700} fill="#f3ead6" fontFamily="Cormorant Garamond, Georgia, serif">
            10 s
          </text>
        </g>
      )
  }
}

type Bibelot = 'tonneau' | 'caisse' | 'lanterne' | 'jarre' | 'pierres'
const BIBELOTS: Bibelot[] = ['tonneau', 'caisse', 'lanterne', 'jarre', 'pierres']

// Des objets sans importance, pour que la scène ne se résume pas aux indices.
function Bibelots({ graine, couleur, eviter }: { graine: number; couleur: string; eviter: number[] }) {
  const objets = useMemo(() => {
    const r = aleatoire(graine * 7 + 3)
    const liste: { x: number; type: Bibelot; t: number }[] = []
    for (let essai = 0; essai < 40 && liste.length < 7; essai++) {
      const x = 40 + r() * (LARGEUR - 80)
      const type = BIBELOTS[Math.floor(r() * BIBELOTS.length)]
      const t = 0.8 + r() * 0.5
      if (eviter.some((e) => Math.abs(e - x) < 95) || liste.some((o) => Math.abs(o.x - x) < 70)) continue
      liste.push({ x, type, t })
    }
    return liste
  }, [graine, eviter.join()])
  const bois = ombrer(couleur, 0.42)
  const sombre = ombrer(couleur, 0.24)
  return (
    <g>
      {objets.map(({ x, type, t }, i) => (
        <g key={i} transform={`translate(${x} ${SOL + 4}) scale(${t})`}>
          {type === 'tonneau' && (
            <g>
              <path d="M-16 0 Q-21 -20 -16 -40 H16 Q21 -20 16 0 Z" fill={bois} />
              <path d="M-19 -12 H19 M-19 -28 H19" stroke={sombre} strokeWidth={3} />
            </g>
          )}
          {type === 'caisse' && (
            <g>
              <rect x={-20} y={-34} width={40} height={34} fill={bois} />
              <path d="M-20 -34 L20 0 M20 -34 L-20 0" stroke={sombre} strokeWidth={3} />
            </g>
          )}
          {type === 'lanterne' && (
            <g>
              <rect x={-2} y={-56} width={4} height={56} fill={sombre} />
              <rect x={-8} y={-74} width={16} height={18} rx={3} fill="rgba(255,214,140,0.55)" stroke={sombre} strokeWidth={2} />
            </g>
          )}
          {type === 'jarre' && <path d="M-6 -36 H6 V-30 Q18 -24 16 -10 Q14 0 0 0 Q-14 0 -16 -10 Q-18 -24 -6 -30 Z" fill={bois} />}
          {type === 'pierres' && (
            <g fill={sombre}>
              <ellipse cx={-12} cy={-7} rx={14} ry={8} />
              <ellipse cx={10} cy={-5} rx={10} ry={6} />
              <ellipse cx={0} cy={-15} rx={8} ry={6} />
            </g>
          )}
        </g>
      ))}
    </g>
  )
}

export interface Repere {
  index: number
  indice: Indice
  x: number
}

export function reperesDe(liste: Indice[], lieu: Lieu | 'quai'): Repere[] {
  const ici = liste.map((indice, index) => ({ indice, index })).filter((r) => r.indice.lieu === lieu)
  const pas = 740 / Math.max(1, ici.length)
  return ici.map((r, i) => ({ ...r, x: Math.round(330 + pas * (i + 0.5) + (i % 2 ? 30 : -30)) }))
}

function ombrer(couleur: string, part: number) {
  return `color-mix(in srgb, ${couleur} ${Math.round(part * 100)}%, #050608)`
}

export function Lentille({
  heros,
  lieu,
  reperes,
  brume,
  traverse,
  surVue,
}: {
  heros: HerosId
  lieu: Lieu | 'quai'
  reperes: Repere[]
  brume: boolean
  traverse: boolean
  surVue: (r: Repere | null) => void
}) {
  const [pan, setPan] = useState(0)
  const [glisse, setGlisse] = useState(false)
  const depart = useRef<{ x: number; pan: number } | null>(null)
  const boite = useRef<HTMLDivElement>(null)
  const couleur = HEROS.find((h) => h.id === heros)!.couleur
  const [haut, milieu, bas] = CIELS[heros]
  const max = LARGEUR - LARGE
  const graine = useMemo(() => [...`${heros}${lieu}`].reduce((s, c) => s + c.charCodeAt(0), 0), [heros, lieu])
  const etoiles = useMemo(() => {
    const r = aleatoire(graine)
    return Array.from({ length: heros === 'sombrelune' ? 90 : 40 }, () => [r() * LARGEUR, r() * 170, r() * 1.6 + 0.4])
  }, [graine, heros])

  const centre = pan + LARGE / 2
  const enVue = reperes.find((r) => Math.abs(r.x - centre) < 70) ?? null

  useEffect(() => {
    setPan(0)
  }, [heros, lieu])

  useEffect(() => {
    surVue(brume ? null : enVue)
  }, [enVue?.index, brume])

  const echelle = () => LARGE / (boite.current?.clientWidth || LARGE)
  const tourner = (d: number) => setPan((p) => Math.max(0, Math.min(max, p + d)))

  return (
    <div className="lv-objectif">
      <div
        ref={boite}
        className={`lv-lentille${glisse ? ' glisse' : ''}`}
        tabIndex={0}
        aria-label="Vue de la longue-vue : glisse ou utilise les flèches pour regarder autour"
        onKeyDown={(e) => {
          if (e.key === 'ArrowLeft') tourner(-60)
          if (e.key === 'ArrowRight') tourner(60)
        }}
        onPointerDown={(e) => {
          depart.current = { x: e.clientX, pan }
          setGlisse(true)
          e.currentTarget.setPointerCapture(e.pointerId)
        }}
        onPointerMove={(e) => {
          if (!depart.current) return
          setPan(Math.max(0, Math.min(max, depart.current.pan - (e.clientX - depart.current.x) * echelle())))
        }}
        onPointerUp={() => {
          depart.current = null
          setGlisse(false)
        }}
        onPointerCancel={() => {
          depart.current = null
          setGlisse(false)
        }}
      >
        <svg viewBox={`0 0 ${LARGE} ${VUE}`} preserveAspectRatio="xMidYMid slice" aria-hidden="true">
          <defs>
            <linearGradient id="lv-ciel" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor={haut} />
              <stop offset="0.6" stopColor={milieu} />
              <stop offset="1" stopColor={bas} />
            </linearGradient>
            <radialGradient id="lv-halo">
              <stop offset="0" stopColor="#ffe9b0" stopOpacity="0.55" />
              <stop offset="1" stopColor="#ffe9b0" stopOpacity="0" />
            </radialGradient>
          </defs>
          <rect width={LARGE} height={VUE} fill="url(#lv-ciel)" />
          <g className="lv-couche" style={{ transform: `translateX(${-pan * 0.25}px)` }}>
            {etoiles.map(([x, y, r], i) => (
              <circle key={i} cx={x} cy={y} r={r} fill="#fff6dc" opacity={0.75} />
            ))}
          </g>
          <g className="lv-couche" style={{ transform: `translateX(${-pan * 0.45}px)` }}>
            <path d={collines(graine, 205, 40)} fill={ombrer(couleur, 0.35)} />
          </g>
          <g className="lv-couche" style={{ transform: `translateX(${-pan * 0.7}px)` }}>
            <path d={collines(graine + 7, 245, 22)} fill={ombrer(couleur, 0.25)} />
          </g>
          <g className="lv-couche" style={{ transform: `translateX(${-pan}px)` }}>
            {DECORS[heros][lieu].map((s, i) => (
              <Silhouette key={i} s={s} couleur={ombrer(couleur, 0.16)} />
            ))}
            <rect x={0} y={SOL} width={LARGEUR} height={VUE - SOL} fill={ombrer(couleur, 0.3)} />
            <rect x={0} y={SOL} width={LARGEUR} height={4} fill={ombrer(couleur, 0.5)} />
            <Bibelots graine={graine} couleur={couleur} eviter={reperes.map((r) => r.x)} />
            {!brume &&
              reperes.map((r) => (
                <g key={r.index} transform={`translate(${r.x} ${SOL + 6})`}>
                  {enVue?.index === r.index && <ellipse cx={0} cy={-70} rx={110} ry={110} fill="url(#lv-halo)" />}
                  <ObjetDessin objet={r.indice.objet} />
                </g>
              ))}
          </g>
          {traverse && <rect className="lv-brume-legere" width={LARGE} height={VUE} />}
          {brume && <rect className="lv-brume-vue" width={LARGE} height={VUE} />}
        </svg>
        <span className="lv-reticule" aria-hidden="true" />
      </div>
    </div>
  )
}
