import { useEffect, useRef } from 'react'
import * as THREE from 'three'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'

gsap.registerPlugin(ScrollTrigger)

const THREAD_POINTS = [
  [2.1, 0.2, 0],
  [2.8, -0.9, 0.1],
  [1.5, -2.1, 0.25],
  [-1.7, -3.7, 0],
  [-2.5, -5.2, -0.1],
  [-0.5, -6.7, 0.2],
  [2.3, -8.1, 0],
  [2.1, -9.7, 0.2],
  [-0.6, -11.1, 0],
  [-2.5, -12.8, -0.2],
  [-0.6, -14.4, 0.1],
  [2.3, -16.1, 0],
  [1.5, -17.8, 0.2],
  [-1.8, -19.3, 0],
  [-2.1, -21, -0.1],
  [0.3, -22.8, 0],
]

const CAMERA_X = [0, 0.55, -0.35, 0.45, -0.4, 0]

function createSpool() {
  const spool = new THREE.Group()
  const wood = new THREE.MeshStandardMaterial({
    color: 0x8b4b2d,
    roughness: 0.46,
    metalness: 0.08,
  })
  const copper = new THREE.MeshStandardMaterial({
    color: 0xdc9051,
    roughness: 0.27,
    metalness: 0.5,
  })
  const fiber = new THREE.MeshStandardMaterial({
    color: 0xa85a32,
    roughness: 0.84,
  })
  const sheen = new THREE.MeshStandardMaterial({
    color: 0xf5deb7,
    roughness: 0.5,
  })

  const core = new THREE.Mesh(new THREE.CylinderGeometry(0.74, 0.74, 1.8, 48), wood)
  core.castShadow = true
  core.receiveShadow = true
  spool.add(core)

  for (const y of [-0.98, 0.98]) {
    const flange = new THREE.Mesh(new THREE.CylinderGeometry(1.04, 1.04, 0.18, 48), copper)
    flange.position.y = y
    flange.castShadow = true
    flange.receiveShadow = true
    spool.add(flange)
  }

  const ringCount = window.matchMedia('(max-width: 767px)').matches ? 24 : 38
  for (let index = 0; index < ringCount; index += 1) {
    const y = -0.82 + (index / (ringCount - 1)) * 1.64
    const ring = new THREE.Mesh(
      new THREE.TorusGeometry(0.755, index % 3 === 0 ? 0.022 : 0.012, 5, 48),
      index % 4 === 0 ? sheen : fiber,
    )
    ring.rotation.x = Math.PI / 2
    ring.position.y = y
    spool.add(ring)
  }

  return spool
}

function createNeedle() {
  const needle = new THREE.Group()
  const metal = new THREE.MeshStandardMaterial({
    color: 0xf5deb7,
    metalness: 0.8,
    roughness: 0.22,
  })
  const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.002, 3.5, 10), metal)
  shaft.position.y = 0.15
  needle.add(shaft)

  const eye = new THREE.Mesh(new THREE.TorusGeometry(0.075, 0.018, 8, 18), metal)
  eye.position.y = 1.85
  needle.add(eye)
  needle.rotation.z = -0.76
  needle.position.set(2.05, 0.24, 0.45)
  return needle
}

export default function CinematicScene({ journeyRef }) {
  const canvasRef = useRef(null)

  useEffect(() => {
    const canvas = canvasRef.current
    const journey = journeyRef.current
    if (!canvas || !journey) return undefined

    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const mobile = window.matchMedia('(max-width: 767px)').matches
    const context = canvas.getContext('webgl2', {
      alpha: true,
      antialias: !mobile,
      powerPreference: 'high-performance',
    })
    if (!context) return undefined

    const renderer = new THREE.WebGLRenderer({
      canvas,
      context,
      alpha: true,
      antialias: !mobile,
      powerPreference: 'high-performance',
    })
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, mobile ? 1.25 : 1.6))
    renderer.setSize(canvas.clientWidth, canvas.clientHeight, false)
    renderer.outputColorSpace = THREE.SRGBColorSpace
    renderer.toneMapping = THREE.ACESFilmicToneMapping
    renderer.toneMappingExposure = 1.15

    const scene = new THREE.Scene()
    const camera = new THREE.PerspectiveCamera(34, canvas.clientWidth / canvas.clientHeight, 0.1, 80)
    camera.position.set(0, 0.2, 10.8)

    scene.add(new THREE.AmbientLight(0xffe7c8, 1.4))
    const keyLight = new THREE.DirectionalLight(0xffd09a, 4.2)
    keyLight.position.set(-3, 5, 7)
    scene.add(keyLight)
    const rimLight = new THREE.PointLight(0xc66a3c, 32, 20)
    rimLight.position.set(4, 1, 2)
    scene.add(rimLight)

    const spool = createSpool()
    spool.position.set(2.15, 0.25, 0)
    scene.add(spool)

    const needle = createNeedle()
    scene.add(needle)

    const threadCurve = new THREE.CatmullRomCurve3(
      THREAD_POINTS.map(([x, y, z]) => new THREE.Vector3(x, y, z)),
    )
    const threadGeometry = new THREE.BufferGeometry().setFromPoints(threadCurve.getPoints(1400))
    const threadMaterial = new THREE.LineBasicMaterial({
      color: 0xf5deb7,
      transparent: true,
      opacity: 0.92,
    })
    const thread = new THREE.Line(threadGeometry, threadMaterial)
    threadGeometry.setDrawRange(0, 0)
    scene.add(thread)

    const ruler = new THREE.Group()
    const rulerMaterial = new THREE.MeshStandardMaterial({
      color: 0xdc9051,
      emissive: 0x4a2413,
      roughness: 0.55,
    })
    for (let mark = 0; mark < 18; mark += 1) {
      const height = mark % 3 === 0 ? 0.24 : 0.12
      const tick = new THREE.Mesh(new THREE.BoxGeometry(0.018, height, 0.018), rulerMaterial)
      tick.position.set(mark * 0.15, -4.3 + height / 2, 0.2)
      ruler.add(tick)
    }
    ruler.position.x = -1.3
    scene.add(ruler)

    const render = () => renderer.render(scene, camera)
    const resize = () => {
      const width = canvas.clientWidth
      const height = canvas.clientHeight
      if (!width || !height) return
      camera.aspect = width / height
      camera.fov = mobile ? 43 : 34
      camera.position.z = mobile ? 12.8 : 10.8
      camera.updateProjectionMatrix()
      renderer.setSize(width, height, false)
      render()
    }

    const setProgress = (progress) => {
      const safeProgress = Math.max(0, Math.min(1, progress))
      threadGeometry.setDrawRange(0, Math.floor(1400 * safeProgress))
      camera.position.y = 0.2 - safeProgress * 22.6
      const cameraIndex = safeProgress * (CAMERA_X.length - 1)
      const startIndex = Math.floor(cameraIndex)
      const blend = cameraIndex - startIndex
      const nextIndex = Math.min(startIndex + 1, CAMERA_X.length - 1)
      camera.position.x = THREE.MathUtils.lerp(CAMERA_X[startIndex], CAMERA_X[nextIndex], blend)
      camera.lookAt(camera.position.x, camera.position.y, 0)

      const returnToSpool = Math.max(0, (safeProgress - 0.84) / 0.16)
      const introScale = safeProgress < 0.16 ? 1 - safeProgress * 1.6 : 0.74
      const scale = THREE.MathUtils.lerp(introScale, 1, returnToSpool)
      spool.scale.setScalar(scale)
      spool.position.y = THREE.MathUtils.lerp(0.25, camera.position.y, returnToSpool)
      spool.rotation.y = safeProgress * Math.PI * 1.4
      needle.rotation.z = -0.76 + safeProgress * 0.68
      threadMaterial.color.setHSL(0.095 - safeProgress * 0.018, 0.54, 0.78)
      render()
    }

    resize()
    if (reducedMotion) {
      threadGeometry.setDrawRange(0, 1400)
      render()
    } else {
      const intro = gsap.timeline({ onUpdate: render })
      intro.fromTo(spool.scale, { x: 0.78, y: 0.78, z: 0.78 }, {
        x: 1, y: 1, z: 1, duration: 1.3, ease: 'power3.out',
      })
      intro.from(needle.rotation, { z: -1.3, duration: 1.1, ease: 'power2.out' }, '-=0.7')

      const trigger = ScrollTrigger.create({
        trigger: journey,
        start: 'top top',
        end: 'bottom bottom',
        onUpdate: (self) => setProgress(self.progress),
      })

      const resizeObserver = new ResizeObserver(resize)
      resizeObserver.observe(canvas)

      return () => {
        trigger.kill()
        intro.kill()
        resizeObserver.disconnect()
        threadGeometry.dispose()
        threadMaterial.dispose()
        scene.traverse((object) => {
          if (object.geometry && object.geometry !== threadGeometry) object.geometry.dispose()
          if (object.material && object.material !== threadMaterial) {
            if (Array.isArray(object.material)) object.material.forEach((material) => material.dispose())
            else object.material.dispose()
          }
        })
        renderer.dispose()
      }
    }

    const resizeObserver = new ResizeObserver(resize)
    resizeObserver.observe(canvas)
    return () => {
      resizeObserver.disconnect()
      threadGeometry.dispose()
      threadMaterial.dispose()
      scene.traverse((object) => {
        if (object.geometry && object.geometry !== threadGeometry) object.geometry.dispose()
        if (object.material && object.material !== threadMaterial) {
          if (Array.isArray(object.material)) object.material.forEach((material) => material.dispose())
          else object.material.dispose()
        }
      })
      renderer.dispose()
    }
  }, [journeyRef])

  return <canvas ref={canvasRef} className="cinematic-canvas" aria-hidden="true" />
}
