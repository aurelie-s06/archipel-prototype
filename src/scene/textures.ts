import * as THREE from 'three'

function aleatoire(graine: number) {
  let s = graine
  return () => {
    s = (s * 16807) % 2147483647
    return (s - 1) / 2147483646
  }
}

export function textureBois(graine = 7) {
  const taille = 1024
  const canvas = document.createElement('canvas')
  canvas.width = taille
  canvas.height = taille
  const ctx = canvas.getContext('2d')!
  const hasard = aleatoire(graine)

  ctx.fillStyle = '#6b3f1f'
  ctx.fillRect(0, 0, taille, taille)

  const lames = 6
  const hauteurLame = taille / lames
  for (let l = 0; l < lames; l++) {
    const teinte = 0.85 + hasard() * 0.3
    ctx.fillStyle = `rgb(${Math.round(112 * teinte)}, ${Math.round(68 * teinte)}, ${Math.round(36 * teinte)})`
    ctx.fillRect(0, l * hauteurLame, taille, hauteurLame)

    for (let i = 0; i < 70; i++) {
      const y0 = l * hauteurLame + hasard() * hauteurLame
      const amplitude = 2 + hasard() * 6
      const frequence = 0.004 + hasard() * 0.01
      const phase = hasard() * Math.PI * 2
      ctx.strokeStyle = hasard() > 0.5 ? `rgba(40, 20, 8, ${0.08 + hasard() * 0.18})` : `rgba(170, 110, 60, ${0.05 + hasard() * 0.12})`
      ctx.lineWidth = 0.6 + hasard() * 1.8
      ctx.beginPath()
      for (let x = 0; x <= taille; x += 8) {
        const y = y0 + Math.sin(x * frequence + phase) * amplitude
        if (x === 0) ctx.moveTo(x, y)
        else ctx.lineTo(x, y)
      }
      ctx.stroke()
    }

    ctx.fillStyle = 'rgba(25, 12, 4, 0.55)'
    ctx.fillRect(0, l * hauteurLame, taille, 3)
  }

  const texture = new THREE.CanvasTexture(canvas)
  texture.colorSpace = THREE.SRGBColorSpace
  texture.wrapS = THREE.RepeatWrapping
  texture.wrapT = THREE.RepeatWrapping
  texture.anisotropy = 8
  return texture
}

export function textureTexte(
  texte: string,
  options: { couleur?: string; fond?: string; taille?: number; graisse?: number; largeur?: number; hauteur?: number } = {}
) {
  const { couleur = '#ffffff', fond, taille = 96, graisse = 700, largeur = 512, hauteur = 128 } = options
  const canvas = document.createElement('canvas')
  canvas.width = largeur
  canvas.height = hauteur
  const ctx = canvas.getContext('2d')!
  ctx.font = `${graisse} ${taille}px system-ui, -apple-system, 'Segoe UI', sans-serif`
  if (fond) {
    const mesure = Math.min(largeur, ctx.measureText(texte).width + taille * 0.9)
    ctx.fillStyle = fond
    ctx.beginPath()
    ctx.roundRect((largeur - mesure) / 2, hauteur * 0.06, mesure, hauteur * 0.88, hauteur * 0.44)
    ctx.fill()
  }
  ctx.fillStyle = couleur
  ctx.textAlign = 'center'
  ctx.textBaseline = 'middle'
  ctx.fillText(texte, largeur / 2, hauteur / 2 + taille * 0.04, largeur * 0.94)
  const texture = new THREE.CanvasTexture(canvas)
  texture.colorSpace = THREE.SRGBColorSpace
  texture.anisotropy = 8
  return texture
}

export function textureDegrade() {
  const canvas = document.createElement('canvas')
  canvas.width = 4
  canvas.height = 256
  const ctx = canvas.getContext('2d')!
  const degrade = ctx.createLinearGradient(0, 0, 0, 256)
  degrade.addColorStop(0, '#ffffff')
  degrade.addColorStop(0.35, '#888888')
  degrade.addColorStop(1, '#000000')
  ctx.fillStyle = degrade
  ctx.fillRect(0, 0, 4, 256)
  return new THREE.CanvasTexture(canvas)
}

let brume: THREE.CanvasTexture | null = null

export function textureBrume() {
  if (brume) return brume
  const taille = 128
  const canvas = document.createElement('canvas')
  canvas.width = taille
  canvas.height = taille
  const ctx = canvas.getContext('2d')!
  const degrade = ctx.createRadialGradient(taille / 2, taille / 2, 0, taille / 2, taille / 2, taille / 2)
  degrade.addColorStop(0, 'rgba(255, 255, 255, 1)')
  degrade.addColorStop(0.45, 'rgba(255, 255, 255, 0.55)')
  degrade.addColorStop(1, 'rgba(255, 255, 255, 0)')
  ctx.fillStyle = degrade
  ctx.fillRect(0, 0, taille, taille)
  brume = new THREE.CanvasTexture(canvas)
  brume.colorSpace = THREE.SRGBColorSpace
  return brume
}

const POINTS_DE: Record<number, [number, number][]> = {
  1: [[0.5, 0.5]],
  2: [[0.27, 0.27], [0.73, 0.73]],
  3: [[0.27, 0.27], [0.5, 0.5], [0.73, 0.73]],
  4: [[0.27, 0.27], [0.73, 0.27], [0.27, 0.73], [0.73, 0.73]],
  5: [[0.27, 0.27], [0.73, 0.27], [0.5, 0.5], [0.27, 0.73], [0.73, 0.73]],
  6: [[0.27, 0.25], [0.73, 0.25], [0.27, 0.5], [0.73, 0.5], [0.27, 0.75], [0.73, 0.75]],
}

export function textureFaceDe(valeur: number) {
  const taille = 256
  const canvas = document.createElement('canvas')
  canvas.width = taille
  canvas.height = taille
  const ctx = canvas.getContext('2d')!
  ctx.fillStyle = '#f3eee2'
  ctx.fillRect(0, 0, taille, taille)
  ctx.strokeStyle = 'rgba(0, 0, 0, 0.08)'
  ctx.lineWidth = 10
  ctx.strokeRect(0, 0, taille, taille)
  ctx.fillStyle = valeur === 1 ? '#8e2e2a' : '#1f2433'
  for (const [x, y] of POINTS_DE[valeur]) {
    ctx.beginPath()
    ctx.arc(x * taille, y * taille, valeur === 1 ? 30 : 22, 0, Math.PI * 2)
    ctx.fill()
  }
  const texture = new THREE.CanvasTexture(canvas)
  texture.colorSpace = THREE.SRGBColorSpace
  texture.anisotropy = 8
  return texture
}

function lignes(ctx: CanvasRenderingContext2D, texte: string, largeur: number) {
  const mots = texte.split(' ')
  const resultat: string[] = []
  let ligne = ''
  for (const mot of mots) {
    const essai = ligne ? `${ligne} ${mot}` : mot
    if (ctx.measureText(essai).width > largeur && ligne) {
      resultat.push(ligne)
      ligne = mot
    } else ligne = essai
  }
  if (ligne) resultat.push(ligne)
  return resultat
}

function canvasCarte() {
  const canvas = document.createElement('canvas')
  canvas.width = 512
  canvas.height = 740
  return { canvas, ctx: canvas.getContext('2d')! }
}

function finaliser(canvas: HTMLCanvasElement, retourne = false) {
  const texture = new THREE.CanvasTexture(canvas)
  texture.colorSpace = THREE.SRGBColorSpace
  texture.anisotropy = 8
  if (retourne) {
    texture.center.set(0.5, 0.5)
    texture.rotation = Math.PI
  }
  return texture
}

function qr(ctx: CanvasRenderingContext2D, x: number, y: number, taille: number, graine: string) {
  const n = 13
  const c = taille / n
  let h = 0
  for (const ch of graine) h = (h * 31 + ch.charCodeAt(0)) >>> 0
  ctx.fillStyle = '#ffffff'
  ctx.fillRect(x - 8, y - 8, taille + 16, taille + 16)
  ctx.fillStyle = '#1b1712'
  for (let i = 0; i < n; i++)
    for (let j = 0; j < n; j++) {
      h = (h * 1103515245 + 12345) >>> 0
      if ((h >> 16) & 1) ctx.fillRect(x + i * c, y + j * c, c, c)
    }
  for (const [cx, cy] of [
    [0, 0],
    [n - 4, 0],
    [0, n - 4],
  ]) {
    ctx.fillStyle = '#1b1712'
    ctx.fillRect(x + cx * c, y + cy * c, 4 * c, 4 * c)
    ctx.fillStyle = '#ffffff'
    ctx.fillRect(x + (cx + 0.7) * c, y + (cy + 0.7) * c, 2.6 * c, 2.6 * c)
    ctx.fillStyle = '#1b1712'
    ctx.fillRect(x + (cx + 1.3) * c, y + (cy + 1.3) * c, 1.4 * c, 1.4 * c)
  }
}

export function textureRecto(options: { lettre: string; couleur: string; nomCouleur: string; texte: string }) {
  const { canvas, ctx } = canvasCarte()
  const { width: l, height: h } = canvas
  ctx.fillStyle = '#f4ecd8'
  ctx.fillRect(0, 0, l, h)
  ctx.fillStyle = options.couleur
  ctx.fillRect(0, 0, l, 14)
  ctx.fillRect(0, h - 14, l, 14)
  ctx.fillRect(0, 0, 14, h)
  ctx.fillRect(l - 14, 0, 14, h)
  ctx.strokeStyle = 'rgba(60, 40, 20, 0.35)'
  ctx.lineWidth = 2
  ctx.strokeRect(30, 30, l - 60, h - 60)

  ctx.fillStyle = options.couleur
  ctx.beginPath()
  ctx.arc(l / 2, 120, 54, 0, Math.PI * 2)
  ctx.fill()
  ctx.fillStyle = '#ffffff'
  ctx.font = "700 64px Georgia, 'Times New Roman', serif"
  ctx.textAlign = 'center'
  ctx.textBaseline = 'middle'
  ctx.fillText(options.lettre, l / 2, 124)

  ctx.fillStyle = '#5a4630'
  ctx.font = "600 22px system-ui, -apple-system, 'Segoe UI', sans-serif"
  ctx.fillText(`CARTE VÉRITÉ · ${options.nomCouleur.toUpperCase()}`, l / 2, 208)

  ctx.font = "italic 31px Georgia, 'Times New Roman', serif"
  ctx.fillStyle = '#2b2118'
  const texte = options.texte.split('\n').flatMap((vers) => lignes(ctx, vers, l - 90))
  const interligne = 42
  const debut = 380 - ((texte.length - 1) * interligne) / 2
  texte.forEach((ligne, i) => ctx.fillText(ligne, l / 2, debut + i * interligne))

  qr(ctx, l / 2 - 52, 560, 104, options.lettre + options.nomCouleur)
  return finaliser(canvas)
}

export function textureVerso(options: { couleur: string; nomCouleur: string }) {
  const { canvas, ctx } = canvasCarte()
  const { width: l, height: h } = canvas
  ctx.fillStyle = options.couleur
  ctx.fillRect(0, 0, l, h)
  const voile = ctx.createRadialGradient(l / 2, h / 2, 40, l / 2, h / 2, h * 0.7)
  voile.addColorStop(0, 'rgba(255, 255, 255, 0.18)')
  voile.addColorStop(1, 'rgba(0, 0, 0, 0.35)')
  ctx.fillStyle = voile
  ctx.fillRect(0, 0, l, h)
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.75)'
  ctx.lineWidth = 6
  ctx.strokeRect(28, 28, l - 56, h - 56)
  ctx.lineWidth = 2
  ctx.strokeRect(44, 44, l - 88, h - 88)

  ctx.fillStyle = 'rgba(255, 255, 255, 0.92)'
  ctx.beginPath()
  ctx.moveTo(l / 2 - 34, 470)
  ctx.lineTo(l / 2 + 34, 470)
  ctx.lineTo(l / 2 + 20, 300)
  ctx.lineTo(l / 2 - 20, 300)
  ctx.closePath()
  ctx.fill()
  ctx.fillRect(l / 2 - 30, 262, 60, 34)
  ctx.beginPath()
  ctx.moveTo(l / 2 - 36, 262)
  ctx.lineTo(l / 2, 226)
  ctx.lineTo(l / 2 + 36, 262)
  ctx.closePath()
  ctx.fill()
  ctx.strokeStyle = 'rgba(255, 245, 200, 0.9)'
  ctx.lineWidth = 3
  for (const angle of [-0.5, -0.25, 0, 0.25, 0.5]) {
    ctx.beginPath()
    ctx.moveTo(l / 2 + Math.sin(angle) * 50, 279 - Math.cos(angle) * 20)
    ctx.lineTo(l / 2 + Math.sin(angle) * 140, 279 - Math.cos(angle) * 110)
    ctx.stroke()
  }

  ctx.fillStyle = '#ffffff'
  ctx.textAlign = 'center'
  ctx.textBaseline = 'middle'
  ctx.font = "700 40px Georgia, 'Times New Roman', serif"
  ctx.fillText("L'Archipel", l / 2, 560)
  ctx.font = "600 22px system-ui, -apple-system, 'Segoe UI', sans-serif"
  ctx.fillText(`CARTE VÉRITÉ · ${options.nomCouleur.toUpperCase()}`, l / 2, 610)

  return finaliser(canvas, true)
}

export function textureIngredient(options: { icone: string; nom: string; couleur: string; trait: [number, number] }) {
  const { canvas, ctx } = canvasCarte()
  const { width: l, height: h } = canvas
  const texture = finaliser(canvas)
  ctx.fillStyle = '#f2e9d2'
  ctx.fillRect(0, 0, l, h)
  ctx.fillStyle = options.couleur
  ctx.globalAlpha = 0.16
  ctx.fillRect(0, 0, l, h)
  ctx.globalAlpha = 1
  ctx.strokeStyle = options.couleur
  ctx.lineWidth = 14
  ctx.strokeRect(14, 14, l - 28, h - 28)
  ctx.lineWidth = 2
  ctx.strokeStyle = 'rgba(60, 40, 20, 0.45)'
  ctx.strokeRect(36, 36, l - 72, h - 72)

  ctx.textAlign = 'center'
  ctx.textBaseline = 'middle'
  ctx.fillStyle = '#2b2118'
  ctx.font = "600 46px Georgia, 'Times New Roman', serif"
  ctx.fillText(options.nom, l / 2, 365)

  const pas = 62
  const x0 = l / 2 - pas
  const y0 = 470
  const point = (i: number) => [x0 + (i % 3) * pas, y0 + Math.floor(i / 3) * pas]
  ctx.fillStyle = 'rgba(43, 33, 24, 0.35)'
  for (let i = 0; i < 9; i++) {
    const [x, y] = point(i)
    ctx.beginPath()
    ctx.arc(x, y, 8, 0, Math.PI * 2)
    ctx.fill()
  }
  const [a, b] = options.trait.map(point)
  ctx.strokeStyle = options.couleur
  ctx.lineCap = 'round'
  ctx.lineWidth = 16
  ctx.beginPath()
  ctx.moveTo(a[0], a[1])
  ctx.lineTo(b[0], b[1])
  ctx.stroke()
  ctx.fillStyle = options.couleur
  for (const [x, y] of [a, b]) {
    ctx.beginPath()
    ctx.arc(x, y, 14, 0, Math.PI * 2)
    ctx.fill()
  }

  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="-20 -20 40 40" width="260" height="260" color="#3b2a12">${options.icone}</svg>`
  const image = new Image()
  image.onload = () => {
    ctx.drawImage(image, l / 2 - 130, 70, 260, 260)
    texture.needsUpdate = true
  }
  image.src = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`
  return texture
}

export function textureEmplacement(chiffre: string) {
  const canvas = document.createElement('canvas')
  canvas.width = 256
  canvas.height = 370
  const ctx = canvas.getContext('2d')!
  ctx.fillStyle = 'rgba(30, 20, 10, 0.55)'
  ctx.fillRect(0, 0, 256, 370)
  ctx.strokeStyle = 'rgba(233, 217, 180, 0.7)'
  ctx.lineWidth = 5
  ctx.setLineDash([16, 10])
  ctx.strokeRect(10, 10, 236, 350)
  ctx.fillStyle = 'rgba(233, 217, 180, 0.75)'
  ctx.font = "700 140px Georgia, 'Times New Roman', serif"
  ctx.textAlign = 'center'
  ctx.textBaseline = 'middle'
  ctx.fillText(chiffre, 128, 192)
  const texture = new THREE.CanvasTexture(canvas)
  texture.colorSpace = THREE.SRGBColorSpace
  texture.anisotropy = 8
  return texture
}
