import { useEffect, useRef } from 'react'
import * as THREE from 'three'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'

gsap.registerPlugin(ScrollTrigger)

const DESKTOP_THREAD = [
  [2.1, 0.2, 0], [2.8, -0.9, 0.1], [1.5, -2.1, 0.25],
  [-1.7, -3.7, 0], [-2.5, -5.2, -0.1], [-0.5, -6.7, 0.2],
  [2.3, -8.1, 0], [2.1, -9.7, 0.2], [-0.6, -11.1, 0],
  [-2.5, -12.8, -0.2], [-0.6, -14.4, 0.1], [2.3, -16.1, 0],
  [1.5, -17.8, 0.2], [-1.8, -19.3, 0], [-2.1, -21, -0.1],
  [0.3, -22.8, 0],
]
const MOBILE_THREAD = [
  [0.9, 5.2, 0], [1.45, 4.5, 0.1], [0.8, 3.4, 0.2],
  [-1.1, 2, 0], [-1.5, 0.5, -0.1], [0.1, -1, 0.2],
  [1.45, -2.5, 0], [1.25, -4.1, 0.2], [-0.55, -5.6, 0],
  [-1.5, -7.2, -0.2], [-0.25, -8.8, 0.1], [1.4, -10.5, 0],
  [0.75, -12.1, 0.2], [-1.1, -13.7, 0], [-1.1, -15.3, -0.1],
  [0.2, -17, 0],
]
const CAMERA_X = [0, 0.55, -0.35, 0.45, -0.4, 0]
const MOBILE_CAMERA_X = [0, 0.28, -0.22, 0.28, -0.25, 0]

const mat = (color, roughness = 0.55, metalness = 0) =>
  new THREE.MeshStandardMaterial({ color, roughness, metalness })

function addBox(parent, size, position, material, radius = 0) {
  const geometry = new THREE.BoxGeometry(...size)
  const mesh = new THREE.Mesh(geometry, material)
  mesh.position.set(...position)
  mesh.castShadow = true
  mesh.receiveShadow = true
  parent.add(mesh)
  return mesh
}

function createSpool(mobile) {
  const group = new THREE.Group()
  const wood = mat(0x65351f, 0.55, 0.04)
  const copper = mat(0xb9703c, 0.3, 0.38)
  const thread = mat(0xb96d43, 0.78)
  const core = new THREE.Mesh(new THREE.CylinderGeometry(0.72, 0.72, 1.78, mobile ? 32 : 56), wood)
  core.castShadow = true
  group.add(core)
  for (const y of [-0.98, 0.98]) {
    const flange = new THREE.Mesh(new THREE.CylinderGeometry(1.04, 1.04, 0.17, 56), copper)
    flange.position.y = y
    flange.castShadow = true
    group.add(flange)
    const rim = new THREE.Mesh(new THREE.TorusGeometry(0.99, 0.025, 8, 56), wood)
    rim.rotation.x = Math.PI / 2
    rim.position.y = y + (y > 0 ? 0.09 : -0.09)
    group.add(rim)
  }
  const turns = mobile ? 24 : 38
  const points = Array.from({ length: turns * 22 + 1 }, (_, i) => {
    const t = i / (turns * 22)
    const a = t * turns * Math.PI * 2
    return new THREE.Vector3(0.755 * Math.cos(a), -0.83 + t * 1.66, 0.755 * Math.sin(a))
  })
  group.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(points), points.length, 0.023, 5), thread))
  return group
}

function createSewingMachine() {
  const group = new THREE.Group()
  const enamel = mat(0x3b2117, 0.27, 0.28)
  const copper = mat(0xc17a48, 0.3, 0.58)
  const steel = mat(0xd9c6a8, 0.2, 0.82)
  const dark = mat(0x1d120d, 0.42, 0.12)
  const fabric = mat(0xc18b62, 0.88)

  addBox(group, [4.5, 0.28, 1.8], [0, -0.35, 0], dark)
  const cloth = new THREE.Mesh(new THREE.PlaneGeometry(3.8, 1.45), fabric)
  cloth.rotation.x = -Math.PI / 2
  cloth.position.set(-0.05, -0.195, 0.03)
  cloth.receiveShadow = true
  group.add(cloth)

  // Corps moulé en une seule silhouette avec un véritable arceau ouvert.
  const silhouette = new THREE.Shape()
  silhouette.moveTo(-1.9, -0.18)
  silhouette.lineTo(1.55, -0.18)
  silhouette.lineTo(1.55, 1.48)
  silhouette.quadraticCurveTo(1.55, 1.84, 1.2, 1.84)
  silhouette.lineTo(-1.12, 1.84)
  silhouette.quadraticCurveTo(-1.5, 1.84, -1.5, 1.48)
  silhouette.lineTo(-1.5, 0.18)
  silhouette.lineTo(-1.9, 0.18)
  silhouette.closePath()

  const opening = new THREE.Path()
  opening.moveTo(-1.02, 0.24)
  opening.lineTo(-0.88, 1.08)
  opening.quadraticCurveTo(-0.84, 1.39, -0.48, 1.39)
  opening.lineTo(0.54, 1.39)
  opening.quadraticCurveTo(0.88, 1.39, 0.88, 1.05)
  opening.lineTo(0.88, 0.24)
  opening.closePath()
  silhouette.holes.push(opening)

  const castBody = new THREE.Mesh(
    new THREE.ExtrudeGeometry(silhouette, {
      depth: 0.64, bevelEnabled: true, bevelSegments: 3, steps: 1,
      bevelSize: 0.055, bevelThickness: 0.055,
    }),
    enamel,
  )
  castBody.position.z = -0.32
  castBody.castShadow = true
  castBody.receiveShadow = true
  group.add(castBody)

  addBox(group, [0.62, 0.86, 0.035], [1.19, 0.92, 0.355], copper)
  addBox(group, [0.43, 0.12, 0.78], [0.78, 0.24, 0.02], steel)
  addBox(group, [0.58, 0.075, 0.72], [0.78, 0.37, 0.02], copper)
  for (const [x, y] of [[1.22, 1.24], [1.22, 0.58], [-1.28, 1.53]]) {
    const screw = new THREE.Mesh(new THREE.SphereGeometry(0.045, 16, 12), steel)
    screw.position.set(x, y, 0.39)
    group.add(screw)
  }

  const needleBar = new THREE.Group()
  const needle = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.012, 0.92, 12), steel)
  needle.position.y = -0.4
  needleBar.add(needle)
  addBox(needleBar, [0.42, 0.09, 0.12], [0.12, -0.84, 0], steel)
  needleBar.position.set(0.82, 0.72, 0.42)
  group.add(needleBar)

  const wheel = new THREE.Group()
  wheel.add(new THREE.Mesh(new THREE.TorusGeometry(0.56, 0.075, 12, 48), copper))
  const hub = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.14, 0.22, 24), steel)
  hub.rotation.x = Math.PI / 2
  wheel.add(hub)
  for (let i = 0; i < 4; i += 1) {
    const spoke = addBox(wheel, [0.82, 0.045, 0.045], [0, 0, 0], copper)
    spoke.rotation.z = i * Math.PI / 4
  }
  wheel.position.set(-1.82, 0.85, 0.45)
  group.add(wheel)

  const pin = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 0.42, 12), steel)
  pin.position.set(-0.95, 2.03, 0)
  group.add(pin)
  const miniSpool = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.16, 0.3, 24), mat(0xd6a16e, 0.8))
  miniSpool.position.set(-0.95, 2.36, 0)
  group.add(miniSpool)
  const threadGuide = new THREE.Mesh(new THREE.TorusGeometry(0.1, 0.018, 8, 20), steel)
  threadGuide.position.set(-0.42, 1.97, 0.36)
  group.add(threadGuide)

  const stitches = new THREE.Group()
  const stitchMaterial = mat(0xf0d4ad, 0.65)
  for (let i = 0; i < 28; i += 1) {
    const dash = new THREE.Mesh(new THREE.BoxGeometry(0.075, 0.018, 0.035), stitchMaterial)
    dash.position.set(-1.15 + i * 0.078, -0.177, 0.25)
    stitches.add(dash)
  }
  group.add(stitches)
  return { group, wheel, needleBar, stitches }
}

function createTapeMeasure() {
  const group = new THREE.Group()
  const tape = mat(0xe4b65f, 0.7)
  const edge = mat(0x7b4a2c, 0.55)
  const coil = new THREE.Mesh(new THREE.TorusGeometry(0.86, 0.15, 12, 80), tape)
  coil.rotation.x = Math.PI / 2
  group.add(coil)
  const inner = new THREE.Mesh(new THREE.CylinderGeometry(0.48, 0.48, 0.12, 48), edge)
  group.add(inner)
  for (let i = 0; i < 32; i += 1) {
    const angle = (i / 32) * Math.PI * 2
    const tick = new THREE.Mesh(new THREE.BoxGeometry(0.035, 0.11, 0.025), edge)
    tick.position.set(Math.cos(angle) * 0.86, 0.17, Math.sin(angle) * 0.86)
    group.add(tick)
  }
  const tail = new THREE.Mesh(new THREE.BoxGeometry(2.7, 0.12, 0.12), tape)
  tail.position.set(1.55, 0.05, 0)
  tail.rotation.z = -0.22
  group.add(tail)
  for (let i = 0; i < 13; i += 1) {
    const mark = new THREE.Mesh(new THREE.BoxGeometry(0.025, 0.025, i % 5 === 0 ? 0.1 : 0.055), edge)
    mark.position.set(0.45 + i * 0.18, 0.12, 0)
    group.add(mark)
  }
  return group
}

function createGarment() {
  const group = new THREE.Group()
  const cloth = mat(0x9c5637, 0.88)
  const trim = mat(0xe0b27f, 0.48)
  const shape = new THREE.Shape()
  shape.moveTo(-0.55, 1.25)
  shape.lineTo(-1.15, 0.9)
  shape.lineTo(-0.85, 0.35)
  shape.lineTo(-0.68, 0.5)
  shape.lineTo(-0.78, -1.45)
  shape.quadraticCurveTo(0, -1.7, 0.78, -1.45)
  shape.lineTo(0.68, 0.5)
  shape.lineTo(0.85, 0.35)
  shape.lineTo(1.15, 0.9)
  shape.lineTo(0.55, 1.25)
  shape.lineTo(0.22, 0.95)
  shape.quadraticCurveTo(0, 0.8, -0.22, 0.95)
  shape.closePath()
  const dress = new THREE.Mesh(new THREE.ShapeGeometry(shape, 18), cloth)
  dress.position.z = 0.12
  dress.castShadow = true
  group.add(dress)
  const seam = new THREE.Mesh(new THREE.TorusGeometry(0.24, 0.018, 6, 32, Math.PI), trim)
  seam.position.set(0, 0.94, 0.15)
  seam.rotation.z = Math.PI
  group.add(seam)
  const hanger = new THREE.Group()
  const hook = new THREE.Mesh(new THREE.TorusGeometry(0.16, 0.025, 8, 24, Math.PI * 1.5), trim)
  hook.position.y = 1.65
  hanger.add(hook)
  const bar = new THREE.Mesh(new THREE.BoxGeometry(1.85, 0.045, 0.05), trim)
  bar.position.y = 1.25
  hanger.add(bar)
  const left = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.75, 0.05), trim)
  left.position.set(-0.45, 1.48, 0)
  left.rotation.z = -0.48
  hanger.add(left)
  const right = left.clone()
  right.position.x = 0.45
  right.rotation.z = 0.48
  hanger.add(right)
  group.add(hanger)
  return group
}

function createNotebookScene() {
  const group = new THREE.Group()
  const leather = mat(0x633820, 0.48, 0.08)
  const paper = mat(0xf0e4cf, 0.92)
  const ink = new THREE.MeshStandardMaterial({ color: 0x9a7657, roughness: 0.9, transparent: true, opacity: 1 })
  const brass = mat(0xc18a4d, 0.32, 0.62)

  const cover = new THREE.Mesh(new THREE.BoxGeometry(3.12, 0.13, 2.28), leather)
  cover.position.y = -0.08
  cover.castShadow = true
  group.add(cover)

  const leftPage = new THREE.Mesh(new THREE.PlaneGeometry(1.42, 2.05), paper)
  leftPage.position.set(-0.73, 0.02, 0.105)
  group.add(leftPage)
  const rightPage = new THREE.Mesh(new THREE.PlaneGeometry(1.42, 2.05), paper)
  rightPage.position.set(0.73, 0.02, 0.105)
  group.add(rightPage)

  const spine = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.09, 2.15, 24), brass)
  spine.rotation.x = Math.PI / 2
  spine.position.set(0, 0.02, 0.13)
  group.add(spine)

  const paperLines = new THREE.Group()
  for (let page = 0; page < 2; page += 1) {
    for (let row = 0; row < 7; row += 1) {
      const line = new THREE.Mesh(new THREE.BoxGeometry(0.94, 0.018, 0.012), ink)
      line.position.set(page === 0 ? -0.73 : 0.73, 0.62 - row * 0.19, 0.125)
      paperLines.add(line)
    }
  }
  group.add(paperLines)

  const diagram = new THREE.Mesh(new THREE.TorusGeometry(0.28, 0.018, 6, 40), brass)
  diagram.position.set(-0.72, -0.55, 0.14)
  group.add(diagram)

  const digitalPanel = new THREE.Group()
  digitalPanel.position.set(0.73, 0.02, 0.17)
  digitalPanel.scale.setScalar(0.001)
  const screenMaterial = new THREE.MeshStandardMaterial({
    color: 0x21140e, roughness: 0.34, metalness: 0.12, transparent: true, opacity: 0,
  })
  digitalPanel.add(new THREE.Mesh(new THREE.PlaneGeometry(1.28, 1.88), screenMaterial))
  const accentMaterial = new THREE.MeshStandardMaterial({ color: 0xd68a4f, transparent: true, opacity: 0 })
  const lightMaterial = new THREE.MeshStandardMaterial({ color: 0xf1e3cd, transparent: true, opacity: 0 })
  for (let i = 0; i < 5; i += 1) {
    const line = new THREE.Mesh(new THREE.BoxGeometry(0.82, 0.045, 0.018), i === 0 ? accentMaterial : lightMaterial)
    line.position.set(0, 0.58 - i * 0.25, 0.025)
    digitalPanel.add(line)
  }
  const badge = new THREE.Mesh(new THREE.CircleGeometry(0.12, 24), accentMaterial)
  badge.position.set(-0.43, -0.72, 0.03)
  digitalPanel.add(badge)
  group.add(digitalPanel)

  return { group, digitalPanel, screenMaterial, accentMaterial, lightMaterial, paperLines, ink }
}

function createPaymentScene() {
  const group = new THREE.Group()
  const phone = new THREE.Group()
  const body = new THREE.Mesh(new THREE.BoxGeometry(1.12, 1.95, 0.14), mat(0x211711, 0.28, 0.32))
  phone.add(body)
  const screen = new THREE.Mesh(new THREE.PlaneGeometry(0.94, 1.68), mat(0xe7d7bd, 0.55))
  screen.position.z = 0.075
  phone.add(screen)
  const screenLine = mat(0x9b5c36, 0.65)
  for (let i = 0; i < 4; i += 1) {
    const line = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.055, 0.01), screenLine)
    line.position.set(0, 0.42 - i * 0.23, 0.09)
    phone.add(line)
  }
  phone.position.set(-1.05, 0, 0)
  group.add(phone)
  const coinMaterial = mat(0xd69a4f, 0.28, 0.72)
  for (let i = 0; i < 3; i += 1) {
    const coin = new THREE.Mesh(new THREE.CylinderGeometry(0.36, 0.36, 0.12, 40), coinMaterial)
    coin.position.set(0.65 + (i % 2) * 0.42, -0.52 + Math.floor(i / 2) * 0.2, 0.05 + i * 0.04)
    coin.rotation.x = Math.PI / 2
    group.add(coin)
    const inset = new THREE.Mesh(new THREE.TorusGeometry(0.24, 0.025, 8, 32), mat(0x74401f, 0.4, 0.5))
    inset.position.copy(coin.position)
    inset.position.z += 0.07
    group.add(inset)
  }
  const receipt = new THREE.Mesh(new THREE.PlaneGeometry(0.85, 1.35), mat(0xf1e5d2, 0.9))
  receipt.position.set(1.3, 0.05, -0.1)
  receipt.rotation.z = -0.12
  group.add(receipt)
  for (let i = 0; i < 4; i += 1) {
    const line = new THREE.Mesh(new THREE.BoxGeometry(0.48, 0.035, 0.015), screenLine)
    line.position.set(1.3, 0.42 - i * 0.2, -0.07)
    line.rotation.z = -0.12
    group.add(line)
  }
  return group
}

export default function CinematicScene({ journeyRef }) {
  const canvasRef = useRef(null)

  useEffect(() => {
    const canvas = canvasRef.current
    const journey = journeyRef.current
    if (!canvas || !journey) return undefined

    const mobile = window.matchMedia('(max-width: 767px)').matches
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const renderer = new THREE.WebGLRenderer({
      canvas,
      alpha: true,
      antialias: !mobile,
      powerPreference: 'high-performance',
    })
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, mobile ? 1.25 : 1.65))
    renderer.outputColorSpace = THREE.SRGBColorSpace
    renderer.toneMapping = THREE.ACESFilmicToneMapping
    renderer.toneMappingExposure = 1.12

    const scene = new THREE.Scene()
    const camera = new THREE.PerspectiveCamera(mobile ? 43 : 35, 1, 0.1, 90)
    camera.position.set(0, 0.2, mobile ? 13 : 10.8)
    scene.add(new THREE.AmbientLight(0xffe7c8, 1.8))
    const key = new THREE.DirectionalLight(0xffd09a, 4.5)
    key.position.set(-3, 5, 7)
    scene.add(key)
    const rim = new THREE.PointLight(0xe28c53, 22, 20)
    rim.position.set(4, 2, 3)
    scene.add(rim)
    const fill = new THREE.PointLight(0xf5deb7, 12, 18)
    fill.position.set(-4, -5, 4)
    scene.add(fill)

    const spool = createSpool(mobile)
    spool.position.set(mobile ? 0.15 : 2.15, mobile ? 5.7 : 0.25, 0)
    scene.add(spool)

    const threadCurve = new THREE.CatmullRomCurve3(
      (mobile ? MOBILE_THREAD : DESKTOP_THREAD).map(([x, y, z]) => new THREE.Vector3(x, y, z)),
    )
    const threadGeometry = new THREE.TubeGeometry(threadCurve, mobile ? 760 : 1500, 0.024, 6, false)
    const threadMaterial = mat(0xf2d5ad, 0.55)
    threadMaterial.emissive = new THREE.Color(0x70421f)
    threadMaterial.emissiveIntensity = 0.28
    const thread = new THREE.Mesh(threadGeometry, threadMaterial)
    threadGeometry.setDrawRange(0, 0)
    scene.add(thread)

    const machine = createSewingMachine()
    machine.group.position.set(mobile ? 0.15 : -0.15, mobile ? -2.9 : -4.35, 0)
    machine.group.scale.setScalar(mobile ? 0.78 : 1)
    scene.add(machine.group)

    const tape = createTapeMeasure()
    tape.position.set(mobile ? 0 : -0.1, mobile ? -7.5 : -9.2, 0)
    tape.scale.setScalar(mobile ? 0.9 : 1.12)
    scene.add(tape)

    const garment = createGarment()
    garment.position.set(mobile ? 0 : 0.1, mobile ? -11.8 : -13.4, 0)
    garment.scale.setScalar(mobile ? 0.82 : 1.05)
    scene.add(garment)

    const notebook = createNotebookScene()
    notebook.group.position.set(mobile ? 0 : 0.05, mobile ? -13.8 : -16.3, 0)
    notebook.group.scale.setScalar(mobile ? 0.82 : 1)
    scene.add(notebook.group)

    const payment = createPaymentScene()
    payment.position.set(mobile ? 0 : 0.05, mobile ? -15.7 : -18.1, 0)
    payment.scale.setScalar(mobile ? 0.82 : 1)
    scene.add(payment)

    const render = () => renderer.render(scene, camera)
    const setProgress = (progress) => {
      const p = THREE.MathUtils.clamp(progress, 0, 1)
      const points = mobile ? MOBILE_CAMERA_X : CAMERA_X
      const at = p * (points.length - 1)
      const index = Math.floor(at)
      camera.position.x = THREE.MathUtils.lerp(points[index], points[Math.min(index + 1, points.length - 1)], at - index)
      camera.position.y = mobile ? 2.7 - p * 19.7 : 0.2 - p * 22.6
      camera.lookAt(camera.position.x, camera.position.y, 0)
      const count = threadGeometry.index?.count ?? threadGeometry.attributes.position.count
      threadGeometry.setDrawRange(0, Math.floor(count * (reducedMotion ? 1 : 0.08 + p * 0.92)))
      spool.rotation.y = p * Math.PI * 1.4
      const intro = p < 0.12 ? 0.78 + (p / 0.12) * 0.22 : 1
      spool.scale.setScalar((mobile ? 0.72 : 1) * intro)
      const sewingWindow = THREE.MathUtils.clamp((p - 0.12) / 0.2, 0, 1)
      machine.wheel.rotation.z = -sewingWindow * Math.PI * 5
      machine.needleBar.position.y = 0.72 + (reducedMotion ? 0 : Math.sin(sewingWindow * Math.PI * 28) * 0.12)
      const stitchCount = Math.floor(28 * sewingWindow)
      machine.stitches.children.forEach((stitch, i) => { stitch.visible = i < stitchCount })
      tape.rotation.z = p > 0.34 && p < 0.55 ? Math.sin(p * 18) * 0.12 : 0
      garment.rotation.y = p > 0.55 && p < 0.68 ? Math.sin(p * 15) * 0.12 : 0

      const paperToScreen = THREE.MathUtils.clamp((p - 0.7) / 0.13, 0, 1)
      notebook.group.rotation.z = (1 - paperToScreen) * Math.sin(p * 10) * 0.035
      notebook.digitalPanel.scale.setScalar(Math.max(0.001, paperToScreen))
      notebook.screenMaterial.opacity = paperToScreen
      notebook.accentMaterial.opacity = paperToScreen
      notebook.lightMaterial.opacity = paperToScreen
      notebook.ink.opacity = 1 - paperToScreen

      payment.rotation.y = p > 0.84 ? Math.sin(p * 12) * 0.08 : 0
      render()
    }

    const resize = () => {
      const width = canvas.clientWidth
      const height = canvas.clientHeight
      if (!width || !height) return
      camera.aspect = width / height
      camera.position.z = mobile ? 13 : 10.8
      camera.updateProjectionMatrix()
      renderer.setSize(width, height, false)
      render()
    }
    resize()
    setProgress(0)

    let trigger
    let resizeObserver
    if (!reducedMotion) {
      const intro = gsap.fromTo(spool.scale, { x: 0.58, y: 0.58, z: 0.58 }, {
        x: mobile ? 0.72 : 1, y: mobile ? 0.72 : 1, z: mobile ? 0.72 : 1,
        duration: 1.5, ease: 'power3.out',
      })
      trigger = ScrollTrigger.create({
        trigger: journey,
        start: 'top top',
        end: 'bottom bottom',
        onUpdate: (self) => setProgress(self.progress),
      })
      resizeObserver = new ResizeObserver(resize)
      resizeObserver.observe(canvas)
      return () => {
        trigger.kill()
        intro.kill()
        resizeObserver.disconnect()
        scene.traverse((object) => {
          object.geometry?.dispose()
          if (Array.isArray(object.material)) object.material.forEach((m) => m.dispose())
          else object.material?.dispose()
        })
        renderer.dispose()
      }
    }

    setProgress(1)
    resizeObserver = new ResizeObserver(resize)
    resizeObserver.observe(canvas)
    return () => {
      resizeObserver.disconnect()
      scene.traverse((object) => {
        object.geometry?.dispose()
        if (Array.isArray(object.material)) object.material.forEach((m) => m.dispose())
        else object.material?.dispose()
      })
      renderer.dispose()
    }
  }, [journeyRef])

  return <canvas ref={canvasRef} className="cinematic-canvas" aria-hidden="true" />
}
