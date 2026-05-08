'use client'
import { useEffect } from 'react'

export default function Home() {
  useEffect(() => {
    const loadScript = (src: string) =>
      new Promise<void>((resolve) => {
        if (document.querySelector(`script[src="${src}"]`)) { resolve(); return }
        const el = document.createElement('script')
        el.src = src
        el.onload = () => resolve()
        document.head.appendChild(el)
      })

    let rafId: number

    loadScript('https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.min.js')
      .then(() => loadScript('https://cdnjs.cloudflare.com/ajax/libs/gsap/3.12.2/gsap.min.js'))
      .then(() => loadScript('https://cdnjs.cloudflare.com/ajax/libs/gsap/3.12.2/ScrollTrigger.min.js'))
      .then(() => {
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        const THREE = (window as any).THREE
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        const gsap = (window as any).gsap
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        const ScrollTrigger = (window as any).ScrollTrigger

        // ── THREE.JS HERO ──────────────────────────────────────────
        const canvas = document.getElementById('hero-canvas')
        if (!canvas) return
        const W = () => window.innerWidth, H = () => window.innerHeight

        const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true })
        renderer.setPixelRatio(Math.min(devicePixelRatio, 2))
        renderer.setSize(W(), H())

        const scene = new THREE.Scene()
        const cam = new THREE.PerspectiveCamera(60, W() / H(), 0.1, 2000)
        cam.position.z = 520

        const IVORY = 0xc8b48a, IVORY_LT = 0xe8dfc8, CHARCOAL = 0x3a4459

        const torusKnot = new THREE.Mesh(
          new THREE.TorusKnotGeometry(85, 2.8, 180, 18, 2, 3),
          new THREE.MeshBasicMaterial({ color: IVORY, wireframe: true, transparent: true, opacity: .13 })
        )
        scene.add(torusKnot)

        const ringData = [
          { r: 220, tube: 1.1, color: IVORY,    opacity: .07, rx: Math.PI / 4,  ry: 0 },
          { r: 280, tube: 0.7, color: IVORY_LT, opacity: .04, rx: Math.PI / 2,  ry: Math.PI / 5 },
          { r: 170, tube: 1.0, color: CHARCOAL, opacity: .09, rx: 0.3,          ry: Math.PI / 3 },
        ]
        const rings = ringData.map(d => {
          const m = new THREE.Mesh(
            new THREE.TorusGeometry(d.r, d.tube, 8, 90),
            new THREE.MeshBasicMaterial({ color: d.color, transparent: true, opacity: d.opacity })
          )
          m.rotation.x = d.rx; m.rotation.y = d.ry
          scene.add(m); return m
        })

        const ico = new THREE.Mesh(
          new THREE.IcosahedronGeometry(145, 1),
          new THREE.MeshBasicMaterial({ color: IVORY, wireframe: true, transparent: true, opacity: .04 })
        )
        scene.add(ico)

        const octData = [
          { s: 44, x:  320, y:  -90, z: -110, c: IVORY,    o: .09 },
          { s: 28, x: -300, y:  130, z:  -60, c: IVORY_LT, o: .08 },
          { s: 20, x:  220, y:  210, z:   60, c: CHARCOAL, o: .11 },
          { s: 34, x: -220, y: -200, z:  -90, c: IVORY,    o: .07 },
          { s: 16, x:  380, y:   90, z:   30, c: IVORY_LT, o: .1  },
          { s: 22, x: -130, y: -280, z:  -40, c: CHARCOAL, o: .08 },
        ]
        const octas = octData.map(d => {
          const m = new THREE.Mesh(
            new THREE.OctahedronGeometry(d.s, 0),
            new THREE.MeshBasicMaterial({ color: d.c, wireframe: true, transparent: true, opacity: d.o })
          )
          m.position.set(d.x, d.y, d.z)
          scene.add(m); return m
        })

        const strand = (offset: number, color: number) => {
          const hPts = []
          for (let i = 0; i < 100; i++) {
            const t = i / 100 * Math.PI * 8
            hPts.push(new THREE.Vector3(Math.cos(t + offset) * 55 + 380, i * 7 - 350, Math.sin(t + offset) * 55 - 80))
          }
          const g = new THREE.BufferGeometry().setFromPoints(hPts)
          scene.add(new THREE.Line(g, new THREE.LineBasicMaterial({ color, transparent: true, opacity: .14 })))
        }
        strand(0, IVORY); strand(Math.PI, CHARCOAL)
        for (let i = 0; i < 20; i++) {
          const t = (i / 20) * Math.PI * 8, frac = i / 20
          const y = frac * 700 - 350
          const p1 = new THREE.Vector3(Math.cos(t) * 55 + 380, y, Math.sin(t) * 55 - 80)
          const p2 = new THREE.Vector3(Math.cos(t + Math.PI) * 55 + 380, y, Math.sin(t + Math.PI) * 55 - 80)
          const g = new THREE.BufferGeometry().setFromPoints([p1, p2])
          scene.add(new THREE.Line(g, new THREE.LineBasicMaterial({ color: IVORY, transparent: true, opacity: .06 })))
        }

        const N = 160
        const pts: { x: number; y: number; z: number; vx: number; vy: number; vz: number }[] = []
        const arr = new Float32Array(N * 3)
        for (let i = 0; i < N; i++) {
          const p = {
            x: (Math.random() - .5) * 1500, y: (Math.random() - .5) * 1000, z: (Math.random() - .5) * 600,
            vx: (Math.random() - .5) * .18,  vy: (Math.random() - .5) * .14,  vz: (Math.random() - .5) * .08,
          }
          pts.push(p)
          arr[i * 3] = p.x; arr[i * 3 + 1] = p.y; arr[i * 3 + 2] = p.z
        }
        const pGeo = new THREE.BufferGeometry()
        const pAttr = new THREE.BufferAttribute(arr, 3)
        pGeo.setAttribute('position', pAttr)
        scene.add(new THREE.Points(pGeo,
          new THREE.PointsMaterial({ color: IVORY, size: 1.6, transparent: true, opacity: .5, sizeAttenuation: true })))

        const lMat = new THREE.LineBasicMaterial({ color: IVORY, transparent: true, opacity: .048 })
        let lMesh: typeof THREE.LineSegments | null = null, f = 0
        function buildLines() {
          if (lMesh) scene.remove(lMesh)
          const lp: number[] = [], T = 145
          for (let i = 0; i < N; i++) for (let j = i + 1; j < N; j++) {
            const dx = pts[i].x - pts[j].x, dy = pts[i].y - pts[j].y, dz = pts[i].z - pts[j].z
            if (dx * dx + dy * dy + dz * dz < T * T)
              lp.push(pts[i].x, pts[i].y, pts[i].z, pts[j].x, pts[j].y, pts[j].z)
          }
          const lg = new THREE.BufferGeometry()
          lg.setAttribute('position', new THREE.Float32BufferAttribute(lp, 3))
          lMesh = new THREE.LineSegments(lg, lMat)
          scene.add(lMesh)
        }

        const grid = new THREE.GridHelper(1400, 28, CHARCOAL, CHARCOAL)
        grid.position.y = -340
        grid.material.transparent = true; grid.material.opacity = .045
        scene.add(grid)

        let mx = 0, my = 0, tmx = 0, tmy = 0
        const onMouseMove = (e: MouseEvent) => {
          tmx = (e.clientX / W() - .5) * 2
          tmy = (e.clientY / H() - .5) * 2
        }
        window.addEventListener('mousemove', onMouseMove)

        function tick() {
          rafId = requestAnimationFrame(tick); f++
          mx += (tmx - mx) * .035; my += (tmy - my) * .035
          for (let i = 0; i < N; i++) {
            pts[i].x += pts[i].vx; pts[i].y += pts[i].vy; pts[i].z += pts[i].vz
            if (Math.abs(pts[i].x) > 750) pts[i].vx *= -1
            if (Math.abs(pts[i].y) > 500) pts[i].vy *= -1
            if (Math.abs(pts[i].z) > 300) pts[i].vz *= -1
            arr[i * 3] = pts[i].x; arr[i * 3 + 1] = pts[i].y; arr[i * 3 + 2] = pts[i].z
          }
          pAttr.needsUpdate = true
          if (f % 3 === 0) buildLines()
          torusKnot.rotation.x += .0028; torusKnot.rotation.y += .0045
          ico.rotation.x += .0003; ico.rotation.y += .0006
          rings[0].rotation.z += .0005
          rings[1].rotation.x += .0003; rings[1].rotation.z -= .0004
          rings[2].rotation.y += .0006; rings[2].rotation.x -= .0002
          const t = f * .007
          octas.forEach((o: typeof THREE.Mesh, i: number) => {
            o.rotation.x += .0025 + i * .0008; o.rotation.y += .002 + i * .001
            o.position.y += Math.sin(t + i * 1.4) * .18
          })
          grid.position.y = -340 + Math.sin(t * .3) * 8
          cam.position.x += (mx * 32 - cam.position.x) * .025
          cam.position.y += (-my * 20 - cam.position.y) * .025
          cam.lookAt(scene.position)
          renderer.render(scene, cam)
        }
        tick()

        const onResize = () => {
          cam.aspect = W() / H(); cam.updateProjectionMatrix(); renderer.setSize(W(), H())
        }
        window.addEventListener('resize', onResize)

        // ── GSAP ──────────────────────────────────────────────────
        gsap.registerPlugin(ScrollTrigger)

        gsap.from('#hero-pill',  { opacity: 0, y: 20, duration: .7, ease: 'back.out(1.4)', delay: .2 })
        gsap.from('#h-line1',    { opacity: 0, y: 60, duration: .9, ease: 'power4.out',    delay: .4 })
        gsap.from('#h-line2',    { opacity: 0, y: 60, duration: .9, ease: 'power4.out',    delay: .55 })
        gsap.from('#hero-sub',   { opacity: 0, y: 30, duration: .8, ease: 'power3.out',    delay: .75 })
        gsap.from('#hero-price', { opacity: 0, y: 24, duration: .7, ease: 'power3.out',    delay: .9 })
        gsap.from('#hero-btns',  { opacity: 0, y: 24, duration: .7, ease: 'power3.out',    delay: 1.05 })

        gsap.from('.stat-item', {
          opacity: 0, y: 30, duration: .6, ease: 'power3.out', stagger: .12,
          scrollTrigger: { trigger: '#stats', start: 'top 85%' },
        })

        gsap.utils.toArray('.gsap-reveal').forEach((el: Element) => {
          gsap.to(el, {
            opacity: 1, y: 0, duration: .9, ease: 'power3.out',
            scrollTrigger: { trigger: el, start: 'top 88%' },
          })
        })

        gsap.from('.svc-item', {
          opacity: 0, y: 40, duration: .7, ease: 'power3.out', stagger: .15,
          scrollTrigger: { trigger: '.svc-grid', start: 'top 80%' },
        })
        gsap.from('.case-card', {
          opacity: 0, y: 50, scale: .97, duration: .8, ease: 'back.out(1.2)', stagger: .18,
          scrollTrigger: { trigger: '.work-grid', start: 'top 80%' },
        })
        gsap.from('.p-card', {
          opacity: 0, y: 40, scale: .98, duration: .8, ease: 'back.out(1.2)', stagger: .2,
          scrollTrigger: { trigger: '.pricing-wrap', start: 'top 80%' },
        })
        gsap.from('.faq-item', {
          opacity: 0, x: -20, duration: .6, ease: 'power3.out', stagger: .08,
          scrollTrigger: { trigger: '.faq-list', start: 'top 82%' },
        })
        gsap.to('.hero-glow-1', {
          yPercent: -30, ease: 'none',
          scrollTrigger: { trigger: '#hero', start: 'top top', end: 'bottom top', scrub: true },
        })
        gsap.to('.hero-glow-2', {
          yPercent: -20, ease: 'none',
          scrollTrigger: { trigger: '#hero', start: 'top top', end: 'bottom top', scrub: true },
        })

        // ── NAV SCROLL ────────────────────────────────────────────
        const onScroll = () => {
          const nav = document.getElementById('nav')
          if (nav) nav.style.background = scrollY > 60 ? 'rgba(11,21,38,.97)' : 'rgba(11,21,38,.8)'
        }
        window.addEventListener('scroll', onScroll)

        // ── 3D CARD TILT ──────────────────────────────────────────
        document.querySelectorAll<HTMLElement>('.svc-item, .case-card, .p-card').forEach(card => {
          card.style.willChange = 'transform'
          card.addEventListener('mousemove', (e: MouseEvent) => {
            const r = card.getBoundingClientRect()
            const x = (e.clientX - r.left) / r.width  - .5
            const y = (e.clientY - r.top)  / r.height - .5
            card.style.transform = `perspective(900px) rotateY(${x * 10}deg) rotateX(${-y * 8}deg) translateZ(8px) scale(1.02)`
            card.style.transition = 'transform .1s ease'
          })
          card.addEventListener('mouseleave', () => {
            card.style.transform = 'perspective(900px) rotateY(0deg) rotateX(0deg) translateZ(0) scale(1)'
            card.style.transition = 'transform .5s cubic-bezier(.23,1,.32,1)'
          })
        })

        return () => {
          cancelAnimationFrame(rafId)
          window.removeEventListener('mousemove', onMouseMove)
          window.removeEventListener('resize', onResize)
          window.removeEventListener('scroll', onScroll)
          renderer.dispose()
        }
      })

    return () => { cancelAnimationFrame(rafId) }
  }, [])

  function toggleFaq(e: React.MouseEvent<HTMLDivElement>) {
    const item = (e.currentTarget as HTMLElement).parentElement!
    const wasOpen = item.classList.contains('open')
    document.querySelectorAll('.faq-item').forEach(i => i.classList.remove('open'))
    if (!wasOpen) item.classList.add('open')
  }

  return (
    <>
      {/* NAV */}
      <nav id="nav">
        <div className="logo">MY WEB STUDIO</div>
        <ul className="nav-links">
          <li><a href="#work">Work</a></li>
          <li><a href="#pricing">Pricing</a></li>
          <li><a href="#faq">FAQ</a></li>
        </ul>
        <a href="https://calendly.com" target="_blank" rel="noopener noreferrer" className="nav-cta">Book a Call</a>
      </nav>

      {/* HERO */}
      <section id="hero">
        <canvas id="hero-canvas"></canvas>
        <div className="hero-noise"></div>
        <div className="hero-glow-1"></div>
        <div className="hero-glow-2"></div>
        <div className="hero-inner">
          <div className="hero-pill" id="hero-pill">
            <span className="pill-dot"></span>
            Professional Web Designer · Available Now
          </div>
          <h1 className="hero-title">
            <span className="line-1" id="h-line1">PREMIUM WEB DESIGN</span>
            <span className="line-2" id="h-line2">BUILT TO WIN CLIENTS</span>
          </h1>
          <p className="hero-sub" id="hero-sub">
            A professional web designer crafting high-performance, visually striking websites for ambitious businesses — delivered in under 14 days.
          </p>
          <div className="hero-price-badge" id="hero-price">
            <div>
              <div className="price-num">1,500 AED</div>
              <div className="price-meta" style={{ marginTop: '2px' }}>One-time · Full ownership</div>
            </div>
            <div className="price-divider"></div>
            <div>
              <div className="price-num" style={{ fontSize: '18px' }}>250 AED</div>
              <div className="price-meta">Monthly maintenance</div>
            </div>
          </div>
          <div className="btn-row" id="hero-btns">
            <a href="https://calendly.com" target="_blank" rel="noopener noreferrer" className="btn-main">📅 Book a Free 15-Min Call</a>
            <a href="#work" className="btn-line">View Our Work →</a>
          </div>
        </div>
      </section>

      {/* STATS */}
      <div id="stats">
        <div className="stats-inner">
          <div className="stat-item"><div className="stat-val">48h</div><div className="stat-lbl">First Draft</div></div>
          <div className="stat-item"><div className="stat-val">14d</div><div className="stat-lbl">Full Delivery</div></div>
          <div className="stat-item"><div className="stat-val">100%</div><div className="stat-lbl">Satisfaction</div></div>
          <div className="stat-item"><div className="stat-val">∞</div><div className="stat-lbl">Revisions</div></div>
        </div>
      </div>

      {/* SERVICES */}
      <section id="services">
        <div className="container">
          <div className="sec-head gsap-reveal">
            <div className="tag">What We Build</div>
            <h2 className="sec-title">Every project engineered<br />to convert and impress</h2>
            <p className="sec-sub">No templates. No shortcuts. Every line of code and every pixel serves one goal — turning visitors into paying clients.</p>
          </div>
          <div className="svc-grid">
            <div className="svc-item gsap-reveal">
              <div className="svc-num">01</div>
              <h3>Landing Pages</h3>
              <p>Conversion-focused single pages with scroll-triggered animations, social proof sections, and CTAs that drive action. Optimized for paid traffic and organic search.</p>
              <div className="svc-arrow">Explore →</div>
            </div>
            <div className="svc-item gsap-reveal">
              <div className="svc-num">02</div>
              <h3>Business Websites</h3>
              <p>Full multi-page sites for restaurants, gyms, clinics, agencies, and service businesses. Designed to build instant trust and move visitors toward your most important action.</p>
              <div className="svc-arrow">Explore →</div>
            </div>
            <div className="svc-item gsap-reveal">
              <div className="svc-num">03</div>
              <h3>Portfolio &amp; Brand Sites</h3>
              <p>High-impact personal and portfolio sites for creatives, consultants, and professionals. Make your first impression so strong it becomes your last pitch.</p>
              <div className="svc-arrow">Explore →</div>
            </div>
          </div>
        </div>
      </section>

      {/* WORK */}
      <section id="work">
        <div className="container">
          <div className="sec-head gsap-reveal">
            <div className="tag">Sample Builds</div>
            <h2 className="sec-title">Real craft.<br />Honest labels.</h2>
            <p className="sec-sub">Demo sites that show exactly what we deliver per industry. Always labeled clearly — we never claim fake clients.</p>
          </div>
          <div className="work-grid">

            <div className="case-card gsap-reveal">
              <div className="c-visual cv1">
                <div className="browser-chrome">
                  <div className="browser-bar">
                    <div className="b-dot"></div><div className="b-dot"></div><div className="b-dot"></div>
                  </div>
                  <div className="browser-body">
                    <div className="b-banner"><div style={{ width: '50%', height: '6px', background: 'rgba(255,255,255,.5)', borderRadius: '3px' }}></div></div>
                    <div className="b-line" style={{ width: '75%' }}></div>
                    <div className="b-line" style={{ width: '50%' }}></div>
                    <div className="b-cols"><div className="b-col"></div><div className="b-col"></div><div className="b-col"></div></div>
                  </div>
                </div>
                <span className="sbadge">Sample Build</span>
              </div>
              <div className="c-body">
                <div className="c-industry">Restaurant · Food &amp; Beverage</div>
                <h3>Ember Kitchen Co.</h3>
                <p>Premium restaurant site with reservations, animated menu, and a moody identity that sells the experience before a customer walks in.</p>
                <div className="tags">
                  <span className="tag-chip">UI Design</span>
                  <span className="tag-chip">Reservations</span>
                  <span className="tag-chip">Mobile-First</span>
                </div>
              </div>
            </div>

            <div className="case-card gsap-reveal">
              <div className="c-visual cv2">
                <div className="browser-chrome">
                  <div className="browser-bar">
                    <div className="b-dot"></div><div className="b-dot"></div><div className="b-dot"></div>
                  </div>
                  <div className="browser-body">
                    <div className="b-banner"><div style={{ width: '60%', height: '6px', background: 'rgba(255,255,255,.5)', borderRadius: '3px' }}></div></div>
                    <div className="b-line" style={{ width: '68%' }}></div>
                    <div className="b-line" style={{ width: '44%' }}></div>
                    <div className="b-cols"><div className="b-col"></div><div className="b-col"></div><div className="b-col"></div></div>
                  </div>
                </div>
                <span className="sbadge">Sample Build</span>
              </div>
              <div className="c-body">
                <div className="c-industry">Fitness · Health &amp; Wellness</div>
                <h3>IronPeak Fitness</h3>
                <p>High-energy gym site with class schedules, trainer profiles, and a membership flow that makes signing up feel inevitable.</p>
                <div className="tags">
                  <span className="tag-chip">Lead Gen</span>
                  <span className="tag-chip">Scheduling</span>
                  <span className="tag-chip">Conversion</span>
                </div>
              </div>
            </div>

            <div className="case-card gsap-reveal">
              <div className="c-visual cv3">
                <div className="browser-chrome">
                  <div className="browser-bar">
                    <div className="b-dot"></div><div className="b-dot"></div><div className="b-dot"></div>
                  </div>
                  <div className="browser-body">
                    <div className="b-banner"><div style={{ width: '55%', height: '6px', background: 'rgba(255,255,255,.5)', borderRadius: '3px' }}></div></div>
                    <div className="b-line" style={{ width: '72%' }}></div>
                    <div className="b-line" style={{ width: '46%' }}></div>
                    <div className="b-cols"><div className="b-col"></div><div className="b-col"></div><div className="b-col"></div></div>
                  </div>
                </div>
                <span className="sbadge">Sample Build</span>
              </div>
              <div className="c-body">
                <div className="c-industry">Real Estate · Property</div>
                <h3>Skyline Realty Group</h3>
                <p>Luxury real estate site with listings, interactive gallery, and an inquiry system that positions the agent as the premium choice.</p>
                <div className="tags">
                  <span className="tag-chip">Listings</span>
                  <span className="tag-chip">Luxury Feel</span>
                  <span className="tag-chip">Lead Capture</span>
                </div>
              </div>
            </div>

          </div>
        </div>
      </section>

      {/* PRICING */}
      <section id="pricing">
        <div className="container">
          <div className="sec-head gsap-reveal" style={{ textAlign: 'center', marginLeft: 'auto', marginRight: 'auto' }}>
            <div className="tag" style={{ justifyContent: 'center' }}>Pricing</div>
            <h2 className="sec-title">Transparent. Simple. Fair.</h2>
            <p className="sec-sub" style={{ margin: '0 auto' }}>One-time build. Optional maintenance. No hidden fees, no lock-in — ever.</p>
          </div>
          <div className="pricing-wrap">

            <div className="p-card featured gsap-reveal">
              <div className="feat-tag">Website Build</div>
              <div className="p-label" style={{ marginTop: '14px' }}>One-Time Payment</div>
              <div className="p-amount">1,500</div>
              <div className="p-unit">AED</div>
              <p className="p-desc">A complete custom-designed business website built to convert visitors into paying clients — delivered in 14 days.</p>
              <div className="p-sep"></div>
              <ul className="p-list">
                <li>Up to 8 pages, fully custom designed</li>
                <li>Mobile-responsive &amp; lightning fast</li>
                <li>Scroll animations &amp; micro-interactions</li>
                <li>SEO setup + Google Analytics</li>
                <li>Contact form + Google Maps</li>
                <li>Delivered in 14 days</li>
                <li>Unlimited revisions until you&apos;re happy</li>
                <li>100% ownership — all files yours</li>
              </ul>
              <a href="https://calendly.com" target="_blank" rel="noopener noreferrer" className="p-action p-action-solid">Book a Free Call →</a>
            </div>

            <div className="p-card gsap-reveal">
              <div className="p-label">Monthly Maintenance</div>
              <div className="p-amount">250</div>
              <div className="p-unit">AED / Month</div>
              <p className="p-desc">Keep your site fast, secure, and up-to-date. Optional add-on after your build. Cancel anytime, no contracts.</p>
              <div className="p-sep"></div>
              <ul className="p-list">
                <li>Monthly content updates</li>
                <li>Security patches &amp; plugin updates</li>
                <li>Uptime monitoring &amp; performance</li>
                <li>Backup &amp; recovery</li>
                <li>Priority WhatsApp support</li>
                <li>Monthly performance report</li>
                <li>Cancel anytime</li>
              </ul>
              <a href="https://calendly.com" target="_blank" rel="noopener noreferrer" className="p-action p-action-ghost">Get Started</a>
            </div>

          </div>
        </div>
      </section>

      {/* FAQ */}
      <section id="faq">
        <div className="container">
          <div className="sec-head gsap-reveal">
            <div className="tag">FAQ</div>
            <h2 className="sec-title">Every question,<br />answered upfront</h2>
          </div>
          <div className="faq-list gsap-reveal">

            <div className="faq-item">
              <div className="faq-q" onClick={toggleFaq}>
                How long does it take to build my website?
                <div className="faq-ico">+</div>
              </div>
              <div className="faq-ans"><p>14 days from the moment you provide your content. We send a simple checklist on day one — no guessing, no chasing. Just check the boxes and we handle everything else.</p></div>
            </div>

            <div className="faq-item">
              <div className="faq-q" onClick={toggleFaq}>
                What do I need to provide to get started?
                <div className="faq-ico">+</div>
              </div>
              <div className="faq-ans"><p>Your logo, brand colors, photos, and the text for each page. Don&apos;t have those? No problem — we can help with copy, stock photos, and basic brand setup. We&apos;ve launched sites for clients who gave us nothing but a business name.</p></div>
            </div>

            <div className="faq-item">
              <div className="faq-q" onClick={toggleFaq}>
                Do I own the website after you build it?
                <div className="faq-ico">+</div>
              </div>
              <div className="faq-ans"><p>100%. Every file, every asset, every line of code is yours. We set it up on your own hosting account so you&apos;re never dependent on us. No ongoing platform fees, no lock-in.</p></div>
            </div>

            <div className="faq-item">
              <div className="faq-q" onClick={toggleFaq}>
                What&apos;s included in the 250 AED/month maintenance?
                <div className="faq-ico">+</div>
              </div>
              <div className="faq-ans"><p>Content updates, security patches, uptime monitoring, backups, priority WhatsApp support, and a monthly performance report. Completely optional — add it after your build and cancel anytime, no questions asked.</p></div>
            </div>

            <div className="faq-item">
              <div className="faq-q" onClick={toggleFaq}>
                Why is your pricing public?
                <div className="faq-ico">+</div>
              </div>
              <div className="faq-ans"><p>Because you deserve to know what you&apos;re paying before you pick up the phone. Public pricing filters out bad-fit projects and saves everyone&apos;s time — including yours.</p></div>
            </div>

          </div>
        </div>
      </section>

      {/* CTA */}
      <section id="cta">
        <div className="cta-orb-1"></div>
        <div className="cta-orb-2"></div>
        <div className="gsap-reveal" style={{ position: 'relative', zIndex: 1 }}>
          <div className="tag" style={{ justifyContent: 'center' }}>Let&apos;s Build</div>
          <h2 className="cta-title">
            Your next client is<br />
            <span style={{ background: 'linear-gradient(90deg,var(--sky),var(--violet))', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>searching right now.</span>
          </h2>
          <p className="cta-sub">Book a free 15-minute call. No pitch, no pressure — just an honest conversation about what you need.</p>
          <a href="https://calendly.com" target="_blank" rel="noopener noreferrer" className="btn-main" style={{ fontSize: '15px', padding: '18px 48px' }}>📅 Book Your Free Call</a>
        </div>
      </section>

      {/* FOOTER */}
      <footer>
        <div className="f-logo">MY WEB STUDIO</div>
        <div className="f-copy">© 2025 My Web Studio — Professional Web Designer</div>
        <div className="f-links">
          <a href="#work">Work</a>
          <a href="#pricing">Pricing</a>
          <a href="#faq">FAQ</a>
          <a href="https://calendly.com" target="_blank" rel="noopener noreferrer">Book a Call</a>
        </div>
      </footer>
    </>
  )
}
