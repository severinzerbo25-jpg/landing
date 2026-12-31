import { useEffect, useRef } from 'react'
import * as THREE from 'three'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'

gsap.registerPlugin(ScrollTrigger)

export default function ImmersiveStory({ chapters }) {
  const root = useRef(null)
  const canvasHost = useRef(null)
  const videoRefs = useRef([])

  useEffect(() => {
    const mount = canvasHost.current
    const section = root.current
    if (!mount || !section) return undefined

    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const scene = new THREE.Scene()
    scene.background = new THREE.Color('#1b100b')
    scene.fog = new THREE.Fog('#1b100b', 10, 24)

    const camera = new THREE.PerspectiveCamera(36, 1, 0.1, 60)
    camera.position.set(0, 0.1, 8.7)

    const renderer = new THREE.WebGLRenderer({ alpha: false, antialias: true, powerPreference: 'high-performance' })
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.35))
    renderer.outputColorSpace = THREE.SRGBColorSpace
    renderer.toneMapping = THREE.ACESFilmicToneMapping
    renderer.toneMappingExposure = 1.05
    mount.appendChild(renderer.domElement)

    scene.add(new THREE.HemisphereLight(0xffe8d0, 0x28150d, 2.1))
    const keyLight = new THREE.DirectionalLight(0xffd8b2, 3.4)
    keyLight.position.set(-3, 5, 7)
    scene.add(keyLight)
    const rimLight = new THREE.PointLight(0xc8794d, 32, 18)
    rimLight.position.set(4, 1, -2)
    scene.add(rimLight)

    // A real video texture is mapped onto a plane inside the Three.js scene.
    const videoMeshes = videoRefs.current.map((video, index) => {
      const texture = new THREE.VideoTexture(video)
      texture.colorSpace = THREE.SRGBColorSpace
      texture.minFilter = THREE.LinearFilter
      texture.magFilter = THREE.LinearFilter
      const material = new THREE.MeshBasicMaterial({ map: texture, transparent: true, opacity: index === 0 ? 1 : 0, toneMapped: false })
      const mesh = new THREE.Mesh(new THREE.PlaneGeometry(7.2, 4.05), material)
      mesh.position.set(0, 0.2, 0.35 + index * -0.015)
      scene.add(mesh)
      return { mesh, material, texture, video }
    })

    // Floating brass rails frame the moving image without pretending to be a machine.
    const frameMaterial = new THREE.MeshStandardMaterial({ color: 0xb8794d, metalness: 0.72, roughness: 0.34 })
    const frameGroup = new THREE.Group()
    const railGeometry = new THREE.BoxGeometry(7.34, 0.035, 0.055)
    const topRail = new THREE.Mesh(railGeometry, frameMaterial)
    topRail.position.set(0, 2.26, 0.42)
    const bottomRail = topRail.clone()
    bottomRail.position.y = -1.86
    frameGroup.add(topRail, bottomRail)
    scene.add(frameGroup)

    // Sculpted cloth surface, with a subtle fold animation driven by scroll.
    const clothGeometry = new THREE.PlaneGeometry(13, 8, 72, 48)
    const clothPositions = clothGeometry.attributes.position
    const clothBase = Float32Array.from(clothPositions.array)
    const clothMaterial = new THREE.MeshStandardMaterial({ color: 0x70402c, roughness: 0.96, metalness: 0.01, side: THREE.DoubleSide })
    const cloth = new THREE.Mesh(clothGeometry, clothMaterial)
    cloth.position.set(0, -0.2, -2.2)
    cloth.rotation.x = -0.12
    scene.add(cloth)

    // Thread, spool and a curved measuring tape give the scene real 3D depth.
    const gold = new THREE.MeshStandardMaterial({ color: 0xe8bd8d, metalness: 0.56, roughness: 0.3 })
    const spool = new THREE.Group()
    const spoolCore = new THREE.Mesh(new THREE.CylinderGeometry(0.34, 0.34, 0.76, 48), new THREE.MeshStandardMaterial({ color: 0x6f3926, roughness: 0.7 }))
    spoolCore.rotation.z = Math.PI / 2
    spool.add(spoolCore)
    for (const x of [-0.42, 0.42]) {
      const rim = new THREE.Mesh(new THREE.CylinderGeometry(0.47, 0.47, 0.075, 48), gold)
      rim.rotation.z = Math.PI / 2
      rim.position.x = x
      spool.add(rim)
    }
    spool.position.set(4.2, -1.3, 0.4)
    spool.rotation.set(0.35, -0.5, -0.35)
    scene.add(spool)

    const tapePoints = []
    for (let i = 0; i <= 100; i += 1) {
      const t = i / 100
      tapePoints.push(new THREE.Vector3(-4.4 + t * 2.3, -1.6 + Math.sin(t * Math.PI * 1.5) * 0.34, 0.25 + Math.sin(t * Math.PI) * 0.18))
    }
    const tape = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(tapePoints), 120, 0.045, 8, false), gold)
    scene.add(tape)

    const threadPoints = []
    for (let i = 0; i <= 180; i += 1) {
      const t = i / 180
      threadPoints.push(new THREE.Vector3(-4.2 + t * 8.2, -1.1 + Math.sin(t * Math.PI * 3.2) * 0.45, 0.58 + Math.cos(t * Math.PI * 2) * 0.18))
    }
    const thread = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(threadPoints), 220, 0.018, 7, false), gold)
    scene.add(thread)

    const resize = () => {
      const width = Math.max(1, mount.clientWidth)
      const height = Math.max(1, mount.clientHeight)
      camera.aspect = width / height
      camera.position.z = width < 700 ? 10.4 : 8.7
      camera.updateProjectionMatrix()
      renderer.setSize(width, height, false)
    }
    resize()
    const resizeObserver = new ResizeObserver(resize)
    resizeObserver.observe(mount)

    let progress = 0
    let frame = 0
    let visible = true
    let lastSeek = 0
    const seekVideos = (value) => {
      const scaled = Math.min(chapters.length - 0.0001, Math.max(0, value * chapters.length))
      const activeIndex = Math.floor(scaled)
      const local = scaled - activeIndex
      videoMeshes.forEach(({ material, video }, index) => {
        const blend = index === activeIndex ? 1 : 0
        material.opacity = blend
        if (index === activeIndex && video.readyState >= 2 && video.duration && Number.isFinite(video.duration)) {
          const target = Math.max(0, Math.min(video.duration - 0.08, local * Math.max(0, video.duration - 0.08)))
          if (!video.seeking && Math.abs(video.currentTime - target) > 0.055 && performance.now() - lastSeek > 28) {
            video.currentTime = target
            lastSeek = performance.now()
          }
        }
      })
      camera.position.x = -0.22 + value * 0.44
      camera.position.y = 0.12 + Math.sin(value * Math.PI * 2) * 0.12
      camera.position.z = (window.innerWidth < 700 ? 10.4 : 8.7) - Math.sin(value * Math.PI) * 0.55
      camera.lookAt(value * 0.18, 0, -0.2)
      spool.rotation.y = -0.5 + value * 0.75
      spool.rotation.z = -0.35 + value * 0.22
      clothPositions.array.forEach((_, i) => {
        if (i % 3 === 2) {
          const vertex = Math.floor(i / 3)
          const x = clothBase[vertex * 3]
          const y = clothBase[vertex * 3 + 1]
          clothPositions.array[i] = clothBase[i] + Math.sin(x * 0.8 + value * 7) * 0.12 + Math.cos(y * 1.1 - value * 5) * 0.1
        }
      })
      clothPositions.needsUpdate = true
      clothGeometry.computeVertexNormals()
    }

    const render = () => {
      if (!visible) return
      renderer.render(scene, camera)
      frame = requestAnimationFrame(render)
    }
    const visibilityObserver = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting
      if (visible && !frame) frame = requestAnimationFrame(render)
      if (!visible && frame) {
        cancelAnimationFrame(frame)
        frame = 0
      }
    }, { threshold: 0.01 })
    visibilityObserver.observe(section)

    const videos = videoMeshes.map(({ video }) => video)
    videos.forEach((video) => {
      video.addEventListener('loadedmetadata', () => {
        video.currentTime = 0
      }, { once: true })
      video.play().then(() => video.pause()).catch(() => {})
    })

    if (reduced) {
      videos[0]?.play().catch(() => {})
      return () => {
        visibilityObserver.disconnect()
        resizeObserver.disconnect()
        cancelAnimationFrame(frame)
        videoMeshes.forEach(({ texture, material }) => { texture.dispose(); material.dispose() })
        clothGeometry.dispose()
        clothMaterial.dispose()
        renderer.dispose()
        renderer.domElement.remove()
      }
    }

    const copies = Array.from(section.querySelectorAll('[data-story-copy]'))
    const context = gsap.context(() => {
      const timeline = gsap.timeline({
        scrollTrigger: {
          trigger: section,
          start: 'top top',
          end: () => '+=' + window.innerHeight * (chapters.length * 1.45),
          pin: true,
          scrub: 1.35,
          invalidateOnRefresh: true,
          onUpdate: (self) => {
            progress = self.progress()
            seekVideos(progress)
          },
        },
      })
      copies.forEach((copy, index) => {
        const at = index
        timeline.fromTo(copy, { autoAlpha: 0, y: 34 }, { autoAlpha: 1, y: 0, duration: 0.24, ease: 'power2.out' }, at)
        timeline.to(copy, { autoAlpha: 0, y: -24, duration: 0.2, ease: 'power2.in' }, at + 0.78)
      })
    }, section)

    return () => {
      context.revert()
      visibilityObserver.disconnect()
      resizeObserver.disconnect()
      cancelAnimationFrame(frame)
      videos.forEach((video) => video.pause())
      videoMeshes.forEach(({ texture, material, mesh }) => {
        texture.dispose()
        material.dispose()
        mesh.geometry.dispose()
      })
      clothGeometry.dispose()
      clothMaterial.dispose()
      frameGroup.traverse((item) => { if (item.geometry) item.geometry.dispose() })
      frameMaterial.dispose()
      spool.traverse((item) => { if (item.geometry) item.geometry.dispose() })
      tape.geometry.dispose()
      thread.geometry.dispose()
      renderer.dispose()
      renderer.domElement.remove()
    }
  }, [chapters])

  return (
    <section ref={root} className="immersive-story" aria-label="Récit immersif du métier de tailleur et de Baarasobè">
      <div ref={canvasHost} className="immersive-story__webgl" aria-hidden="true" />
      <div className="immersive-story__shade" />
      <div className="immersive-story__topline"><span>BAARASOBÈ</span><span>LE FIL DU MÉTIER</span></div>
      <div className="immersive-story__copies">
        {chapters.map((chapter, index) => (
          <article className="immersive-story__copy" data-story-copy key={chapter.id}>
            <p className="immersive-story__eyebrow"><span>{chapter.number}</span>{chapter.eyebrow}</p>
            <h2>{chapter.title}</h2>
            <p>{chapter.copy}</p>
            <span className="immersive-story__signature">BAARASOBÈ · L’ATELIER MIEUX ORGANISÉ</span>
          </article>
        ))}
      </div>
      <div className="immersive-story__bottomline"><span>FAITES DÉFILER POUR AVANCER</span><span>SCROLL / STORY</span></div>
      <div className="immersive-story__video-sources" aria-hidden="true">
        {chapters.map((chapter, index) => (
          <video
            key={chapter.id}
            ref={(node) => { videoRefs.current[index] = node }}
            src={chapter.src}
            muted
            playsInline
            preload="metadata"
            crossOrigin="anonymous"
          />
        ))}
      </div>
    </section>
  )
}
