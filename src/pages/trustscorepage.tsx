import { useEffect, useMemo, useState } from "react"
import Header from "../components/header"
import Footer from "../components/footer"
import { Shield, TrendingUp, Award, UserCheck, AlertTriangle, FileText, MessageSquare, XCircle, CheckCircle } from "lucide-react"

type Me = {
  id: string
  username: string
  avatarUrl?: string | null
  isWhitelisted?: boolean
  isStaff?: boolean
} | null

type MyApplication = {
  id: number
  type: string
  status: "pending" | "approved" | "rejected" | "interview" | string
  created_at: string
  updated_at: string
}

export default function TrustscorePage() {
  const [me, setMe] = useState<Me>(null)
  const [apps, setApps] = useState<MyApplication[]>([])
  const [loading, setLoading] = useState(false)
  
  const API_BASE = useMemo(() => {
    const raw = import.meta.env.VITE_API_BASE_URL
    return raw.replace(/\/$/, "")
  }, [])

  useEffect(() => {
    let cancelled = false
    ;(async () => {
      try {
        const r = await fetch(`${API_BASE}/api/me`, { credentials: "include" })
        const j = await r.json().catch(() => null)
        if (!r.ok) {
          if (!cancelled) setMe(null)
          return
        }
        if (!cancelled) setMe(j?.user || null)
      } catch {
        if (!cancelled) setMe(null)
      }
    })()
    return () => { cancelled = true }
  }, [API_BASE])

  useEffect(() => {
    let cancelled = false
    if (!me) return
    setLoading(true)
    ;(async () => {
      try {
        const r = await fetch(`${API_BASE}/api/my-applications`, { credentials: "include" })
        const j = await r.json().catch(() => null)
        if (!r.ok) return
        const items = Array.isArray(j?.items) ? j.items : []
        if (!cancelled) setApps(items)
      } catch { void 0
      } finally {
        if (!cancelled) setLoading(false)
      }
    })()
    return () => { cancelled = true }
  }, [API_BASE, me])

  const counts = useMemo(() => {
    const approved = apps.filter(a => String(a.status).toLowerCase() === "approved").length
    const pending = apps.filter(a => String(a.status).toLowerCase() === "pending").length
    const interview = apps.filter(a => String(a.status).toLowerCase() === "interview").length
    const rejected = apps.filter(a => String(a.status).toLowerCase() === "rejected").length
    const total = apps.length
    return { total, approved, pending, interview, rejected }
  }, [apps])

  function clamp(n: number, min = 0, max = 100) {
    return Math.max(min, Math.min(max, n))
  }

  const score = useMemo(() => {
    const base = 50
    const wlBoost = me?.isWhitelisted ? 20 : -15
    const appBoost = Math.min(counts.approved * 8, 24)
    const pendingPenalty = Math.min(counts.pending * 2, 14)
    const rejectedPenalty = Math.min(counts.rejected * 12, 36)
    const interviewBoost = Math.min(counts.interview * 3, 9)
    return clamp(base + wlBoost + appBoost + interviewBoost - pendingPenalty - rejectedPenalty)
  }, [me, counts])

  const level = useMemo(() => {
    const n = score
    if (n >= 90) return { label: "Elite", color: "#4ade80", desc: "Fremragende omdømme" }
    if (n >= 80) return { label: "Trusted", color: "#60a5fa", desc: "Højt betroet" }
    if (n >= 60) return { label: "Solid", color: "#c084fc", desc: "God stabil spiller" }
    if (n >= 40) return { label: "Neutral", color: "#9ca3af", desc: "Ingen særlige anmærkninger" }
    return { label: "Lav", color: "#f87171", desc: "Kræver forbedring" }
  }, [score])

  const radius = 80
  const circumference = 2 * Math.PI * radius
  const strokeDashoffset = circumference - (score / 100) * circumference

  return (
    <>
      <style>{styles}</style>
      <div className="page">
        <div className="bg" />
        <Header />
        
        <main className="container">
          <div className="hero">
            <div className="badge">
              <Shield size={16} className="badgeIcon" />
              <span>Omdømme System</span>
            </div>
            <h1 className="heroTitle">
              Din <span className="textGradient">Trustscore</span>
            </h1>
            <p className="heroSub">
              En dynamisk vurdering af din aktivitet, adfærd og bidrag til fællesskabet.
              Din score påvirker dine muligheder på serveren.
            </p>
          </div>

          <div className="dashboard">
            {/* Main Score Card */}
            <div className="card scoreCard">
              <div className="scoreCircle">
                <svg width="200" height="200" className="progressRing">
                  <circle
                    className="progressRingBg"
                    stroke="rgba(255,255,255,0.1)"
                    strokeWidth="12"
                    fill="transparent"
                    r={radius}
                    cx="100"
                    cy="100"
                  />
                  <circle
                    className="progressRingFg"
                    stroke={level.color}
                    strokeWidth="12"
                    fill="transparent"
                    r={radius}
                    cx="100"
                    cy="100"
                    style={{ strokeDasharray: circumference, strokeDashoffset }}
                  />
                </svg>
                <div className="scoreContent">
                  <span className="scoreValue" style={{ color: level.color }}>{score}</span>
                  <span className="scoreLabel">/ 100</span>
                </div>
              </div>
              
              <div className="scoreInfo">
                <h2 className="levelTitle" style={{ color: level.color }}>{level.label}</h2>
                <p className="levelDesc">{level.desc}</p>
                <div className="divider" />
                <div className="statRow">
                  <div className="statItem">
                    <span className="statLabel">Status</span>
                    <span className="statVal">{me?.isWhitelisted ? "Whitelisted" : "Gæst"}</span>
                  </div>
                  <div className="statItem">
                    <span className="statLabel">Rank</span>
                    <span className="statVal">{me?.isStaff ? "Staff" : "Spiller"}</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Factors Grid */}
            <div className="factorsGrid">
              <div className="factorCard">
                <div className="factorIcon" style={{ color: "#4ade80" }}><CheckCircle /></div>
                <div className="factorContent">
                  <h3>Godkendte Ansøgninger</h3>
                  <div className="factorVal">+{Math.min(counts.approved * 8, 24)} <span className="factorMax">/ 24</span></div>
                  <div className="progressBar">
                    <div className="progressFill" style={{ width: `${(Math.min(counts.approved * 8, 24) / 24) * 100}%`, background: "#4ade80" }} />
                  </div>
                </div>
              </div>

              <div className="factorCard">
                <div className="factorIcon" style={{ color: "#60a5fa" }}><MessageSquare /></div>
                <div className="factorContent">
                  <h3>Samtaler</h3>
                  <div className="factorVal">+{Math.min(counts.interview * 3, 9)} <span className="factorMax">/ 9</span></div>
                  <div className="progressBar">
                    <div className="progressFill" style={{ width: `${(Math.min(counts.interview * 3, 9) / 9) * 100}%`, background: "#60a5fa" }} />
                  </div>
                </div>
              </div>

              <div className="factorCard">
                <div className="factorIcon" style={{ color: "#c084fc" }}><UserCheck /></div>
                <div className="factorContent">
                  <h3>Whitelist Status</h3>
                  <div className="factorVal">{me?.isWhitelisted ? "+20" : "-15"} <span className="factorMax">/ 20</span></div>
                  <div className="progressBar">
                    <div className="progressFill" style={{ width: me?.isWhitelisted ? "100%" : "0%", background: "#c084fc" }} />
                  </div>
                </div>
              </div>

              <div className="factorCard warning">
                <div className="factorIcon" style={{ color: "#f87171" }}><XCircle /></div>
                <div className="factorContent">
                  <h3>Afviste Ansøgninger</h3>
                  <div className="factorVal">-{Math.min(counts.rejected * 12, 36)} <span className="factorMax">straf</span></div>
                  <div className="progressBar">
                    <div className="progressFill" style={{ width: `${(Math.min(counts.rejected * 12, 36) / 36) * 100}%`, background: "#f87171" }} />
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div className="tipsSection">
            <div className="tipsCard">
              <div className="tipsHead">
                <TrendingUp className="tipsIcon" />
                <h3>Sådan forbedrer du din score</h3>
              </div>
              <div className="tipsGrid">
                <div className="tipItem">
                  <Award className="tipIcon" />
                  <div>
                    <h4>Kvalitets RP</h4>
                    <p>Skab gode scenarier og spil realistisk. Det belønnes over tid.</p>
                  </div>
                </div>
                <div className="tipItem">
                  <FileText className="tipIcon" />
                  <div>
                    <h4>Seriøse Ansøgninger</h4>
                    <p>Gør dig umage med dine ansøgninger. Kvalitet frem for kvantitet.</p>
                  </div>
                </div>
                <div className="tipItem">
                  <AlertTriangle className="tipIcon" />
                  <div>
                    <h4>Undgå Straffe</h4>
                    <p>Overhold reglerne. Bans og warnings trækker voldsomt ned.</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </main>
        <Footer />
      </div>
    </>
  )
}

const styles = `
.page {
  min-height: 100vh;
  background: #030712;
  color: #fff;
  position: relative;
  overflow-x: hidden;
}

.bg {
  position: fixed;
  inset: 0;
  background: 
    radial-gradient(circle at 15% 50%, rgba(74, 222, 128, 0.03), transparent 25%),
    radial-gradient(circle at 85% 30%, rgba(96, 165, 250, 0.03), transparent 25%);
  pointer-events: none;
}

.container {
  max-width: 1200px;
  margin: 0 auto;
  padding: 120px 24px 60px;
  position: relative;
  z-index: 1;
}

.hero {
  text-align: center;
  margin-bottom: 60px;
  animation: fadeIn 0.8s ease-out;
}

.badge {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  padding: 8px 16px;
  background: rgba(255, 255, 255, 0.05);
  border: 1px solid rgba(255, 255, 255, 0.1);
  border-radius: 99px;
  font-size: 13px;
  font-weight: 500;
  color: rgba(255, 255, 255, 0.8);
  margin-bottom: 24px;
  backdrop-filter: blur(10px);
}

.badgeIcon { color: #4ade80; }

.heroTitle {
  font-size: clamp(40px, 5vw, 64px);
  font-weight: 800;
  letter-spacing: -0.02em;
  margin: 0 0 16px;
  line-height: 1.1;
}

.textGradient {
  background: linear-gradient(135deg, #fff 0%, #94a3b8 100%);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
}

.heroSub {
  font-size: 18px;
  color: rgba(255, 255, 255, 0.6);
  max-width: 600px;
  margin: 0 auto;
  line-height: 1.6;
}

.dashboard {
  display: grid;
  grid-template-columns: 350px 1fr;
  gap: 24px;
  margin-bottom: 40px;
}

.card {
  background: rgba(17, 24, 39, 0.6);
  border: 1px solid rgba(255, 255, 255, 0.08);
  border-radius: 24px;
  backdrop-filter: blur(20px);
  padding: 32px;
}

.scoreCard {
  display: flex;
  flex-direction: column;
  align-items: center;
  text-align: center;
}

.scoreCircle {
  position: relative;
  width: 200px;
  height: 200px;
  margin-bottom: 24px;
}

.progressRing {
  transform: rotate(-90deg);
  transform-origin: 50% 50%;
}

.progressRingFg {
  transition: stroke-dashoffset 1s ease-in-out;
  stroke-linecap: round;
}

.scoreContent {
  position: absolute;
  inset: 0;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
}

.scoreValue {
  font-size: 48px;
  font-weight: 800;
  line-height: 1;
}

.scoreLabel {
  font-size: 14px;
  color: rgba(255, 255, 255, 0.4);
  margin-top: 4px;
}

.levelTitle {
  font-size: 24px;
  font-weight: 700;
  margin: 0 0 8px;
}

.levelDesc {
  font-size: 14px;
  color: rgba(255, 255, 255, 0.6);
  margin: 0 0 24px;
}

.divider {
  height: 1px;
  background: rgba(255, 255, 255, 0.1);
  width: 100%;
  margin-bottom: 24px;
}

.statRow {
  display: flex;
  justify-content: space-between;
  width: 100%;
  gap: 20px;
}

.statItem {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 4px;
}

.statLabel {
  font-size: 12px;
  color: rgba(255, 255, 255, 0.4);
  text-transform: uppercase;
  letter-spacing: 0.05em;
}

.statVal {
  font-size: 14px;
  font-weight: 600;
  color: #fff;
}

.factorsGrid {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 20px;
}

.factorCard {
  background: rgba(17, 24, 39, 0.4);
  border: 1px solid rgba(255, 255, 255, 0.05);
  border-radius: 20px;
  padding: 24px;
  display: flex;
  gap: 16px;
  transition: all 0.2s ease;
}

.factorCard:hover {
  background: rgba(17, 24, 39, 0.6);
  border-color: rgba(255, 255, 255, 0.1);
  transform: translateY(-2px);
}

.factorIcon {
  width: 48px;
  height: 48px;
  border-radius: 12px;
  background: rgba(255, 255, 255, 0.05);
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}

.factorContent {
  flex: 1;
}

.factorContent h3 {
  font-size: 14px;
  font-weight: 600;
  color: rgba(255, 255, 255, 0.8);
  margin: 0 0 8px;
}

.factorVal {
  font-size: 20px;
  font-weight: 700;
  color: #fff;
  margin-bottom: 12px;
}

.factorMax {
  font-size: 13px;
  font-weight: 400;
  color: rgba(255, 255, 255, 0.4);
}

.progressBar {
  height: 6px;
  background: rgba(255, 255, 255, 0.05);
  border-radius: 3px;
  overflow: hidden;
}

.progressFill {
  height: 100%;
  border-radius: 3px;
  transition: width 1s ease-out;
}

.tipsSection {
  margin-top: 20px;
}

.tipsCard {
  background: linear-gradient(135deg, rgba(17, 24, 39, 0.6) 0%, rgba(17, 24, 39, 0.4) 100%);
  border: 1px solid rgba(255, 255, 255, 0.08);
  border-radius: 24px;
  padding: 32px;
}

.tipsHead {
  display: flex;
  align-items: center;
  gap: 12px;
  margin-bottom: 24px;
}

.tipsIcon { color: #facc15; }

.tipsHead h3 {
  font-size: 18px;
  font-weight: 700;
  margin: 0;
}

.tipsGrid {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 32px;
}

.tipItem {
  display: flex;
  gap: 16px;
}

.tipIcon {
  color: rgba(255, 255, 255, 0.4);
  width: 20px;
  height: 20px;
  flex-shrink: 0;
  margin-top: 2px;
}

.tipItem h4 {
  font-size: 14px;
  font-weight: 600;
  color: #fff;
  margin: 0 0 6px;
}

.tipItem p {
  font-size: 13px;
  color: rgba(255, 255, 255, 0.5);
  margin: 0;
  line-height: 1.5;
}

@keyframes fadeIn {
  from { opacity: 0; transform: translateY(20px); }
  to { opacity: 1; transform: translateY(0); }
}

@media (max-width: 900px) {
  .dashboard {
    grid-template-columns: 1fr;
  }
  
  .factorsGrid {
    grid-template-columns: 1fr;
  }
  
  .tipsGrid {
    grid-template-columns: 1fr;
    gap: 24px;
  }
}
`
