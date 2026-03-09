import { useEffect, useState } from "react"
import Header from "../components/header"
import Footer from "../components/footer"
import { Shield, Wrench, Crown, User, Star, Code, Gavel } from "lucide-react"

type TeamMember = {
  id: string
  name: string
  title: string
  avatarUrl?: string | null
}

type TeamGroup = {
  heading: string
  members: TeamMember[]
}

function initials(name: string) {
  const parts = String(name || "").trim().split(/\s+/).filter(Boolean)
  if (parts.length === 0) return "?"
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase()
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase()
}

function getRoleIcon(title: string) {
  const t = String(title || "").toLowerCase()
  if (t.includes("ejer") || t.includes("owner")) return <Crown size={16} />
  if (t.includes("dev")) return <Code size={16} />
  if (t.includes("admin")) return <Shield size={16} />
  if (t.includes("mod")) return <Gavel size={16} />
  if (t.includes("manager")) return <Star size={16} />
  if (t.includes("support")) return <Wrench size={16} />
  return <User size={16} />
}

function roleColor(title: string) {
  const t = String(title || "").toLowerCase()
  if (t.includes("projekt") || t.includes("leader") || t.includes("manager")) return "green"
  if (t.includes("senior") || t.includes("admin")) return "blue"
  if (t.includes("dev")) return "purple"
  if (t.includes("moder") || t.includes("staff")) return "orange"
  return "gray"
}

const API_BASE = String(import.meta.env.VITE_API_BASE_URL || "").replace(/\/+$/, "")

export default function TeamPage() {
  const [groups, setGroups] = useState<TeamGroup[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    const controller = new AbortController()

    ;(async () => {
      try {
        setLoading(true)
        setError(null)
        
        const res = await fetch(`${API_BASE}/api/discord/team`, {
          signal: controller.signal,
          headers: { Accept: "application/json" },
          credentials: "include",
        })

        const text = await res.text().catch(() => "")
        let json: any = null
        try {
          json = text ? JSON.parse(text) : null
        } catch {}

        if (!res.ok) {
          const msg = json?.error || json?.details || text || `HTTP ${res.status}`
          setError(msg)
          setGroups([])
          return
        }

        const gs = Array.isArray(json?.groups) ? (json.groups as TeamGroup[]) : []
        setGroups(gs)
      } catch (e: any) {
        if (String(e?.name) === "AbortError") return
        setError(String(e?.message || e))
        setGroups([])
      } finally {
        setLoading(false)
      }
    })()

    return () => controller.abort()
  }, [])

  return (
    <>
      <style>{styles}</style>

      <div className="teamPage">
        <div className="bg" />
        
        <Header />

        <main className="wrap">
            <div className="hero">
              <div className="badge">
                <User size={16} className="badgeIcon" />
                <span>Mød holdet</span>
              </div>
              <h1 className="teamtitle">
                Teamet bag <span className="textGradient">Invert</span>
              </h1>
              <p className="teamSub">
                Vi er en gruppe dedikerede spillere og udviklere, der arbejder hårdt for at skabe den bedste RP-oplevelse.
              </p>
            </div>

          {loading ? (
            <div className="loadingGrid">
              {[1, 2, 3, 4].map(i => (
                <div key={i} className="card skeleton">
                  <div className="skelAvatar" />
                  <div className="skelText" />
                  <div className="skelText sm" />
                </div>
              ))}
            </div>
          ) : error ? (
            <div className="state error">
              <div className="stateTitle">Kunne ikke hente team</div>
              <div className="stateBody">{error}</div>
            </div>
          ) : groups.length === 0 ? (
            <div className="state">
              <div className="stateTitle">Ingen medlemmer fundet</div>
            </div>
          ) : (
            groups.map((g) => (
              <section key={g.heading} className="section">
                <h2 className="sectionTitle">
                  <span className="titleLine" />
                  {g.heading}
                  <span className="titleLine" />
                </h2>

                <div className="cards">
                  {g.members.map((m) => {
                    const color = roleColor(m.title)
                    return (
                    <article key={`${g.heading}-${m.id}`} className={`card ${color}`}>
                        <div className="cardInner">
                          <div className="avatarWrapper">
                              {m.avatarUrl ? (
                              <img className="avatar" src={m.avatarUrl} alt={m.name} loading="lazy" />
                              ) : (
                              <div className="avatarFallback">{initials(m.name)}</div>
                              )}
                              <div className={`statusDot ${color}`} />
                          </div>

                          <div className="info">
                            <div className="uName">{m.name}</div>
                            <div className={`roleBadge ${color}`}>
                              {getRoleIcon(m.title)}
                              <span>{m.title}</span>
                            </div>
                          </div>
                        </div>
                        <div className="cardGlow" />
                    </article>
                    )
                  })}
                </div>
              </section>
            ))
          )}
        </main>
        <Footer />
      </div>
    </>
  )
}

const styles = `
.teamPage {
  min-height: 100vh;
  position: relative;
  overflow-x: hidden;
  color: #fff;
  background: #030712;
}

.bg {
  position: fixed;
  inset: 0;
  background: 
    radial-gradient(circle at 20% 20%, rgba(96, 165, 250, 0.05), transparent 40%),
    radial-gradient(circle at 80% 80%, rgba(192, 132, 252, 0.05), transparent 40%);
  pointer-events: none;
}

.wrap {
  position: relative;
  max-width: 1200px;
  margin: 0 auto;
  padding: 120px 24px 90px;
  z-index: 1;
}

.hero {
  text-align: center;
  margin-bottom: 80px;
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

.badgeIcon { color: #60a5fa; }

.teamtitle {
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

.teamSub {
  font-size: 18px;
  color: rgba(255, 255, 255, 0.6);
  max-width: 600px;
  margin: 0 auto;
  line-height: 1.6;
}

.section { margin-bottom: 80px; }

.sectionTitle {
  display: flex;
  align-items: center;
  gap: 16px;
  font-size: 14px;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 0.1em;
  color: rgba(255, 255, 255, 0.4);
  margin-bottom: 32px;
}

.titleLine {
  flex: 1;
  height: 1px;
  background: rgba(255, 255, 255, 0.1);
}

.cards {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(240px, 1fr));
  gap: 20px;
}

.card {
  position: relative;
  background: rgba(17, 24, 39, 0.4);
  border: 1px solid rgba(255, 255, 255, 0.05);
  border-radius: 20px;
  padding: 24px;
  transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
  overflow: hidden;
  backdrop-filter: blur(10px);
}

.card:hover {
  transform: translateY(-4px);
  background: rgba(17, 24, 39, 0.6);
  border-color: rgba(255, 255, 255, 0.1);
  box-shadow: 0 20px 40px -10px rgba(0, 0, 0, 0.5);
}

.cardInner {
  position: relative;
  z-index: 2;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 16px;
}

.avatarWrapper {
  position: relative;
  width: 96px;
  height: 96px;
}

.avatar, .avatarFallback {
  width: 100%;
  height: 100%;
  border-radius: 50%;
  object-fit: cover;
  border: 2px solid rgba(255, 255, 255, 0.1);
}

.avatarFallback {
  background: rgba(255, 255, 255, 0.05);
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 24px;
  font-weight: 700;
  color: rgba(255, 255, 255, 0.5);
}

.statusDot {
  position: absolute;
  bottom: 4px;
  right: 4px;
  width: 16px;
  height: 16px;
  border-radius: 50%;
  border: 3px solid #0f131f;
}

.statusDot.green { background: #4ade80; box-shadow: 0 0 10px rgba(74, 222, 128, 0.5); }
.statusDot.blue { background: #60a5fa; box-shadow: 0 0 10px rgba(96, 165, 250, 0.5); }
.statusDot.purple { background: #c084fc; box-shadow: 0 0 10px rgba(192, 132, 252, 0.5); }
.statusDot.orange { background: #fb923c; box-shadow: 0 0 10px rgba(251, 146, 60, 0.5); }
.statusDot.gray { background: #9ca3af; }

.info {
  text-align: center;
  width: 100%;
}

.uName {
  font-size: 18px;
  font-weight: 700;
  color: #fff;
  margin-bottom: 8px;
}

.roleBadge {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 6px 12px;
  border-radius: 99px;
  font-size: 12px;
  font-weight: 600;
  background: rgba(255, 255, 255, 0.05);
  border: 1px solid rgba(255, 255, 255, 0.1);
  color: rgba(255, 255, 255, 0.8);
}

.roleBadge.green { color: #4ade80; background: rgba(74, 222, 128, 0.1); border-color: rgba(74, 222, 128, 0.2); }
.roleBadge.blue { color: #60a5fa; background: rgba(96, 165, 250, 0.1); border-color: rgba(96, 165, 250, 0.2); }
.roleBadge.purple { color: #c084fc; background: rgba(192, 132, 252, 0.1); border-color: rgba(192, 132, 252, 0.2); }
.roleBadge.orange { color: #fb923c; background: rgba(251, 146, 60, 0.1); border-color: rgba(251, 146, 60, 0.2); }

.cardGlow {
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  height: 100px;
  background: linear-gradient(180deg, rgba(255, 255, 255, 0.03), transparent);
  opacity: 0;
  transition: opacity 0.3s ease;
}

.card:hover .cardGlow { opacity: 1; }

.state {
  text-align: center;
  padding: 40px;
  background: rgba(255, 255, 255, 0.02);
  border-radius: 16px;
  border: 1px solid rgba(255, 255, 255, 0.05);
}

.state.error {
  border-color: rgba(248, 113, 113, 0.2);
  background: rgba(248, 113, 113, 0.05);
}

.stateTitle { font-weight: 700; margin-bottom: 8px; }
.stateBody { color: rgba(255, 255, 255, 0.6); }

.loadingGrid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(240px, 1fr));
  gap: 20px;
}

.skeleton {
  min-height: 200px;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 16px;
}

.skelAvatar {
  width: 96px;
  height: 96px;
  border-radius: 50%;
  background: rgba(255, 255, 255, 0.05);
  animation: pulse 1.5s infinite;
}

.skelText {
  width: 120px;
  height: 20px;
  border-radius: 4px;
  background: rgba(255, 255, 255, 0.05);
  animation: pulse 1.5s infinite;
}

.skelText.sm { width: 80px; }

@keyframes pulse {
  0% { opacity: 0.5; }
  50% { opacity: 0.8; }
  100% { opacity: 0.5; }
}

@keyframes fadeIn {
  from { opacity: 0; transform: translateY(20px); }
  to { opacity: 1; transform: translateY(0); }
}

@media (max-width: 600px) {
  .wrap { padding: 100px 16px 60px; }
  .cards { grid-template-columns: repeat(2, 1fr); gap: 12px; }
  .card { padding: 16px; }
  .avatarWrapper { width: 72px; height: 72px; }
}
`

