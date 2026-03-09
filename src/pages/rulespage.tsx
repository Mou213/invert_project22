import Header from "../components/header"
import Footer from "../components/footer"
import { useMemo, useState, useEffect } from "react"
import type { ReactNode } from "react"
import { useNavigate } from "react-router-dom"
import { Search, AlertCircle, Shield, Gavel, FileText, Scale, Users, Car, Briefcase, Zap, Edit3 } from "lucide-react"

type RuleItem = { id: string; text: ReactNode }
type RuleSection = { title: string; items: RuleItem[]; lead?: string }
type RuleSet = {
  id: string
  title: string
  subtitle?: string
  icon?: ReactNode
  intro?: string[]
  callouts?: { title: string; text: string }[]
  sections: RuleSection[]
}

const iconMap: Record<string, ReactNode> = {
  Zap: <Zap />,
  Scale: <Scale />,
  FileText: <FileText />,
  Users: <Users />,
  Gavel: <Gavel />,
  Car: <Car />,
  Briefcase: <Briefcase />,
  Shield: <Shield />,
}


export default function RulesPage() {
  const [query, setQuery] = useState("")
  const [ruleSets, setRuleSets] = useState<RuleSet[]>([])
  const [loading, setLoading] = useState(true)
  const [isDeveloper, setIsDeveloper] = useState(false)
  const navigate = useNavigate()

  const API_BASE = useMemo(() => {
    const raw = import.meta.env.VITE_API_BASE_URL
    return raw.replace(/\/$/, "")
  }, [])

  useEffect(() => {
    // Check if user is developer
    fetch(`${API_BASE}/api/me`, { credentials: "include" })
      .then(res => res.json())
      .then(data => {
        if (data?.user?.isDeveloper) {
          setIsDeveloper(true)
        }
      })
      .catch(() => {})

    // Load rules
    fetch(`${API_BASE}/api/rules`)
      .then(res => res.json())
      .then(data => {
        if (data.ruleSets) {
          // Map icon strings to React components
          const mapped = data.ruleSets.map((set: any) => ({
            ...set,
            icon: set.icon ? iconMap[set.icon] || <Shield /> : <Shield />
          }))
          setRuleSets(mapped)
        }
        setLoading(false)
      })
      .catch(() => setLoading(false))
  }, [API_BASE])

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase()
    if (!q) return ruleSets
    return ruleSets.map((set) => {
      const sections = (set.sections || []).map((sec) => {
        const items = sec.items.filter((it) => {
          const t = typeof it.text === "string" ? it.text : ""
          return `${it.id} ${t}`.toLowerCase().includes(q)
        })
        return { ...sec, items }
      }).filter((s) => s.items.length > 0)
      return { ...set, sections }
    }).filter((s) => (s.sections || []).length > 0)
  }, [query, ruleSets])

  if (loading) {
    return (
      <>
        <style>{styles}</style>
        <div className="page">
          <div className="bg" />
          <Header />
          <main className="content">
            <div className="container">
              <div style={{ textAlign: 'center', padding: '100px 0', color: 'rgba(255,255,255,0.5)' }}>
                Indlæser regler...
              </div>
            </div>
          </main>
          <Footer />
        </div>
      </>
    )
  }

  return (
    <>
      <style>{styles}</style>

      <div className="page" id="top">
        <div className="bg" />
        <Header />

        <main className="content">
          <div className="container">
            <div className="hero">
              <div className="badge">
                <Scale size={16} className="badgeIcon" />
                <span>Regelsæt 2026</span>
              </div>
              <h1 className="heroTitle">
                Server <span className="textGradient">Regler</span>
              </h1>
              <p className="heroSub">
                Klare rammer skaber den bedste RP. Brug søgefeltet eller hop direkte til en sektion.
              </p>
              {isDeveloper && (
                <button className="editBtn" onClick={() => navigate('/admin/rules')}>
                  <Edit3 size={18} />
                  Rediger Regler
                </button>
              )}
            </div>

            <div className="toolbar">
              <div className="searchBox">
                <Search className="searchIcon" />
                <input
                  className="search"
                  placeholder="Søg efter regler eller ID…"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                />
              </div>
            </div>

            <div className="rulesGrid">
              {(query ? filtered : ruleSets).map((set) => {
                if (!set.title) return null
                return (
                  <section key={set.id} id={set.id} className="ruleBlock">
                    <div className="blockHeader">
                      <div className="blockIcon">{set.icon || <Shield />}</div>
                      <div>
                        <h2 className="blockTitle">{set.title}</h2>
                        {set.subtitle && <p className="blockSub">{set.subtitle}</p>}
                      </div>
                    </div>

                    {set.intro?.length ? (
                      <div className="panel intro">
                        {set.intro.map((p, idx) => (
                          <p key={idx}>{p}</p>
                        ))}
                      </div>
                    ) : null}

                    {set.callouts?.length ? (
                      <div className="callouts">
                        {set.callouts.map((c, idx) => (
                          <div className="callout" key={idx}>
                            <div className="calloutTitle">{c.title}</div>
                            <p className="calloutText">{c.text}</p>
                          </div>
                        ))}
                      </div>
                    ) : null}

                    {set.sections?.map((sec, idx) => (
                      <div key={idx} className="ruleGroup">
                        <div className="groupHead">
                          <h3 className="groupTitle">{sec.title}</h3>
                          {sec.lead && <p className="groupLead">{sec.lead}</p>}
                        </div>

                        <div className="rulesList">
                          {sec.items.map((it) => (
                            <div className="ruleItem" key={it.id}>
                              <span className="ruleId">{it.id}</span>
                              <div className="ruleContent">{it.text}</div>
                            </div>
                          ))}
                        </div>
                      </div>
                    ))}
                  </section>
                )
              })}
            </div>

            <div className="note">
              <div className="noteHeader">
                <AlertCircle size={16} />
                <span>Vigtigt</span>
              </div>
              <p className="noteText">
                Reglerne kan opdateres løbende. Ved deltagelse på serveren accepterer du de gældende regler.
                Ukendskab til reglerne fritager ikke for straf.
              </p>
            </div>

          </div>
        </main>

        <Footer />
      </div>
    </>
  )
}

const styles = `
@keyframes fadeIn { from { opacity: 0; transform: translateY(20px); } to { opacity: 1; transform: translateY(0); } }
@keyframes shimmer { 0% { transform: translateX(-100%); } 100% { transform: translateX(100%); } }
@keyframes float { 0%, 100% { transform: translateY(0px); } 50% { transform: translateY(-10px); } }
@keyframes glow { 0%, 100% { box-shadow: 0 0 20px rgba(99, 102, 241, 0.3); } 50% { box-shadow: 0 0 40px rgba(99, 102, 241, 0.6); } }
@keyframes slideIn { from { opacity: 0; transform: translateX(-30px); } to { opacity: 1; transform: translateX(0); } }

.page {
  min-height: 100vh;
  width: 100%;
  background: #030304;
  color: white;
  position: relative;
  overflow-x: hidden;
}

.bg {
  position: fixed;
  inset: 0;
  background: 
    radial-gradient(circle at 80% 20%, rgba(99, 102, 241, 0.1), transparent 50%),
    radial-gradient(circle at 20% 80%, rgba(139, 92, 246, 0.08), transparent 50%);
  pointer-events: none;
  filter: blur(60px);
}

.content { 
  padding-top: 140px; 
  padding-bottom: 100px; 
  position: relative; 
  z-index: 1; 
}
.container { width: min(1100px, calc(100% - 48px)); margin: 0 auto; }

.hero { 
  text-align: center; 
  margin-bottom: 60px; 
  animation: fadeIn 0.6s ease-out; 
}

.badge {
  display: inline-flex;
  align-items: center;
  gap: 10px;
  padding: 10px 20px;
  background: rgba(99, 102, 241, 0.15);
  border: 1.5px solid rgba(99, 102, 241, 0.3);
  border-radius: 99px;
  font-size: 12px;
  font-weight: 700;
  color: #c7d2fe;
  margin-bottom: 28px;
  backdrop-filter: blur(10px);
  text-transform: uppercase;
  letter-spacing: 0.08em;
  box-shadow: 0 0 20px rgba(99, 102, 241, 0.2);
}

.badgeIcon { 
  color: #a5b4fc;
}

.heroTitle {
  margin: 0 0 24px;
  font-size: clamp(48px, 6vw, 80px);
  font-weight: 900;
  letter-spacing: -0.04em;
  line-height: 1;
  text-shadow: 0 0 60px rgba(99, 102, 241, 0.3);
}

.textGradient {
  background: linear-gradient(135deg, #c7d2fe 0%, #a5b4fc 30%, #6366f1 100%);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  position: relative;
  display: inline-block;
}
.textGradient::after {
  content: "";
  position: absolute;
  bottom: -8px;
  left: 0;
  right: 0;
  height: 3px;
  background: linear-gradient(90deg, transparent, #6366f1, transparent);
  border-radius: 2px;
}

.heroSub {
  margin: 0 auto;
  max-width: 680px;
  font-size: 19px;
  color: rgba(255, 255, 255, 0.6);
  line-height: 1.7;
  font-weight: 400;
}

.editBtn {
  display: inline-flex;
  align-items: center;
  gap: 10px;
  margin-top: 32px;
  padding: 14px 28px;
  background: rgba(99, 102, 241, 0.15);
  border: 1.5px solid rgba(99, 102, 241, 0.3);
  border-radius: 16px;
  color: #c7d2fe;
  font-size: 15px;
  font-weight: 700;
  cursor: pointer;
  transition: all 0.3s ease;
  backdrop-filter: blur(10px);
  box-shadow: 0 0 20px rgba(99, 102, 241, 0.2);
}

.editBtn:hover {
  background: rgba(99, 102, 241, 0.25);
  border-color: rgba(99, 102, 241, 0.5);
  transform: translateY(-2px);
  box-shadow: 0 8px 30px rgba(99, 102, 241, 0.3);
  color: #e0e7ff;
}

.editBtn:active {
  transform: translateY(0);
}

.toolbar {
  margin-bottom: 70px;
  display: flex;
  justify-content: center;
}

.searchBox {
  display: flex;
  align-items: center;
  gap: 16px;
  background: rgba(15, 15, 20, 0.8);
  border: 1.5px solid rgba(255, 255, 255, 0.1);
  border-radius: 20px;
  padding: 16px 24px;
  width: min(650px, 100%);
  backdrop-filter: blur(20px);
  transition: all 0.3s ease;
  box-shadow: 0 10px 30px rgba(0,0,0,0.3);
}

.searchBox:focus-within {
  border-color: rgba(99, 102, 241, 0.4);
  box-shadow: 0 0 30px rgba(99, 102, 241, 0.2), 0 15px 40px rgba(0,0,0,0.4);
  transform: translateY(-2px);
}

.searchIcon { 
  width: 22px; 
  height: 22px; 
  color: rgba(255, 255, 255, 0.4);
  flex-shrink: 0;
  transition: color 0.3s;
}
.searchBox:focus-within .searchIcon { color: #a5b4fc; }

.search {
  flex: 1;
  background: transparent;
  border: none;
  color: #fff;
  font-size: 16px;
  outline: none;
  font-weight: 500;
}

.search::placeholder { 
  color: rgba(255, 255, 255, 0.3);
  font-weight: 400;
}

.ruleBlock {
  background: rgba(15, 15, 20, 0.8);
  border: 1.5px solid rgba(255, 255, 255, 0.08);
  border-radius: 32px;
  padding: 40px;
  margin-bottom: 40px;
  backdrop-filter: blur(20px);
  box-shadow: 0 20px 40px -15px rgba(0,0,0,0.5);
  transition: all 0.3s ease;
}

.ruleBlock:hover {
  border-color: rgba(255, 255, 255, 0.12);
  box-shadow: 0 30px 60px -15px rgba(0,0,0,0.6);
  transform: translateY(-4px);
}

.blockHeader {
  display: flex;
  align-items: flex-start;
  gap: 24px;
  margin-bottom: 32px;
}

.blockIcon {
  width: 64px;
  height: 64px;
  border-radius: 20px;
  background: rgba(99, 102, 241, 0.12);
  border: 2px solid rgba(99, 102, 241, 0.3);
  display: flex;
  align-items: center;
  justify-content: center;
  color: #a5b4fc;
  flex-shrink: 0;
  transition: all 0.3s ease;
  box-shadow: 0 0 20px rgba(99, 102, 241, 0.2);
}

.ruleBlock:hover .blockIcon {
  transform: scale(1.05);
  box-shadow: 0 0 30px rgba(99, 102, 241, 0.3);
}

.blockTitle {
  font-size: 32px;
  font-weight: 900;
  margin: 0 0 8px;
  color: #fff;
  letter-spacing: -0.03em;
  line-height: 1.1;
}

.blockSub {
  font-size: 16px;
  color: rgba(255, 255, 255, 0.55);
  margin: 0;
  line-height: 1.5;
}

.panel.intro {
  background: rgba(99, 102, 241, 0.08);
  border: 1.5px solid rgba(99, 102, 241, 0.2);
  border-radius: 20px;
  padding: 28px;
  margin-bottom: 32px;
  font-size: 15px;
  line-height: 1.8;
  color: rgba(255, 255, 255, 0.75);
  box-shadow: 0 0 20px rgba(99, 102, 241, 0.1);
}

.panel.intro p {
  margin: 0 0 16px;
}
.panel.intro p:last-child { margin-bottom: 0; }

.callouts {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(220px, 1fr));
  gap: 20px;
  margin-bottom: 32px;
}

.callout {
  background: rgba(99, 102, 241, 0.1);
  border: 1.5px solid rgba(99, 102, 241, 0.25);
  border-radius: 18px;
  padding: 24px;
  transition: all 0.3s ease;
  box-shadow: 0 0 15px rgba(99, 102, 241, 0.1);
}

.callout:hover {
  background: rgba(99, 102, 241, 0.15);
  border-color: rgba(99, 102, 241, 0.4);
  transform: translateY(-4px);
  box-shadow: 0 8px 25px rgba(99, 102, 241, 0.2);
}

.calloutTitle {
  font-size: 11px;
  font-weight: 800;
  text-transform: uppercase;
  letter-spacing: 0.1em;
  color: #c7d2fe;
  margin-bottom: 10px;
}

.calloutText {
  font-size: 14px;
  color: #e0e7ff;
  line-height: 1.6;
  margin: 0;
}

.ruleGroup {
  margin-top: 40px;
}

.groupHead {
  margin-bottom: 20px;
  padding-bottom: 20px;
  border-bottom: 1px solid rgba(255, 255, 255, 0.1);
  position: relative;
}
.groupHead::after {
  content: "";
  position: absolute;
  bottom: -1px;
  left: 0;
  width: 80px;
  height: 2px;
  background: linear-gradient(90deg, #6366f1, transparent);
  border-radius: 2px;
}

.groupTitle {
  font-size: 22px;
  font-weight: 800;
  color: #fff;
  margin: 0;
  letter-spacing: -0.02em;
}

.groupLead {
  font-size: 14px;
  color: rgba(255, 255, 255, 0.5);
  margin: 8px 0 0;
  line-height: 1.6;
}

.rulesList {
  display: grid;
  gap: 14px;
}

.ruleItem {
  display: grid;
  grid-template-columns: 70px 1fr;
  gap: 24px;
  padding: 20px;
  background: rgba(255, 255, 255, 0.03);
  border-radius: 16px;
  border: 1.5px solid rgba(255, 255, 255, 0.05);
  transition: all 0.2s ease;
}

.ruleItem:hover {
  background: rgba(255, 255, 255, 0.05);
  border-color: rgba(99, 102, 241, 0.3);
  transform: translateX(4px);
}

.ruleId {
  font-family: 'JetBrains Mono', 'Courier New', monospace;
  font-size: 13px;
  font-weight: 700;
  color: rgba(99, 102, 241, 0.7);
  padding: 6px 12px;
  background: rgba(99, 102, 241, 0.1);
  border: 1px solid rgba(99, 102, 241, 0.2);
  border-radius: 8px;
  display: inline-block;
  text-align: center;
  transition: all 0.2s;
}

.ruleItem:hover .ruleId {
  background: rgba(99, 102, 241, 0.15);
  border-color: rgba(99, 102, 241, 0.3);
  color: #a5b4fc;
}

.ruleContent {
  font-size: 15px;
  line-height: 1.7;
  color: rgba(255, 255, 255, 0.85);
}
.ruleContent b {
  color: #fff;
  font-weight: 700;
}

.note {
  margin-top: 60px;
  background: rgba(245, 158, 11, 0.12);
  border: 1.5px solid rgba(245, 158, 11, 0.3);
  border-radius: 24px;
  padding: 32px;
  box-shadow: 0 0 30px rgba(245, 158, 11, 0.15);
}

.noteHeader {
  display: flex;
  align-items: center;
  gap: 12px;
  color: #fcd34d;
  font-weight: 800;
  font-size: 16px;
  margin-bottom: 12px;
  text-transform: uppercase;
  letter-spacing: 0.05em;
}

.noteText {
  color: #fde68a;
  font-size: 15px;
  line-height: 1.7;
  margin: 0;
}

@media (max-width: 768px) {
  .heroTitle { font-size: 40px; }
  .blockHeader { flex-direction: column; gap: 20px; }
  .ruleItem { 
    grid-template-columns: 1fr; 
    gap: 12px; 
  }
  .ruleId { 
    font-size: 12px;
    width: fit-content;
  }
  .callouts { grid-template-columns: 1fr; }
  .content { padding-top: 120px; }
}
`

