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

  ctx.font = "italic 40px Georgia, 'Times New Roman', serif"
  ctx.fillStyle = '#2b2118'
  const texte = lignes(ctx, `« ${options.texte} »`, l - 110)
  const interligne = 52
  const debut = 455 - ((texte.length - 1) * interligne) / 2
  texte.forEach((ligne, i) => ctx.fillText(ligne, l / 2, debut + i * interligne))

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

export function textureFragment(symbole: string, couleur: string) {
  const t = 256
  const canvas = document.createElement('canvas')
  canvas.width = t
  canvas.height = t
  const ctx = canvas.getContext('2d')!
  const fond = ctx.createLinearGradient(0, 0, t, t)
  fond.addColorStop(0, '#d9ecff')
  fond.addColorStop(1, '#8fb4d9')
  ctx.fillStyle = fond
  ctx.fillRect(0, 0, t, t)
  ctx.strokeStyle = couleur
  ctx.lineWidth = 16
  ctx.strokeRect(8, 8, t - 16, t - 16)
  ctx.fillStyle = '#1f2a44'
  ctx.strokeStyle = '#1f2a44'
  const c = t / 2

  if (symbole === 'engrenage') {
    for (let i = 0; i < 8; i++) {
      ctx.save()
      ctx.translate(c, c)
      ctx.rotate((i / 8) * Math.PI * 2)
      ctx.fillRect(-14, -82, 28, 30)
      ctx.restore()
    }
    ctx.beginPath()
    ctx.arc(c, c, 60, 0, Math.PI * 2)
    ctx.fill()
    ctx.globalCompositeOperation = 'destination-out'
    ctx.beginPath()
    ctx.arc(c, c, 22, 0, Math.PI * 2)
    ctx.fill()
    ctx.globalCompositeOperation = 'destination-over'
    ctx.fillStyle = fond
    ctx.fillRect(0, 0, t, t)
    ctx.globalCompositeOperation = 'source-over'
  } else if (symbole === 'goutte') {
    ctx.beginPath()
    ctx.moveTo(c, 44)
    ctx.bezierCurveTo(c + 20, 90, c + 72, 130, c + 72, 160)
    ctx.arc(c, 160, 72, 0, Math.PI)
    ctx.bezierCurveTo(c - 72, 130, c - 20, 90, c, 44)
    ctx.fill()
  } else if (symbole === 'opale') {
    ctx.beginPath()
    ctx.moveTo(c, 40)
    ctx.lineTo(c + 70, 100)
    ctx.lineTo(c + 44, 210)
    ctx.lineTo(c - 44, 210)
    ctx.lineTo(c - 70, 100)
    ctx.closePath()
    ctx.fill()
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.5)'
    ctx.lineWidth = 4
    ctx.beginPath()
    ctx.moveTo(c - 70, 100)
    ctx.lineTo(c + 70, 100)
    ctx.moveTo(c, 40)
    ctx.lineTo(c, 210)
    ctx.stroke()
  } else {
    ctx.beginPath()
    ctx.arc(c, c, 80, 0, Math.PI * 2)
    ctx.fill()
    ctx.globalCompositeOperation = 'destination-out'
    ctx.beginPath()
    ctx.arc(c + 38, c - 22, 70, 0, Math.PI * 2)
    ctx.fill()
    ctx.globalCompositeOperation = 'destination-over'
    ctx.fillStyle = fond
    ctx.fillRect(0, 0, t, t)
    ctx.globalCompositeOperation = 'source-over'
  }

  const texture = new THREE.CanvasTexture(canvas)
  texture.colorSpace = THREE.SRGBColorSpace
  texture.anisotropy = 8
  return texture
}

export function texturePouvoir(options: { heros: string; nom: string; texte: string; couleur: string }) {
  const { canvas, ctx } = canvasCarte()
  const { width: l, height: h } = canvas
  ctx.fillStyle = '#1b1712'
  ctx.fillRect(0, 0, l, h)
  ctx.fillStyle = options.couleur
  ctx.fillRect(22, 22, l - 44, h - 44)
  const voile = ctx.createLinearGradient(0, 0, 0, h)
  voile.addColorStop(0, 'rgba(255, 255, 255, 0.22)')
  voile.addColorStop(1, 'rgba(0, 0, 0, 0.3)')
  ctx.fillStyle = voile
  ctx.fillRect(22, 22, l - 44, h - 44)
  ctx.strokeStyle = 'rgba(255, 250, 235, 0.85)'
  ctx.lineWidth = 3
  ctx.strokeRect(44, 44, l - 88, h - 88)

  ctx.fillStyle = '#fffaf0'
  ctx.textAlign = 'center'
  ctx.textBaseline = 'middle'
  ctx.font = "600 24px system-ui, -apple-system, 'Segoe UI', sans-serif"
  ctx.fillText(`POUVOIR · ${options.heros.toUpperCase()}`, l / 2, 104)

  ctx.beginPath()
  ctx.arc(l / 2, 250, 86, 0, Math.PI * 2)
  ctx.fillStyle = 'rgba(255, 250, 235, 0.92)'
  ctx.fill()
  ctx.fillStyle = options.couleur
  ctx.font = "700 110px Georgia, 'Times New Roman', serif"
  ctx.fillText(options.heros[0], l / 2, 258)

  ctx.fillStyle = '#fffaf0'
  ctx.font = "700 50px Georgia, 'Times New Roman', serif"
  const titre = lignes(ctx, options.nom, l - 120)
  titre.forEach((ligne, i) => ctx.fillText(ligne, l / 2, 410 + i * 56))

  ctx.font = "italic 32px Georgia, 'Times New Roman', serif"
  const texte = lignes(ctx, options.texte, l - 130)
  const debut = 420 + titre.length * 56 + 30
  texte.forEach((ligne, i) => ctx.fillText(ligne, l / 2, debut + i * 42))

  return finaliser(canvas)
}

export function texturePouvoirVerso(couleur: string) {
  const { canvas, ctx } = canvasCarte()
  const { width: l, height: h } = canvas
  ctx.fillStyle = '#26282f'
  ctx.fillRect(0, 0, l, h)
  ctx.strokeStyle = couleur
  ctx.lineWidth = 10
  ctx.strokeRect(30, 30, l - 60, h - 60)
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.08)'
  ctx.lineWidth = 14
  for (let x = -h; x < l; x += 46) {
    ctx.beginPath()
    ctx.moveTo(x, h)
    ctx.lineTo(x + h, 0)
    ctx.stroke()
  }
  ctx.fillStyle = '#d9dce4'
  ctx.textAlign = 'center'
  ctx.textBaseline = 'middle'
  ctx.font = "700 46px Georgia, 'Times New Roman', serif"
  ctx.fillText('Épuisé', l / 2, h / 2 - 30)
  ctx.font = "italic 28px Georgia, 'Times New Roman', serif"
  ctx.fillText('Résous une énigme', l / 2, h / 2 + 30)
  ctx.fillText('pour la redresser', l / 2, h / 2 + 66)
  return finaliser(canvas, true)
}

export function textureIngredient(options: { icone: string; nom: string; lettre: string }) {
  const { canvas, ctx } = canvasCarte()
  const { width: l, height: h } = canvas
  const texture = finaliser(canvas)
  ctx.fillStyle = '#efe4c8'
  ctx.fillRect(0, 0, l, h)
  ctx.strokeStyle = '#7a5a32'
  ctx.lineWidth = 10
  ctx.strokeRect(16, 16, l - 32, h - 32)
  ctx.lineWidth = 2
  ctx.strokeRect(34, 34, l - 68, h - 68)

  ctx.fillStyle = '#7a5a32'
  ctx.beginPath()
  ctx.arc(110, 112, 62, 0, Math.PI * 2)
  ctx.fill()
  ctx.fillStyle = '#f6ecd2'
  ctx.font = "700 92px Georgia, 'Times New Roman', serif"
  ctx.textAlign = 'center'
  ctx.textBaseline = 'middle'
  ctx.fillText(options.lettre, 110, 118)

  ctx.fillStyle = '#2b2118'
  ctx.font = "600 54px Georgia, 'Times New Roman', serif"
  ctx.fillText(options.nom, l / 2, 610)

  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="-20 -20 40 40" width="340" height="340" color="#3b2a12">${options.icone}</svg>`
  const image = new Image()
  image.onload = () => {
    ctx.drawImage(image, l / 2 - 170, 200, 340, 340)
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
