import { useEffect, useRef } from 'react'
import * as THREE from 'three'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'

gsap.registerPlugin(ScrollTrigger)

// A lightweight, purpose-built 3D sewing-machine sculpture. Geometry is generated
// locally so the scene does not depend on a third-party model host.
export default function StitchScene() {
  const host = useRef(null)

  useEffect(() => {
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const mount = host.current
    if (!mount) return undefined

    const scene = new THREE.Scene()
    scene.fog = new THREE.Fog(0x21140f, 8, 18)
    const camera = new THREE.PerspectiveCamera(34, 1, 0.1, 60)
    camera.position.set(4.2, 2.7, 7.8)
    camera.lookAt(0, 0.7, 0)

    const renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true })
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5))
    renderer.setClearColor(0x000000, 0)
    renderer.outputColorSpace = THREE.SRGBColorSpace
    renderer.toneMapping = THREE.ACESFilmicToneMapping
    renderer.toneMappingExposure = 1.15
    mount.appendChild(renderer.domElement)

    scene.add(new THREE.HemisphereLight(0xffe5c7, 0x302019, 2.1))
    const key = new THREE.DirectionalLight(0xffd2a1, 3.2)
    key.position.set(3, 7, 5)
    scene.add(key)
    const rim = new THREE.PointLight(0xc8794d, 22, 12)
    rim.position.set(-4, 2.5, -2)
    scene.add(rim)

    const machine = new THREE.Group()
    scene.add(machine)

    const enamel = new THREE.MeshStandardMaterial({ color: 0x252321, metalness: 0.68, roughness: 0.27 })
    const brass = new THREE.MeshStandardMaterial({ color: 0xc58c50, metalness: 0.72, roughness: 0.25 })
    const steel = new THREE.MeshStandardMaterial({ color: 0xaaa49a, metalness: 0.85, roughness: 0.2 })
    const dark = new THREE.MeshStandardMaterial({ color: 0x171412, metalness: 0.25, roughness: 0.65 })
    const fabric = new THREE.MeshStandardMaterial({ color: 0xb56e45, roughness: 0.92 })

    const addBox = (parent, w, h, d, material, x, y, z, bevel = false) => {
      const geometry = new THREE.BoxGeometry(w, h, d)
      const mesh = new THREE.Mesh(geometry, material)
      mesh.position.set(x, y, z)
      if (bevel) {
        mesh.geometry.computeVertexNormals()
      }
      parent.add(mesh)
      return mesh
    }
    const addCylinder = (parent, radiusTop, radiusBottom, height, material, x, y, z, rotation = [0, 0, 0]) => {
      const mesh = new THREE.Mesh(new THREE.CylinderGeometry(radiusTop, radiusBottom, height, 32), material)
      mesh.position.set(x, y, z)
      mesh.rotation.set(...rotation)
      parent.add(mesh)
      return mesh
    }

    // Table and cast-iron legs
    addBox(machine, 5.2, 0.16, 2.35, dark, 0, -0.12, 0)
    addBox(machine, 0.13, 1.45, 0.13, steel, -1.85, -0.9, -0.72)
    addBox(machine, 0.13, 1.45, 0.13, steel, 1.85, -0.9, -0.72)
    addBox(machine, 3.9, 0.1, 0.12, steel, 0, -1.58, -0.72)
    addBox(machine, 0.95, 0.07, 0.55, brass, -0.2, -0.24, 0.12)

    // Iconic raised arm and upright head, extruded as one sculpted silhouette.
    const profile = new THREE.Shape()
    profile.moveTo(-1.55, 0.02)
    profile.lineTo(1.55, 0.02)
    profile.lineTo(1.55, 0.42)
    profile.lineTo(1.18, 0.42)
    profile.lineTo(1.18, 1.48)
    profile.quadraticCurveTo(1.18, 1.72, 0.92, 1.72)
    profile.lineTo(-0.68, 1.72)
    profile.quadraticCurveTo(-0.98, 1.72, -0.98, 1.42)
    profile.lineTo(-0.98, 0.72)
    profile.lineTo(-1.34, 0.72)
    profile.quadraticCurveTo(-1.55, 0.72, -1.55, 0.48)
    profile.closePath()
    const body = new THREE.Mesh(new THREE.ExtrudeGeometry(profile, { depth: 0.56, bevelEnabled: true, bevelSegments: 3, steps: 1, bevelSize: 0.055, bevelThickness: 0.055 }), enamel)
    body.position.set(0, 0.02, -0.28)
    machine.add(body)

    // Needle bar, presser foot, needle plate and stitch area
    addBox(machine, 0.09, 0.55, 0.09, steel, 0.88, 0.1, 0.03)
    addBox(machine, 0.3, 0.06, 0.2, brass, 0.88, -0.2, 0.03)
    addBox(machine, 0.04, 0.34, 0.04, steel, 0.88, -0.37, 0.03)
    addBox(machine, 0.85, 0.035, 0.6, steel, 0.35, -0.025, 0.22)
    addBox(machine, 1.05, 0.018, 0.78, fabric, 0.35, -0.005, 0.65)

    // Thread spool and guides
    addCylinder(machine, 0.13, 0.13, 0.42, brass, -0.45, 1.98, 0.02)
    addCylinder(machine, 0.16, 0.16, 0.07, steel, -0.45, 2.2, 0.02)
    addCylinder(machine, 0.16, 0.16, 0.07, steel, -0.45, 1.76, 0.02)
    addCylinder(machine, 0.025, 0.025, 0.32, brass, -0.82, 1.65, 0.05)
    addCylinder(machine, 0.035, 0.035, 0.3, steel, 0.55, 1.2, 0.04)

    // Hand wheel on the right flank
    const wheel = new THREE.Group()
    wheel.position.set(1.62, 0.72, -0.05)
    wheel.rotation.x = Math.PI / 2
    machine.add(wheel)
    const ring = new THREE.Mesh(new THREE.TorusGeometry(0.48, 0.055, 12, 48), brass)
    wheel.add(ring)
    addCylinder(wheel, 0.11, 0.11, 0.25, steel, 0, 0, 0, [Math.PI / 2, 0, 0])
    const spoke = addBox(wheel, 0.78, 0.035, 0.035, steel, 0, 0, 0)
    const spoke2 = addBox(wheel, 0.78, 0.035, 0.035, steel, 0, 0, 0)
    spoke2.rotation.z = Math.PI / 2

    machine.rotation.y = -0.22
    machine.position.y = 0.2
    machine.scale.setScalar(0.92)

    const resize = () => {
      const width = Math.max(1, mount.clientWidth)
      const height = Math.max(1, mount.clientHeight)
      camera.aspect = width / height
      camera.position.x = width < 600 ? 3.5 : 4.2
      camera.position.y = width < 600 ? 2.9 : 2.7
      camera.updateProjectionMatrix()
      renderer.setSize(width, height, false)
    }
    resize()
    const observer = new ResizeObserver(resize)
    observer.observe(mount)

    let frame = 0
    let active = true
    const render = () => {
      if (!active) return
      renderer.render(scene, camera)
      frame = requestAnimationFrame(render)
    }
    render()

    let trigger
    if (!reduced) {
      const timeline = gsap.timeline({
        scrollTrigger: {
          trigger: mount,
          start: 'top bottom',
          end: 'bottom top',
          scrub: 1.1,
        },
      })
      timeline.to(machine.rotation, { y: 0.48, x: 0.035, ease: 'none' }, 0)
      timeline.to(machine.position, { y: 0.38, ease: 'none' }, 0)
      timeline.to(machine.scale, { x: 1, y: 1, z: 1, ease: 'none' }, 0)
      trigger = timeline.scrollTrigger
    }

    return () => {
      active = false
      cancelAnimationFrame(frame)
      observer.disconnect()
      trigger?.kill()
      renderer.dispose()
      machine.traverse((object) => {
        if (object.isMesh) object.geometry.dispose()
      })
      ;[enamel, brass, steel, dark, fabric].forEach((material) => material.dispose())
      renderer.domElement.remove()
    }
  }, [])

  return <div className="stitch-scene" ref={host} aria-label="Modèle 3D stylisé d’une machine à coudre industrielle" role="img" />
}
