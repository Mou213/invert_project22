import { ExternalLink, Shield, Users, Zap, BookOpen, ChevronRight, Activity } from "lucide-react"
import { useEffect, useMemo, useRef, useState } from "react"
import Header from "../components/header"
import Footer from "../components/footer"
import heroImage from "../assets/background.png"
import logoImage from "../assets/logo.png"

function useOnScreen(options: IntersectionObserverInit) {
  const ref = useRef<HTMLDivElement>(null)
  const [visible, setVisible] = useState(false)

  useEffect(() => {
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) {
        setVisible(true)
        observer.disconnect()
      }
    }, options)

    if (ref.current) observer.observe(ref.current)
    return () => observer.disconnect()
  }, [options])

  return [ref, visible] as const
}

export default function HomePage() {
  const API_BASE = useMemo(() => {
    const raw = import.meta.env.VITE_API_BASE_URL
    return raw.replace(/\/$/, "")
  }, [])

  const [statsRef, statsVisible] = useOnScreen({ threshold: 0.2 })
  const [featureRef, featureVisible] = useOnScreen({ threshold: 0.2 })
  const [ctaRef, ctaVisible] = useOnScreen({ threshold: 0.3 })

  const [serverStatus, setServerStatus] = useState<{ status: string; playersOnline: number; maxClients?: number } | null>(null)

  useEffect(() => {
    fetch(`${API_BASE}/api/server/status`)
      .then(res => res.json())
      .then(data => setServerStatus(data))
      .catch(() => setServerStatus({ status: 'offline', playersOnline: 0, maxClients: 128 }))
  }, [API_BASE])

  const [mousePos, setMousePos] = useState({ x: 0, y: 0 })

  const handleHeroMove = (e: React.MouseEvent) => {
    const { clientX, clientY } = e
    const { innerWidth, innerHeight } = window
    const x = (clientX / innerWidth - 0.5) * 2
    const y = (clientY / innerHeight - 0.5) * 2
    setMousePos({ x, y })
  }

  const handleCardMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const target = e.currentTarget
    const rect = target.getBoundingClientRect()
    const x = e.clientX - rect.left
    const y = e.clientY - rect.top
    target.style.setProperty("--x", `${x}px`)
    target.style.setProperty("--y", `${y}px`)
  }

  useEffect(() => { void API_BASE }, [API_BASE])

  return (
    <>
      <style>{styles}</style>

      <div className="page">
        <section className="heroWrap" onMouseMove={handleHeroMove}>
          <div 
            className="heroBg" 
            style={{ 
              backgroundImage: `url(${heroImage})`,
              transform: `scale(1.1) translate(${mousePos.x * -20}px, ${mousePos.y * -20}px)` 
            }} 
          />
          <div className="heroOverlay" />
          <div 
            className="heroParticles"
            style={{
              transform: `translate(${mousePos.x * 40}px, ${mousePos.y * 40}px)`
            }}
          >
            <div className="particle p1" />
            <div className="particle p2" />
            <div className="particle p3" />
            <div className="particle p4" />
            <div className="particle p5" />
            <div className="particle p6" />
          </div>
          
          <Header />

          <main className="hero">
            <div className="heroContent">
              <div className="heroBadge">
                <span className="dot" />
                Nu åben for ansøgninger
              </div>
              <h1 className="heroTitle">
                Velkommen til <br />
                <span className="glitch" data-text="Invert Roleplay">Invert Roleplay</span>
              </h1>

              <p className="heroSub">
                Oplev Danmarks mest seriøse og innovative roleplay community. 
                Vi skaber rammerne for dybdegående historier, unikt fællesskab og 
                en server i konstant udvikling.
              </p>

              <div className="heroActions">
                <a className="btn primary" href="https://discord.gg/kpeBh8Xbpf" target="_blank" rel="noreferrer">
                  Join Discord
                  <ExternalLink width={18} />
                </a>

                <a className="btn ghost" href="/ansogninger">
                  Ansøg nu
                  <ChevronRight width={18} />
                </a>
              </div>
            </div>
          </main>

          <div className="heroScroll">
            <div className="mouse">
              <div className="wheel" />
            </div>
          </div>
        </section>

        <section className={`statsSection ${statsVisible ? "animate" : ""}`} ref={statsRef}>
          <div className="container">
            <div className="statsGrid">
              <div className="statCard wide" onMouseMove={handleCardMove} style={{ "--delay": "0ms" } as any}>
                <div className="statusContent">
                  <div className="serverLogo">
                    <img 
                      src={logoImage} 
                      alt="Invert Logo" 
                      className="logoImg"
                    />
                  </div>
                  <div className="statusInfo">
                    <div className="statusHeader">
                      <span className={`statusDot ${serverStatus?.status === 'online' ? 'online' : 'offline'}`} />
                      <span className="statusLabel">SERVER STATUS</span>
                    </div>
                    <div className="playerCount">
                      <span className="current">{serverStatus?.playersOnline || 0}</span>
                      <span className="separator">/</span>
                      <span className="max">{serverStatus?.maxClients || 128}</span>
                    </div>
                    <div className="statusText">Spillere online</div>
                  </div>
                </div>
                <div className="statusFooter">
                  {serverStatus?.status === 'online' ? 'Ingen kø lige nu' : 'Serveren er offline'}
                </div>
              </div>

              <div className="statCard" onMouseMove={handleCardMove} style={{ "--delay": "150ms" } as any}>
                <div className="statIcon purple"><Users size={24} /></div>
                <div className="statValue">2026</div>
                <div className="statLabel">Etableret</div>
              </div>
              <div className="statCard" onMouseMove={handleCardMove} style={{ "--delay": "300ms" } as any}>
                <div className="statIcon blue"><Zap size={24} /></div>
                <div className="statValue">100+</div>
                <div className="statLabel">Unikke Køretøjer</div>
              </div>
            </div>
          </div>
        </section>

        <section className={`featureSection ${featureVisible ? "animate" : ""}`} ref={featureRef}>
          <div className="container">
            <div className="featureSplit">
              <div className="featureText">
                <h2 className="sectionTitle">Hvorfor vælge <span className="highlight">Invert?</span></h2>
                <p className="sectionDesc">
                  Vi tror på kvalitet frem for kvantitet. Vores server er bygget op omkring 
                  et stærkt økonomisk system, realistiske scripts og et staff-team der rent faktisk lytter.
                </p>
                
                <div className="featureList">
                  <div className="featureItem" style={{ "--delay": "0ms" } as any}>
                    <Shield className="fIcon" size={20} />
                    <div>
                      <h3>Seriøst Roleplay</h3>
                      <p>Vi håndhæver en høj standard for RP for at sikre den bedste oplevelse for alle.</p>
                    </div>
                  </div>
                  <div className="featureItem" style={{ "--delay": "150ms" } as any}>
                    <Zap className="fIcon" size={20} />
                    <div>
                      <h3>Høj Ydeevne</h3>
                      <p>Serveren er optimeret til at køre smooth selv med mange spillere online.</p>
                    </div>
                  </div>
                  <div className="featureItem" style={{ "--delay": "300ms" } as any}>
                    <Users className="fIcon" size={20} />
                    <div>
                      <h3>Stærkt Community</h3>
                      <p>Et modent og imødekommende fællesskab hvor alle er velkomne.</p>
                    </div>
                  </div>
                </div>
              </div>
              <div className="featureVisual">
                <div className="visualCard">
                  <div className="vcHeader">
                    <div className="dots">
                      <span className="d red"/>
                      <span className="d yellow"/>
                      <span className="d green"/>
                    </div>
                    <div className="vcTitle">server.cfg</div>
                  </div>
                  <div className="vcBody">
                    <div className="codeLine typing" style={{ "--idx": 0 } as any}><span className="c-p">set</span> sv_hostname <span className="c-s">"Invert Roleplay"</span></div>
                    <div className="codeLine typing" style={{ "--idx": 1 } as any}><span className="c-p">set</span> sv_maxclients <span className="c-n">64</span></div>
                    <div className="codeLine typing" style={{ "--idx": 2 } as any}><span className="c-p">set</span> onesync <span className="c-s">"on"</span></div>
                    <div className="codeLine typing" style={{ "--idx": 3 } as any}><span className="c-c"># High performance configuration</span></div>
                    <div className="codeLine typing" style={{ "--idx": 4 } as any}><span className="c-k">ensure</span> esx-legacy</div>
                    <div className="codeLine typing" style={{ "--idx": 5 } as any}><span className="c-k">ensure</span> invert-scripts</div>
                    <div className="codeLine typing" style={{ "--idx": 6 } as any}><span className="c-k">ensure</span> custom-cars</div>
                    <div className="codeLine typing" style={{ "--idx": 7 } as any}><span className="c-k">start</span> <span className="c-f">awesomeness</span></div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        <section className={`mapSection ${featureVisible ? "animate" : ""}`}>
          <div className="container">
            <div className="mapHeader">
              <h2 className="sectionTitle center">Udforsk <span className="highlight">Los Santos</span></h2>
              <p className="sectionDesc center">
                Dominate tilbyder en detaljeret og levende verden med realistiske lokationer og autentiske roleplay oplevelser.
              </p>
            </div>

            <div className="mapContainer">
              <div className="mapWrapper">
                <div className="satelliteMap">
                  <img 
                    src="/ta5-map-mapa-de-los-santos-de-gta-5-11562891348hmwhjiccju_preview_rev_1.png" 
                    alt="Los Santos Map" 
                    className="mapLineArt"
                  />
                </div>
                
                {/* Location Markers */}
                <div className="mapMarker" style={{ top: '12%', left: '50%' }} data-location="paleto">
                  <div className="marker-dot green" />
                  <div className="marker-tooltip">
                    <div className="tooltip-title">Paleto Bay Sheriff</div>
                    <div className="tooltip-desc">Politistation i Paleto Bay</div>
                  </div>
                </div>

                <div className="mapMarker" style={{ top: '20%', left: '68%' }} data-location="sandy">
                  <div className="marker-dot green" />
                  <div className="marker-tooltip">
                    <div className="tooltip-title">Sandy Shores Politi Station</div>
                    <div className="tooltip-desc">Politistation i Sandy Shores området</div>
                  </div>
                </div>

                <div className="mapMarker" style={{ top: '58%', left: '48%' }} data-location="mission">
                  <div className="marker-dot green" />
                  <div className="marker-tooltip">
                    <div className="tooltip-title">Mission Row Politi Station</div>
                    <div className="tooltip-desc">Hovedpolitistation i Los Santos</div>
                  </div>
                </div>

                <div className="mapMarker" style={{ top: '54%', left: '52%' }} data-location="hospital">
                  <div className="marker-dot red" />
                  <div className="marker-tooltip">
                    <div className="tooltip-title">Pillbox Hill Medical Center</div>
                    <div className="tooltip-desc">Primært hospital og ambulance station</div>
                  </div>
                </div>

                <div className="mapMarker" style={{ top: '46%', left: '40%' }} data-location="vinewood">
                  <div className="marker-dot blue" />
                  <div className="marker-tooltip">
                    <div className="tooltip-title">Vinewood Hills</div>
                    <div className="tooltip-desc">Eksklusivt boligområde</div>
                  </div>
                </div>

                <div className="mapMarker" style={{ top: '78%', left: '56%' }} data-location="airport">
                  <div className="marker-dot yellow" />
                  <div className="marker-tooltip">
                    <div className="tooltip-title">Los Santos International Airport</div>
                    <div className="tooltip-desc">International lufthavn</div>
                  </div>
                </div>

                <div className="mapMarker" style={{ top: '68%', left: '66%' }} data-location="docks">
                  <div className="marker-dot purple" />
                  <div className="marker-tooltip">
                    <div className="tooltip-title">Los Santos Docks</div>
                    <div className="tooltip-desc">Havneområde og industri</div>
                  </div>
                </div>

                <div className="mapMarker" style={{ top: '54%', left: '32%' }} data-location="beach">
                  <div className="marker-dot blue" />
                  <div className="marker-tooltip">
                    <div className="tooltip-title">Vespucci Beach</div>
                    <div className="tooltip-desc">Strandpromenade og rekreativt område</div>
                  </div>
                </div>
              </div>

              <div className="mapLegend">
                <div className="legendTitle">Lokationer</div>
                <div className="legendItems">
                  <div className="legendItem">
                    <div className="legend-dot green" />
                    <span>Politi Stationer</span>
                  </div>
                  <div className="legendItem">
                    <div className="legend-dot red" />
                    <span>Hospital & EMS</span>
                  </div>
                  <div className="legendItem">
                    <div className="legend-dot blue" />
                    <span>Boligområder</span>
                  </div>
                  <div className="legendItem">
                    <div className="legend-dot yellow" />
                    <span>Transport</span>
                  </div>
                  <div className="legendItem">
                    <div className="legend-dot purple" />
                    <span>Industri</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        <section className={`ctaSection ${ctaVisible ? "animate" : ""}`} ref={ctaRef}>
          <div className="ctaContent">
            <h2 className="ctaTitle">Klar til at starte din rejse?</h2>
            <p className="ctaSub">
              Join vores Discord i dag og bliv en del af fællesskabet. 
              Det er her det hele starter.
            </p>
            <div className="ctaButtons">
              <a className="btn primary large" href="https://discord.gg/kpeBh8Xbpf" target="_blank" rel="noreferrer">
                Tilslut Discord
                <ExternalLink width={20} />
              </a>
              <a className="btn ghost large" href="/regler">
                Læs Regler
                <BookOpen width={20} />
              </a>
            </div>
          </div>
          <div className="ctaGlow" aria-hidden="true" />
        </section>

        <Footer />
      </div>
    </>
  )
}

const styles = `
@keyframes fadeIn { from { opacity: 0; transform: translateY(20px); } to { opacity: 1; transform: translateY(0); } }
@keyframes float { 0% { transform: translateY(0px); } 50% { transform: translateY(-10px); } 100% { transform: translateY(0px); } }
@keyframes pulse { 0% { box-shadow: 0 0 0 0 rgba(99, 102, 241, 0.4); } 70% { box-shadow: 0 0 0 10px rgba(99, 102, 241, 0); } 100% { box-shadow: 0 0 0 0 rgba(99, 102, 241, 0); } }
@keyframes typeIn { from { opacity: 0; transform: translateX(-10px); } to { opacity: 1; transform: translateX(0); } }
@keyframes floatParticle { 0% { transform: translateY(0) rotate(0deg); } 50% { transform: translateY(-20px) rotate(10deg); } 100% { transform: translateY(0) rotate(0deg); } }
@keyframes gradientShift { 0% { background-position: 0% 50%; } 50% { background-position: 100% 50%; } 100% { background-position: 0% 50%; } }
@keyframes shimmer { 0% { transform: translateX(-100%); } 100% { transform: translateX(100%); } }
@keyframes scaleIn { from { opacity: 0; transform: scale(0.8); } to { opacity: 1; transform: scale(1); } }
@keyframes slideInLeft { from { opacity: 0; transform: translateX(-50px); } to { opacity: 1; transform: translateX(0); } }
@keyframes slideInRight { from { opacity: 0; transform: translateX(50px); } to { opacity: 1; transform: translateX(0); } }
@keyframes rotateGlow { 0% { transform: rotate(0deg); } 100% { transform: rotate(360deg); } }

/* GLITCH */
.glitch {
  position: relative;
  color: white;
  display: inline-block;
}
.glitch::before, .glitch::after {
  content: attr(data-text);
  position: absolute; top: 0; left: 0; width: 100%; height: 100%;
  background: #050505;
}
.glitch::before {
  left: 2px; text-shadow: -1px 0 #ff00c1; clip: rect(44px, 450px, 56px, 0);
  animation: glitch-anim 5s infinite linear alternate-reverse;
}
.glitch::after {
  left: -2px; text-shadow: -1px 0 #00fff9; clip: rect(44px, 450px, 56px, 0);
  animation: glitch-anim2 5s infinite linear alternate-reverse;
}
@keyframes glitch-anim {
  0% { clip: rect(30px, 9999px, 10px, 0); }
  5% { clip: rect(80px, 9999px, 90px, 0); }
  10% { clip: rect(30px, 9999px, 10px, 0); }
  15% { clip: rect(90px, 9999px, 90px, 0); }
  20% { clip: rect(10px, 9999px, 80px, 0); }
  25% { clip: rect(90px, 9999px, 20px, 0); }
  30% { clip: rect(20px, 9999px, 60px, 0); }
  35% { clip: rect(70px, 9999px, 30px, 0); }
  40% { clip: rect(40px, 9999px, 40px, 0); }
  45% { clip: rect(20px, 9999px, 10px, 0); }
  50% { clip: rect(60px, 9999px, 80px, 0); }
  55% { clip: rect(10px, 9999px, 50px, 0); }
  60% { clip: rect(50px, 9999px, 10px, 0); }
  65% { clip: rect(10px, 9999px, 60px, 0); }
  70% { clip: rect(70px, 9999px, 80px, 0); }
  75% { clip: rect(30px, 9999px, 40px, 0); }
  80% { clip: rect(80px, 9999px, 20px, 0); }
  85% { clip: rect(20px, 9999px, 70px, 0); }
  90% { clip: rect(60px, 9999px, 30px, 0); }
  95% { clip: rect(40px, 9999px, 90px, 0); }
  100% { clip: rect(20px, 9999px, 10px, 0); }
}
@keyframes glitch-anim2 {
  0% { clip: rect(10px, 9999px, 80px, 0); }
  20% { clip: rect(80px, 9999px, 10px, 0); }
  40% { clip: rect(20px, 9999px, 90px, 0); }
  60% { clip: rect(90px, 9999px, 20px, 0); }
  80% { clip: rect(10px, 9999px, 60px, 0); }
  100% { clip: rect(60px, 9999px, 30px, 0); }
}

.page {
  min-height: 100vh;
  background: #050505;
  color: #fff;
  overflow-x: hidden;
}

.container { width: min(1200px, calc(100% - 48px)); margin: 0 auto; }

/* HERO */
.heroWrap {
  position: relative;
  height: 100vh;
  min-height: 700px;
  display: flex;
  flex-direction: column;
  overflow: hidden;
}

.heroBg {
  position: absolute; inset: 0;
  background-size: cover; background-position: center;
  filter: blur(8px) brightness(0.4);
  transform: scale(1.1);
  z-index: 0;
  transition: transform 0.5s ease-out;
}

.heroOverlay {
  position: absolute; inset: 0;
  background: radial-gradient(circle at center, transparent 0%, #050505 90%);
  z-index: 1;
}

.heroParticles {
  position: absolute; inset: 0; z-index: 1; pointer-events: none;
}
.particle {
  position: absolute; border-radius: 50%;
  background: radial-gradient(circle, rgba(99,102,241,0.3) 0%, transparent 70%);
  filter: blur(40px);
}
.p1 { width: 300px; height: 300px; top: 20%; left: 10%; animation: floatParticle 8s infinite ease-in-out; }
.p2 { width: 400px; height: 400px; bottom: 10%; right: 5%; animation: floatParticle 12s infinite ease-in-out reverse; }
.p3 { width: 200px; height: 200px; top: 40%; right: 30%; animation: floatParticle 10s infinite ease-in-out 2s; }
.p4 { width: 250px; height: 250px; top: 60%; left: 20%; animation: floatParticle 15s infinite ease-in-out 1s; background: radial-gradient(circle, rgba(139,92,246,0.25) 0%, transparent 70%); }
.p5 { width: 180px; height: 180px; top: 10%; right: 15%; animation: floatParticle 9s infinite ease-in-out 3s; background: radial-gradient(circle, rgba(236,72,153,0.2) 0%, transparent 70%); }
.p6 { width: 320px; height: 320px; bottom: 30%; left: 40%; animation: floatParticle 14s infinite ease-in-out 4s; background: radial-gradient(circle, rgba(99,102,241,0.2) 0%, transparent 70%); }

.hero {
  flex: 1; display: flex; align-items: center; justify-content: center;
  position: relative; z-index: 2; text-align: center;
  padding-top: 60px;
}

.heroContent {
  max-width: 800px;
  animation: fadeIn 0.8s ease-out;
}

.heroBadge {
  display: inline-flex; align-items: center; gap: 8px;
  background: rgba(255,255,255,0.1); border: 1px solid rgba(255,255,255,0.1);
  padding: 6px 16px; border-radius: 99px;
  font-size: 13px; font-weight: 500; letter-spacing: 0.02em;
  margin-bottom: 24px;
  backdrop-filter: blur(10px);
  transition: all 0.3s ease;
  position: relative;
  overflow: hidden;
}
.heroBadge::before {
  content: "";
  position: absolute;
  top: 0; left: -100%;
  width: 100%; height: 100%;
  background: linear-gradient(90deg, transparent, rgba(255,255,255,0.2), transparent);
  animation: shimmer 3s infinite;
}
.heroBadge:hover { 
  transform: scale(1.05); 
  background: rgba(99, 102, 241, 0.2);
  border-color: rgba(99, 102, 241, 0.4);
  box-shadow: 0 0 20px rgba(99, 102, 241, 0.3);
}

.heroBadge .dot {
  width: 8px; height: 8px; background: #4ade80; border-radius: 50%;
  box-shadow: 0 0 10px #4ade80;
  animation: pulse 2s infinite;
}

.heroTitle {
  font-size: clamp(48px, 6vw, 80px);
  line-height: 1.1; font-weight: 800; letter-spacing: -0.02em;
  margin: 0 0 24px;
  animation: fadeIn 1s ease-out 0.3s both;
}

.gradientText {
  background: linear-gradient(135deg, #fff 0%, #a5b4fc 100%);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  display: inline-block;
}

.heroSub {
  font-size: 18px; line-height: 1.6; color: rgba(255,255,255,0.7);
  max-width: 600px; margin: 0 auto 40px;
  animation: fadeIn 1s ease-out 0.5s both;
}

.heroActions {
  display: flex; gap: 16px; justify-content: center;
  animation: fadeIn 1s ease-out 0.7s both;
}

.btn {
  display: inline-flex; align-items: center; gap: 8px;
  height: 48px; padding: 0 24px; border-radius: 12px;
  font-weight: 600; font-size: 15px; text-decoration: none;
  transition: all 0.3s cubic-bezier(0.2, 0.8, 0.2, 1); cursor: pointer;
  position: relative; overflow: hidden;
}
.btn::after {
  content: ""; position: absolute; inset: 0;
  background: linear-gradient(rgba(255,255,255,0.1), transparent);
  opacity: 0; transition: opacity 0.3s;
}
.btn:hover::after { opacity: 1; }
.btn::before {
  content: "";
  position: absolute;
  top: 50%; left: 50%;
  width: 0; height: 0;
  border-radius: 50%;
  background: rgba(255,255,255,0.1);
  transform: translate(-50%, -50%);
  transition: width 0.6s, height 0.6s;
}
.btn:hover::before {
  width: 300px;
  height: 300px;
}

.btn.primary {
  background: linear-gradient(135deg, #6366f1 0%, #8b5cf6 100%);
  background-size: 200% 200%;
  color: #fff; border: 1px solid #6366f1;
  box-shadow: 0 4px 20px rgba(99, 102, 241, 0.3);
  animation: gradientShift 3s ease infinite;
}
.btn.primary:hover { 
  transform: translateY(-3px) scale(1.05); 
  box-shadow: 0 8px 30px rgba(99, 102, 241, 0.6);
}

.btn.ghost {
  background: rgba(255,255,255,0.05); color: #fff; border: 1px solid rgba(255,255,255,0.1);
  backdrop-filter: blur(10px);
}
.btn.ghost:hover { 
  background: rgba(255,255,255,0.1); 
  border-color: rgba(99, 102, 241, 0.5); 
  transform: translateY(-3px) scale(1.05);
  box-shadow: 0 4px 20px rgba(99, 102, 241, 0.2);
}

.btn.large { height: 56px; padding: 0 32px; font-size: 16px; }

.heroScroll {
  position: absolute; bottom: 40px; left: 0; right: 0;
  display: flex; justify-content: center; z-index: 2;
  opacity: 0;
  animation: fadeIn 1s ease-out 1.5s forwards;
}
.mouse {
  width: 26px; height: 42px; border: 2px solid rgba(255,255,255,0.3);
  border-radius: 99px; position: relative;
  transition: all 0.3s ease;
}
.mouse:hover {
  border-color: rgba(99, 102, 241, 0.6);
  box-shadow: 0 0 20px rgba(99, 102, 241, 0.3);
}
.wheel {
  width: 4px; height: 4px; background: #fff; border-radius: 50%;
  position: absolute; left: 50%; top: 8px; transform: translateX(-50%);
  animation: scrollWheel 2s infinite;
}
@keyframes scrollWheel { 0% { top: 8px; opacity: 1; } 100% { top: 24px; opacity: 0; } }

/* STATS */
.statsSection {
  padding: 40px 0; background: #0a0a0a; border-bottom: 1px solid rgba(255,255,255,0.05);
  opacity: 0; transform: translateY(20px); transition: all 0.8s cubic-bezier(0.2, 0.8, 0.2, 1);
}
.statsSection.animate { opacity: 1; transform: translateY(0); }

.statsGrid {
  display: grid; grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
  gap: 24px;
}
.statCard {
  background: rgba(255,255,255,0.03); border: 1px solid rgba(255,255,255,0.05);
  padding: 24px; border-radius: 16px; text-align: center;
  transition: all 0.4s cubic-bezier(0.2, 0.8, 0.2, 1);
  opacity: 0; transform: translateY(20px);
  position: relative; overflow: hidden;
}
.statCard::after {
  content: "";
  position: absolute;
  top: -50%; left: -50%;
  width: 200%; height: 200%;
  background: conic-gradient(from 0deg, transparent, rgba(99, 102, 241, 0.1), transparent 30%);
  animation: rotateGlow 4s linear infinite;
  opacity: 0;
  transition: opacity 0.3s;
}
.statCard:hover::after { opacity: 1; }
.statCard.wide {
  grid-column: span 2;
  text-align: left;
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  padding: 0;
  background: #0f0f11;
  border: 1px solid rgba(255,255,255,0.08);
}

.statusContent {
  display: flex;
  align-items: center;
  gap: 24px;
  padding: 24px;
}

.serverLogo {
  width: 160px;
  height: 60px;
  flex-shrink: 0;
  display: flex;
  align-items: center;
  justify-content: center;
}
.logoImg { 
  width: 100%; height: 100%; object-fit: contain; 
  filter: drop-shadow(0 0 10px rgba(255, 255, 255, 0.2));
  transition: all 0.3s ease;
}
.serverLogo:hover .logoImg {
  transform: scale(1.05);
  filter: drop-shadow(0 0 15px rgba(255, 255, 255, 0.4));
}
.logoSvg { width: 100%; height: 100%; filter: drop-shadow(0 0 10px rgba(74, 222, 128, 0.3)); }

.statusInfo { display: flex; flex-direction: column; }

.statusHeader { display: flex; align-items: center; gap: 8px; margin-bottom: 4px; }
.statusDot { width: 8px; height: 8px; border-radius: 50%; background: #555; }
.statusDot.online { background: #4ade80; box-shadow: 0 0 8px #4ade80; }
.statusDot.offline { background: #f87171; }
.statusLabel { font-size: 11px; font-weight: 600; color: #888; letter-spacing: 0.1em; text-transform: uppercase; }

.playerCount { font-family: 'JetBrains Mono', monospace; font-weight: 700; font-size: 32px; line-height: 1; margin-bottom: 4px; color: #fff; }
.playerCount .separator { color: #444; margin: 0 4px; font-size: 24px; vertical-align: middle; }
.playerCount .max { color: #666; font-size: 20px; }

.statusText { font-size: 13px; color: #888; }

.statusFooter {
  background: rgba(255,255,255,0.03);
  padding: 12px 24px;
  font-size: 13px;
  color: #666;
  font-weight: 500;
  border-top: 1px solid rgba(255,255,255,0.05);
  position: relative;
  overflow: hidden;
}
.statusFooter::before {
  content: "";
  position: absolute;
  top: 0; left: -100%;
  width: 100%; height: 100%;
  background: linear-gradient(90deg, transparent, rgba(99, 102, 241, 0.1), transparent);
  animation: shimmer 3s infinite;
}

.statCard::before {
  content: "";
  position: absolute; inset: 0;
  background: radial-gradient(400px circle at var(--x, 50%) var(--y, 50%), rgba(99, 102, 241, 0.15), transparent 40%);
  opacity: 0; transition: opacity 0.5s; pointer-events: none;
}
.statCard:hover::before { opacity: 1; }

.statsSection.animate .statCard {
  animation: fadeIn 0.6s cubic-bezier(0.2, 0.8, 0.2, 1) forwards;
  animation-delay: var(--delay);
}

.statCard:hover { 
  transform: translateY(-12px) scale(1.02); 
  border-color: rgba(99, 102, 241, 0.5); 
  box-shadow: 0 20px 40px -10px rgba(99, 102, 241, 0.3);
  background: rgba(99, 102, 241, 0.05);
}

.statIcon {
  width: 48px; height: 48px; border-radius: 12px; margin: 0 auto 16px;
  display: flex; align-items: center; justify-content: center;
  transition: all 0.4s cubic-bezier(0.2, 0.8, 0.2, 1);
  position: relative;
}
.statIcon::before {
  content: "";
  position: absolute;
  inset: -4px;
  border-radius: 14px;
  background: inherit;
  filter: blur(10px);
  opacity: 0;
  transition: opacity 0.4s;
}
.statCard:hover .statIcon { 
  transform: scale(1.2) rotate(10deg); 
}
.statCard:hover .statIcon::before { opacity: 0.6; }

.statIcon.blue { background: rgba(59, 130, 246, 0.1); color: #60a5fa; }
.statIcon.purple { background: rgba(139, 92, 246, 0.1); color: #a78bfa; }
.statIcon.green { background: rgba(34, 197, 94, 0.1); color: #4ade80; }
.statIcon.red { background: rgba(248, 113, 113, 0.1); color: #f87171; }

.statValue { font-size: 32px; font-weight: 700; color: #fff; margin-bottom: 4px; }
.statLabel { font-size: 14px; color: rgba(255,255,255,0.5); text-transform: uppercase; letter-spacing: 0.05em; }

/* FEATURES */
.featureSection {
  padding: 100px 0; position: relative;
  opacity: 0; transform: translateY(30px); transition: all 0.8s cubic-bezier(0.2, 0.8, 0.2, 1);
}
.featureSection::before {
  content: "";
  position: absolute;
  top: 0; left: 0;
  width: 100%; height: 1px;
  background: linear-gradient(90deg, transparent, rgba(99, 102, 241, 0.5), transparent);
}
.featureSection.animate { opacity: 1; transform: translateY(0); }

.featureSplit { display: grid; grid-template-columns: 1fr 1fr; gap: 60px; align-items: center; }
.sectionTitle { 
  font-size: 42px; font-weight: 700; margin: 0 0 20px;
  animation: slideInLeft 0.8s cubic-bezier(0.2, 0.8, 0.2, 1);
}
.sectionTitle .highlight { 
  color: #6366f1;
  position: relative;
  display: inline-block;
}
.sectionTitle .highlight::after {
  content: "";
  position: absolute;
  bottom: -4px; left: 0;
  width: 100%; height: 3px;
  background: linear-gradient(90deg, #6366f1, #8b5cf6);
  transform: scaleX(0);
  transform-origin: left;
  transition: transform 0.6s cubic-bezier(0.2, 0.8, 0.2, 1);
}
.featureSection.animate .sectionTitle .highlight::after { transform: scaleX(1); }
.sectionDesc { 
  font-size: 18px; color: rgba(255,255,255,0.7); line-height: 1.6; margin-bottom: 40px;
  animation: slideInLeft 0.8s cubic-bezier(0.2, 0.8, 0.2, 1) 0.2s both;
}

.featureList { display: grid; gap: 10px; }
.featureItem {
  display: flex; gap: 20px;
  opacity: 0; transform: translateX(-20px);
  padding: 16px; border-radius: 12px;
  transition: all 0.3s ease;
  position: relative;
  border: 1px solid transparent;
}
.featureItem::before {
  content: "";
  position: absolute;
  left: 0; top: 50%;
  transform: translateY(-50%);
  width: 3px; height: 0;
  background: linear-gradient(180deg, #6366f1, #8b5cf6);
  border-radius: 2px;
  transition: height 0.3s ease;
}
.featureSection.animate .featureItem {
  animation: typeIn 0.6s cubic-bezier(0.2, 0.8, 0.2, 1) forwards;
  animation-delay: var(--delay);
}
.featureSection.animate .featureItem:hover {
  background: rgba(99, 102, 241, 0.05);
  border-color: rgba(99, 102, 241, 0.2);
  transform: translateX(10px);
  box-shadow: 0 4px 20px rgba(99, 102, 241, 0.1);
}
.featureItem:hover::before { height: 60%; }

.fIcon { color: #6366f1; flex-shrink: 0; margin-top: 4px; transition: transform 0.3s; }
.featureItem:hover .fIcon { transform: scale(1.2); }

.featureItem h3 { margin: 0 0 8px; font-size: 20px; font-weight: 600; }
.featureItem p { margin: 0; font-size: 15px; color: rgba(255,255,255,0.6); line-height: 1.5; }

.featureVisual { display: flex; justify-content: center; }
.visualCard {
  width: 100%; max-width: 480px;
  background: #1e1e1e; border-radius: 12px;
  overflow: hidden; box-shadow: 0 20px 50px rgba(0,0,0,0.5);
  border: 1px solid rgba(255,255,255,0.1);
  animation: float 6s ease-in-out infinite;
  transition: all 0.4s cubic-bezier(0.2, 0.8, 0.2, 1);
  position: relative;
}
.visualCard::before {
  content: "";
  position: absolute;
  inset: 0;
  border-radius: 12px;
  padding: 2px;
  background: linear-gradient(135deg, #6366f1, #8b5cf6, #ec4899);
  -webkit-mask: linear-gradient(#fff 0 0) content-box, linear-gradient(#fff 0 0);
  -webkit-mask-composite: xor;
  mask-composite: exclude;
  opacity: 0;
  transition: opacity 0.4s;
}
.visualCard:hover { 
  transform: scale(1.05) translateY(-10px); 
  box-shadow: 0 30px 60px rgba(99, 102, 241, 0.3);
}
.visualCard:hover::before { opacity: 1; }

.vcHeader {
  background: #252526; padding: 12px 16px;
  display: flex; align-items: center; justify-content: space-between;
}
.dots { display: flex; gap: 6px; }
.d { width: 10px; height: 10px; border-radius: 50%; }
.d.red { background: #ff5f56; }
.d.yellow { background: #ffbd2e; }
.d.green { background: #27c93f; }
.vcTitle { font-family: monospace; font-size: 12px; color: #888; }

.vcBody { padding: 20px; font-family: 'Menlo', 'Monaco', monospace; font-size: 13px; line-height: 1.6; }
.codeLine { color: #d4d4d4; opacity: 0; }
.featureSection.animate .codeLine {
  animation: typeIn 0.4s forwards;
  animation-delay: calc(var(--idx) * 100ms + 500ms);
}

.c-p { color: #569cd6; } /* pink/blue */
.c-s { color: #ce9178; } /* string */
.c-n { color: #b5cea8; } /* number */
.c-c { color: #6a9955; } /* comment */
.c-k { color: #c586c0; } /* keyword */
.c-f { color: #dcdcaa; } /* function */

@media (max-width: 900px) {
  .featureSplit { grid-template-columns: 1fr; gap: 40px; }
  .featureVisual { display: none; }
  .statCard.wide { grid-column: span 1; }
  .statusContent { flex-direction: column; text-align: center; }
  .members { grid-template-columns: 1fr; }
}

/* TEAM */
.teamSection {
  padding: 100px 0; background: #0a0a0a;
  opacity: 0; transform: translateY(20px); transition: all 0.8s cubic-bezier(0.2, 0.8, 0.2, 1);
  position: relative;
}
.teamSection::before {
  content: "";
  position: absolute;
  top: 0; left: 0;
  width: 100%; height: 1px;
  background: linear-gradient(90deg, transparent, rgba(99, 102, 241, 0.5), transparent);
}
.teamSection.animate { opacity: 1; transform: translateY(0); }

.center { text-align: center; }

.teamGrid { display: flex; flex-direction: column; gap: 60px; margin-top: 60px; }
.groupTitle {
  font-size: 14px; font-weight: 700; color: rgba(255,255,255,0.4);
  text-transform: uppercase; letter-spacing: 0.1em; text-align: center;
  margin: 0 0 30px; position: relative;
  animation: fadeIn 0.8s ease-out;
}
.groupTitle::after {
  content: ""; position: absolute; bottom: -10px; left: 50%; transform: translateX(-50%);
  width: 40px; height: 2px; 
  background: linear-gradient(90deg, transparent, #6366f1, transparent);
  animation: scaleIn 0.6s ease-out 0.3s both;
}

.members {
  display: grid; grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
  gap: 24px; justify-content: center;
}
.teamSection.animate .memberCard {
  animation: scaleIn 0.6s cubic-bezier(0.2, 0.8, 0.2, 1) forwards;
  animation-delay: var(--delay);
}

.memberCard {
  background: rgba(255,255,255,0.03); border: 1px solid rgba(255,255,255,0.06);
  border-radius: 16px; overflow: hidden;
  transition: all 0.4s cubic-bezier(0.2, 0.8, 0.2, 1);
  position: relative;
}
.memberCard::before {
  content: "";
  position: absolute;
  top: 0; left: -100%;
  width: 100%; height: 100%;
  background: linear-gradient(90deg, transparent, rgba(99, 102, 241, 0.1), transparent);
  transition: left 0.6s;
}
.memberCard:hover::before { left: 100%; }
.memberCard:hover {
  transform: translateY(-8px) scale(1.02);
  border-color: rgba(99, 102, 241, 0.4);
  box-shadow: 0 15px 40px -10px rgba(99, 102, 241, 0.3);
  background: rgba(99, 102, 241, 0.05);
}

.mHeader {
  padding: 24px;
  background: linear-gradient(to bottom, rgba(255,255,255,0.02), transparent);
  border-bottom: 1px solid rgba(255,255,255,0.06);
  display: flex; align-items: center; gap: 16px;
}

.mAvatar {
  width: 56px; height: 56px; border-radius: 50%;
  background-size: cover; background-position: center;
  border: 2px solid rgba(255,255,255,0.1);
  transition: all 0.3s ease;
  position: relative;
}
.mAvatar::after {
  content: "";
  position: absolute;
  inset: -4px;
  border-radius: 50%;
  background: linear-gradient(135deg, #6366f1, #8b5cf6);
  z-index: -1;
  opacity: 0;
  transition: opacity 0.3s;
}
.memberCard:hover .mAvatar {
  transform: scale(1.1) rotate(5deg);
  border-color: rgba(99, 102, 241, 0.5);
}
.memberCard:hover .mAvatar::after { opacity: 0.6; }

.mName { font-size: 18px; font-weight: 700; color: #fff; margin-bottom: 2px; }
.mRole { font-size: 13px; color: rgba(255,255,255,0.5); }

.mBody { padding: 24px; display: flex; flex-direction: column; gap: 20px; }

.mSection { display: flex; flex-direction: column; gap: 8px; }
.msTitle {
  font-size: 10px; font-weight: 700; color: rgba(255,255,255,0.3);
  text-transform: uppercase; letter-spacing: 0.1em;
}

.tags { display: flex; flex-wrap: wrap; gap: 8px; }
.tag {
  font-size: 11px; font-weight: 600; padding: 4px 10px; border-radius: 6px;
  background: rgba(255,255,255,0.05); color: rgba(255,255,255,0.8);
  transition: all 0.3s ease;
  cursor: default;
}
.tag:hover {
  transform: translateY(-2px);
  box-shadow: 0 4px 12px rgba(0,0,0,0.3);
}
.tag.dev { color: #4ade80; background: rgba(74, 222, 128, 0.1); }
.tag.manager { color: #f87171; background: rgba(248, 113, 113, 0.1); }
.tag.cc { color: #a78bfa; background: rgba(167, 139, 250, 0.1); }
.tag.staff { color: #60a5fa; background: rgba(96, 165, 250, 0.1); }
.tag.bande { color: #fbbf24; background: rgba(251, 191, 36, 0.1); }
.tag.support { color: #2dd4bf; background: rgba(45, 212, 191, 0.1); }

.mContact {
  display: flex; align-items: center; gap: 12px;
  padding: 10px; background: rgba(0,0,0,0.3); border-radius: 8px;
}
.dcIcon {
  width: 24px; height: 24px;
  background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 127.14 96.36'%3E%3Cpath fill='%235865F2' d='M107.7,8.07A105.15,105.15,0,0,0,81.47,0a72.06,72.06,0,0,0-3.36,6.83A97.68,97.68,0,0,0,49,6.83,72.37,72.37,0,0,0,45.64,0,105.89,105.89,0,0,0,19.39,8.09C2.79,32.65-1.71,56.6.54,80.21h0A105.73,105.73,0,0,0,32.71,96.36,77.11,77.11,0,0,0,39.6,85.25a68.42,68.42,0,0,1-10.85-5.18c.91-.66,1.8-1.34,2.66-2a75.57,75.57,0,0,0,64.32,0c.87.71,1.76,1.39,2.66,2a68.68,68.42,0,0,1-10.87,5.19,77,77,0,0,0,6.89,11.1A105.82,105.82,0,0,0,126.6,80.22c2.36-24.44-2-47.27-18.9-72.15ZM42.45,65.69C36.18,65.69,31,60,31,53s5-12.74,11.43-12.74S54,46,53.89,53,48.84,65.69,42.45,65.69Zm42.24,0C78.41,65.69,73.25,60,73.25,53s5-12.74,11.44-12.74S96.23,46,96.12,53,91.08,65.69,84.69,65.69Z'/%3E%3C/svg%3E");
  background-size: contain; background-repeat: no-repeat;
}
.dcName { font-size: 13px; font-weight: 600; color: #fff; }
.dcTag { font-size: 11px; color: rgba(255,255,255,0.4); }


/* Map Section */
.mapSection {
  padding: 100px 0;
  background: #0a0a0a;
  position: relative;
  opacity: 0;
  transform: translateY(20px);
  transition: all 0.8s cubic-bezier(0.2, 0.8, 0.2, 1);
}

.mapSection.animate {
  opacity: 1;
  transform: translateY(0);
}

.mapHeader {
  margin-bottom: 60px;
}

.mapContainer {
  display: grid;
  grid-template-columns: 1fr 300px;
  gap: 32px;
  align-items: start;
}

@media (max-width: 1100px) {
  .mapContainer {
    grid-template-columns: 1fr;
  }
}

.mapWrapper {
  position: relative;
  width: 100%;
  border-radius: 24px;
  overflow: visible;
  background: linear-gradient(135deg, #0a0a0a 0%, #1a1a1a 50%, #2a2a2a 100%);
  border: 1px solid rgba(255, 255, 255, 0.1);
  box-shadow: 
    0 20px 60px rgba(0, 0, 0, 0.6),
    0 0 80px rgba(0, 0, 0, 0.4),
    inset 0 1px 0 rgba(255, 255, 255, 0.05);
  padding: 32px;
  transition: all 0.3s ease;
}

.mapWrapper:hover {
  box-shadow: 
    0 30px 80px rgba(0, 0, 0, 0.8),
    0 0 100px rgba(99, 102, 241, 0.2),
    inset 0 1px 0 rgba(255, 255, 255, 0.1);
  transform: translateY(-4px);
  border-color: rgba(99, 102, 241, 0.3);
}

.satelliteMap {
  width: 100%;
  aspect-ratio: 5/6;
  background: #0a0a0a;
  border-radius: 20px;
  overflow: hidden;
  position: relative;
  display: flex;
  align-items: center;
  justify-content: center;
  box-shadow: 
    0 0 0 2px rgba(255, 255, 255, 0.05) inset,
    0 8px 32px rgba(0, 0, 0, 0.4);
  border: 2px solid rgba(255, 255, 255, 0.08);
}

.mapLineArt {
  width: 100%;
  height: 100%;
  object-fit: contain;
  opacity: 1;
  transition: all 0.5s cubic-bezier(0.2, 0.8, 0.2, 1);
}

.mapWrapper:hover .mapLineArt {
  transform: scale(1.02);
  filter: drop-shadow(0 0 20px rgba(99, 102, 241, 0.2));
}

@media (max-width: 768px) {
  .satelliteMap {
    aspect-ratio: 1;
  }
  
  .mapWrapper:hover .mapLineArt {
    transform: scale(1.02);
  }
}

.mapMarker {
  position: absolute;
  cursor: pointer;
  z-index: 10;
  animation: markerPulse 2s infinite;
}

@keyframes markerPulse {
  0%, 100% { transform: scale(1); }
  50% { transform: scale(1.1); }
}

.marker-dot {
  width: 16px;
  height: 16px;
  border-radius: 50%;
  border: 3px solid rgba(0, 0, 0, 0.8);
  box-shadow: 0 0 20px currentColor, 0 4px 12px rgba(0, 0, 0, 0.5);
  transition: all 0.3s ease;
  position: relative;
}

.marker-dot::before {
  content: '';
  position: absolute;
  inset: -8px;
  border-radius: 50%;
  background: currentColor;
  opacity: 0.2;
  animation: ping 2s infinite;
}

@keyframes ping {
  0% { transform: scale(1); opacity: 0.2; }
  50% { transform: scale(1.5); opacity: 0; }
  100% { transform: scale(1); opacity: 0; }
}

.marker-dot.green {
  background: #4ade80;
  color: #4ade80;
}

.marker-dot.red {
  background: #f87171;
  color: #f87171;
}

.marker-dot.blue {
  background: #60a5fa;
  color: #60a5fa;
}

.marker-dot.yellow {
  background: #facc15;
  color: #facc15;
}

.marker-dot.purple {
  background: #a78bfa;
  color: #a78bfa;
}

.mapMarker:hover .marker-dot {
  transform: scale(1.3);
  box-shadow: 0 0 30px currentColor, 0 6px 20px rgba(0, 0, 0, 0.6);
}

.marker-tooltip {
  position: absolute;
  bottom: calc(100% + 12px);
  left: 50%;
  transform: translateX(-50%) translateY(10px);
  background: rgba(10, 10, 15, 0.95);
  border: 1px solid rgba(255, 255, 255, 0.15);
  border-radius: 12px;
  padding: 12px 16px;
  min-width: 200px;
  opacity: 0;
  pointer-events: none;
  transition: all 0.3s cubic-bezier(0.2, 0.8, 0.2, 1);
  backdrop-filter: blur(12px);
  box-shadow: 0 10px 40px rgba(0, 0, 0, 0.6);
  z-index: 100;
}

.marker-tooltip::after {
  content: '';
  position: absolute;
  top: 100%;
  left: 50%;
  transform: translateX(-50%);
  border: 8px solid transparent;
  border-top-color: rgba(10, 10, 15, 0.95);
}

.mapMarker:hover .marker-tooltip {
  opacity: 1;
  transform: translateX(-50%) translateY(0);
  pointer-events: auto;
}

.tooltip-title {
  font-size: 14px;
  font-weight: 700;
  color: #fff;
  margin-bottom: 4px;
}

.tooltip-desc {
  font-size: 12px;
  color: #94a3b8;
  line-height: 1.4;
}

.mapLegend {
  background: rgba(15, 15, 20, 0.8);
  border: 1px solid rgba(255, 255, 255, 0.08);
  border-radius: 20px;
  padding: 24px;
  backdrop-filter: blur(12px);
  position: sticky;
  top: 120px;
}

.legendTitle {
  font-size: 16px;
  font-weight: 700;
  color: #fff;
  margin-bottom: 16px;
  padding-bottom: 12px;
  border-bottom: 1px solid rgba(255, 255, 255, 0.1);
}

.legendItems {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.legendItem {
  display: flex;
  align-items: center;
  gap: 12px;
  font-size: 14px;
  color: #e4e4e7;
  padding: 8px;
  border-radius: 8px;
  transition: all 0.2s;
}

.legendItem:hover {
  background: rgba(255, 255, 255, 0.04);
  transform: translateX(4px);
}

.legend-dot {
  width: 12px;
  height: 12px;
  border-radius: 50%;
  border: 2px solid rgba(0, 0, 0, 0.5);
  flex-shrink: 0;
  box-shadow: 0 0 10px currentColor;
}

.legend-dot.green {
  background: #4ade80;
  color: #4ade80;
}

.legend-dot.red {
  background: #f87171;
  color: #f87171;
}

.legend-dot.blue {
  background: #60a5fa;
  color: #60a5fa;
}

.legend-dot.yellow {
  background: #facc15;
  color: #facc15;
}

.legend-dot.purple {
  background: #a78bfa;
  color: #a78bfa;
}

/* CTA */
.ctaSection {
  padding: 100px 0; text-align: center; position: relative; overflow: hidden;
  background: radial-gradient(circle at center, #111 0%, #000 100%);
  opacity: 0; transform: scale(0.95); transition: all 0.8s cubic-bezier(0.2, 0.8, 0.2, 1);
}
.ctaSection::before {
  content: "";
  position: absolute;
  inset: 0;
  background: 
    linear-gradient(45deg, transparent 30%, rgba(99, 102, 241, 0.03) 50%, transparent 70%),
    linear-gradient(-45deg, transparent 30%, rgba(139, 92, 246, 0.03) 50%, transparent 70%);
  background-size: 200% 200%;
  animation: gradientShift 8s ease infinite;
}
.ctaSection.animate { opacity: 1; transform: scale(1); }

.ctaContent { 
  position: relative; z-index: 2; max-width: 600px; margin: 0 auto; padding: 0 20px;
}
.ctaTitle { 
  font-size: 42px; font-weight: 700; margin: 0 0 16px;
  background: linear-gradient(135deg, #fff 0%, #a5b4fc 100%);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  animation: fadeIn 0.8s ease-out;
}
.ctaSub { 
  font-size: 18px; color: rgba(255,255,255,0.6); margin: 0 0 40px;
  animation: fadeIn 0.8s ease-out 0.2s both;
}
.ctaButtons { 
  display: flex; justify-content: center; gap: 16px; flex-wrap: wrap;
  animation: fadeIn 0.8s ease-out 0.4s both;
}
.ctaGlow {
  position: absolute; left: 50%; top: 50%; transform: translate(-50%, -50%);
  width: 600px; height: 400px;
  background: radial-gradient(circle, rgba(99, 102, 241, 0.2) 0%, transparent 70%);
  filter: blur(80px); pointer-events: none; z-index: 1;
  animation: pulse 4s infinite, float 8s ease-in-out infinite;
}
`
