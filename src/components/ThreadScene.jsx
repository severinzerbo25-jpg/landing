import { useEffect, useRef } from 'react'
import * as THREE from 'three'

export default function ThreadScene() {
  const host = useRef(null)

  useEffect(() => {
    const mount = host.current
    if (!mount) return undefined

    const scene = new THREE.Scene()
    const camera = new THREE.PerspectiveCamera(38, 1, 0.1, 80)
    camera.position.set(0, 1.1, 8.8)

    const renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true })
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5))
    renderer.setClearColor(0x000000, 0)
    renderer.outputColorSpace = THREE.SRGBColorSpace
    renderer.toneMapping = THREE.ACESFilmicToneMapping
    renderer.toneMappingExposure = 1.12
    mount.appendChild(renderer.domElement)

    scene.add(new THREE.HemisphereLight(0xffe7cc, 0x29170f, 2.2))
    const key = new THREE.DirectionalLight(0xffd6ad, 3.1)
    key.position.set(3, 5, 6)
    scene.add(key)
    const rim = new THREE.PointLight(0xc8794d, 24, 16)
    rim.position.set(-4, 1, -2)
    scene.add(rim)

    const fabricMaterial = new THREE.MeshStandardMaterial({
      color: 0x9f5738,
      roughness: 0.88,
      metalness: 0.02,
      side: THREE.DoubleSide,
    })
    const geometry = new THREE.PlaneGeometry(8.2, 4.2, 100, 64)
    const positions = geometry.attributes.position
    const base = Float32Array.from(positions.array)
    const fabric = new THREE.Mesh(geometry, fabricMaterial)
    fabric.rotation.x = -0.16
    fabric.position.y = -0.1
    scene.add(fabric)

    const threadMaterial = new THREE.MeshStandardMaterial({ color: 0xe6b987, roughness: 0.38, metalness: 0.25 })
    const threadPoints = []
    for (let i = 0; i <= 220; i += 1) {
      const x = -4 + (i / 220) * 8
      const y = 0.52 * Math.sin(x * 1.28) + 0.2 * Math.cos(x * 2.1)
      threadPoints.push(new THREE.Vector3(x, y, 0.2))
    }
    const threadCurve = new THREE.CatmullRomCurve3(threadPoints)
    const thread = new THREE.Mesh(new THREE.TubeGeometry(threadCurve, 220, 0.025, 8, false), threadMaterial)
    thread.position.y = 0.15
    scene.add(thread)

    const resize = () => {
      const width = Math.max(1, mount.clientWidth)
      const height = Math.max(1, mount.clientHeight)
      camera.aspect = width / height
      camera.position.z = width < 600 ? 10.5 : 8.8
      camera.updateProjectionMatrix()
      renderer.setSize(width, height, false)
    }
    resize()
    const observer = new ResizeObserver(resize)
    observer.observe(mount)

    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    let frame = 0
    let active = true
    const start = performance.now()
    const render = (now) => {
      if (!active) return
      const time = reduced ? 0 : (now - start) * 0.00045
      for (let i = 0; i < positions.count; i += 1) {
        const x = base[i * 3]
        const y = base[i * 3 + 1]
        positions.array[i * 3 + 2] =
          0.32 * Math.sin(x * 1.1 + time * 2.2) +
          0.18 * Math.cos(y * 1.7 - time * 1.4) +
          0.12 * Math.sin((x + y) * 1.8 + time)
      }
      positions.needsUpdate = true
      geometry.computeVertexNormals()
      fabric.rotation.z = Math.sin(time * 0.45) * 0.035
      thread.rotation.y = Math.sin(time * 0.5) * 0.08
      renderer.render(scene, camera)
      frame = requestAnimationFrame(render)
    }
    frame = requestAnimationFrame(render)

    return () => {
      active = false
      cancelAnimationFrame(frame)
      observer.disconnect()
      geometry.dispose()
      thread.geometry.dispose()
      fabricMaterial.dispose()
      threadMaterial.dispose()
      renderer.dispose()
      renderer.domElement.remove()
    }
  }, [])

  return <div ref={host} className="film-thread-scene" role="img" aria-label="Tissu ondulant et fil doré animés en trois dimensions" />
}
