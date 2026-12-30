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
const MOBILE_CAMERA_X = [0, 0.28, -0.22, 0.28, -0.25, 0]

const MOBILE_THREAD_POINTS = [
  [0.9, 5.2, 0],
  [1.45, 4.5, 0.1],
  [0.8, 3.4, 0.2],
  [-1.1, 2, 0],
  [-1.5, 0.5, -0.1],
  [0.1, -1, 0.2],
  [1.45, -2.5, 0],
  [1.25, -4.1, 0.2],
  [-0.55, -5.6, 0],
  [-1.5, -7.2, -0.2],
  [-0.25, -8.8, 0.1],
  [1.4, -10.5, 0],
  [0.75, -12.1, 0.2],
  [-1.1, -13.7, 0],
  [-1.1, -15.3, -0.1],
  [0.2, -17, 0],
]

function createSpool(mobile) {
  const spool = new THREE.Group()
  const wood = new THREE.MeshStandardMaterial({
    color: 0x65351f,
    roughness: 0.58,
    metalness: 0.04,
  })
  const copper = new THREE.MeshStandardMaterial({
    color: 0xb9703c,
    roughness: 0.32,
    metalness: 0.36,
  })
  const fiber = new THREE.MeshStandardMaterial({
    color: 0xa85a32,
    roughness: 0.78,
    metalness: 0.01,
    emissive: 0x321509,
    emissiveIntensity: 0.28,
  })

  const core = new THREE.Mesh(new THREE.CylinderGeometry(0.72, 0.72, 1.78, mobile ? 32 : 48), wood)
  core.castShadow = true
  core.receiveShadow = true
  spool.add(core)

  for (const y of [-0.98, 0.98]) {
    const flange = new THREE.Mesh(
      new THREE.CylinderGeometry(1.04, 1.04, 0.17, mobile ? 32 : 48),
      copper,
    )
    flange.position.y = y
    flange.castShadow = true
    flange.receiveShadow = true
    spool.add(flange)

    const rim = new THREE.Mesh(
      new THREE.TorusGeometry(0.99, 0.025, 6, mobile ? 28 : 48),
      wood,
    )
    rim.rotation.x = Math.PI / 2
    rim.position.y = y + (y > 0 ? 0.09 : -0.09)
    spool.add(rim)
  }

  const turns = mobile ? 22 : 34
  const segments = turns * (mobile ? 18 : 24)
  const windingPoints = Array.from({ length: segments + 1 }, (_, index) => {
    const progress = index / segments
    const angle = progress * turns * Math.PI * 2
    return new THREE.Vector3(
      0.755 * Math.cos(angle),
      -0.83 + progress * 1.66,
      0.755 * Math.sin(angle),
    )
  })
  const windingCurve = new THREE.CatmullRomCurve3(windingPoints)
  const winding = new THREE.Mesh(
    new THREE.TubeGeometry(windingCurve, segments, 0.024, mobile ? 4 : 5, false),
    fiber,
  )
  spool.add(winding)

  return spool
}

function createNeedle(mobile, spoolY) {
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
  needle.position.set(mobile ? 1.05 : 2.05, spoolY + (mobile ? 0.12 : 0.24), 0.45)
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

    scene.add(new THREE.AmbientLight(0xffe7c8, 1.8))
    const keyLight = new THREE.DirectionalLight(0xffd09a, 5)
    keyLight.position.set(-3, mobile ? 7 : 5, 7)
    scene.add(keyLight)
    const rimLight = new THREE.PointLight(0xe28c53, 24, 18)
    rimLight.position.set(mobile ? 2 : 4, mobile ? 6 : 1, 2)
    scene.add(rimLight)
    const fillLight = new THREE.PointLight(0xf5deb7, 13, 15)
    fillLight.position.set(-3, mobile ? 4 : -1, 4)
    scene.add(fillLight)

    const initialScale = mobile ? 0.72 : 1
    const initialSpoolY = mobile ? 5.7 : 0.25
    const spool = createSpool(mobile)
    spool.position.set(mobile ? 0.15 : 2.15, initialSpoolY, 0)
    scene.add(spool)

    const needle = createNeedle(mobile, initialSpoolY)
    scene.add(needle)

    const threadCurve = new THREE.CatmullRomCurve3(
      (mobile ? MOBILE_THREAD_POINTS : THREAD_POINTS)
        .map(([x, y, z]) => new THREE.Vector3(x, y, z)),
    )
    const threadGeometry = new THREE.TubeGeometry(threadCurve, mobile ? 720 : 1400, 0.025, 5, false)
    const threadMaterial = new THREE.MeshStandardMaterial({
      color: 0xf5deb7,
      roughness: 0.56,
      metalness: 0.02,
      emissive: 0x70421f,
      emissiveIntensity: 0.38,
    })
    const thread = new THREE.Mesh(threadGeometry, threadMaterial)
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
      camera.fov = mobile ? 42 : 34
      camera.position.z = mobile ? 12.4 : 10.8
      if (mobile) camera.position.y = 2.7
      camera.lookAt(0, camera.position.y, 0)
      camera.updateProjectionMatrix()
      renderer.setSize(width, height, false)
      render()
    }

    const setProgress = (progress) => {
      const safeProgress = Math.max(0, Math.min(1, progress))
      const reveal = 0.08 + safeProgress * 0.92
      const drawCount = threadGeometry.index?.count ?? threadGeometry.attributes.position.count
      threadGeometry.setDrawRange(0, Math.floor(drawCount * reveal))
      camera.position.y = mobile
        ? 2.7 - safeProgress * 19.7
        : 0.2 - safeProgress * 22.6
      const cameraPoints = mobile ? MOBILE_CAMERA_X : CAMERA_X
      const cameraIndex = safeProgress * (cameraPoints.length - 1)
      const startIndex = Math.floor(cameraIndex)
      const blend = cameraIndex - startIndex
      const nextIndex = Math.min(startIndex + 1, cameraPoints.length - 1)
      camera.position.x = THREE.MathUtils.lerp(cameraPoints[startIndex], cameraPoints[nextIndex], blend)
      camera.lookAt(camera.position.x, camera.position.y, 0)

      const returnToSpool = Math.max(0, (safeProgress - 0.84) / 0.16)
      const introScale = safeProgress < 0.16
        ? initialScale - safeProgress * (mobile ? 0.25 : 1.6)
        : 0.74
      const scale = THREE.MathUtils.lerp(introScale, 1, returnToSpool)
      spool.scale.setScalar(scale)
      spool.position.y = THREE.MathUtils.lerp(initialSpoolY, camera.position.y, returnToSpool)
      spool.rotation.y = safeProgress * Math.PI * 1.4
      needle.rotation.z = -0.76 + safeProgress * 0.42
      threadMaterial.color.setHSL(0.105 - safeProgress * 0.018, 0.48, 0.78)
      render()
    }

    resize()
    setProgress(0)
    if (reducedMotion) {
      const drawCount = threadGeometry.index?.count ?? threadGeometry.attributes.position.count
      threadGeometry.setDrawRange(0, drawCount)
      render()
    } else {
      const intro = gsap.timeline({ onUpdate: render })
      const introScale = initialScale * 0.72
      intro.fromTo(spool.scale, {
        x: introScale, y: introScale, z: introScale,
      }, {
        x: initialScale, y: initialScale, z: initialScale, duration: 1.6, ease: 'power3.out',
      })
      intro.fromTo(spool.rotation, { y: -0.65 }, {
        y: 0, duration: 1.8, ease: 'power2.out',
      }, '-=1.2')
      intro.fromTo(needle.rotation, { z: -1.12 }, {
        z: -0.76, duration: 1.25, ease: 'power2.out',
      }, '-=1.35')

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
