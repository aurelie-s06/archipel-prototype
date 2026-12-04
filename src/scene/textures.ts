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
