import { useEffect, useMemo, useState } from "react"
import { NavLink } from "react-router-dom"
import Header from "../../components/header"

type Me = {
  id: string
  username: string
  avatarUrl?: string | null
  roles?: string[]
  permissions?: string[]
  isAdmin?: boolean
  isManager?: boolean
} | null

export default function AdminPage() {
  const [me, setMe] = useState<Me>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const API_BASE = useMemo(() => {
    const raw = import.meta.env.VITE_API_BASE_URL
    return raw.replace(/\/$/, "")
  }, [])

  useEffect(() => {
    let active = true
    ;(async () => {
      try {
        const res = await fetch(`${API_BASE}/api/me`, { credentials: "include" })
        const data = await res.json().catch(() => null)
        if (!active) return
        if (!res.ok) {
          setError("Du er ikke logget ind")
          setLoading(false)
          return
        }
        setMe(data?.user || null)
        setLoading(false)
      } catch {
        setError("Kunne ikke hente bruger")
        setLoading(false)
      }
    })()
    return () => { active = false }
  }, [API_BASE])

  const perms = me?.permissions || []
  const canAccess = perms.includes("admin.access")
  const canRoles = perms.includes("admin.roles.manage")
  const canLogs = perms.includes("admin.logs.view")
  const canPlayers = !!me?.isManager

  return (
    <>
      <style>{styles}</style>
      <div className="page">
        <div className="bg-orb" />
        <Header />
        <main className="content">
          <div className="container adminLayout">
            <aside className="sidebar glass">
              <div className="sbTitle">Admin</div>
              {!loading && !canAccess && <div className="noAccess">Ingen adgang</div>}
              {canAccess && (
                <nav className="sbNav">
                  {canRoles && (
                    <NavLink to="/superadmin/roles" className={({ isActive }) => `sbLink ${isActive ? "active" : ""}`}>
                      <span className="sbIcon">🛡️</span> Roller & Adgange
                    </NavLink>
                  )}
                  {canLogs && (
                    <NavLink to="/superadmin/logs" className={({ isActive }) => `sbLink ${isActive ? "active" : ""}`}>
                      <span className="sbIcon">📜</span> Logs
                    </NavLink>
                  )}
                  {canPlayers && (
                    <NavLink to="/superadmin/rules" className={({ isActive }) => `sbLink ${isActive ? "active" : ""}`}>
                      <span className="sbIcon">📋</span> Regler
                    </NavLink>
                  )}
                </nav>
              )}
            </aside>
            <section className="mainPanel glass">
              {loading ? (
                <div className="state">
                  <div className="spinner"></div>
                  Indlæser...
                </div>
              ) : !canAccess ? (
                <div className="state error">Ingen adgang til dette område.</div>
              ) : (
                <div className="welcome">
                  <h1 className="title">
                    Admin <span className="accent">Panel</span>
                  </h1>
                  <p className="sub">Velkommen tilbage. Vælg et værktøj i menuen for at administrere serveren.</p>
                  
                  <div className="dashGrid">
                    <div className="dashCard">
                      <div className="dashIcon">👋</div>
                      <div className="dashLabel">Velkommen</div>
                      <div className="dashValue">{me?.username}</div>
                    </div>
                    <div className="dashCard">
                      <div className="dashIcon">⚡</div>
                      <div className="dashLabel">Status</div>
                      <div className="dashValue ok">Online</div>
                    </div>
                  </div>
                </div>
              )}
              {error && <div className="errorMsg">{error}</div>}
            </section>
          </div>
        </main>
      </div>
    </>
  )
}

const styles = `
:root {
  --bg: #030304;
  --card-bg: rgba(20, 20, 24, 0.6);
  --card-border: rgba(255, 255, 255, 0.08);
  --primary: #6366f1;
  --text-main: #ffffff;
  --text-muted: #a1a1aa;
}

.page {
  min-height: 100vh;
  background: var(--bg);
  color: var(--text-main);
  position: relative;
  overflow-x: hidden;
}

.bg-orb {
  position: fixed;
  top: -20vh;
  left: 50%;
  transform: translateX(-50%);
  width: 80vw;
  height: 60vh;
  background: radial-gradient(circle, rgba(99, 102, 241, 0.15) 0%, rgba(0,0,0,0) 70%);
  pointer-events: none;
  z-index: 0;
  filter: blur(60px);
}

.content {
  padding: 110px 24px 40px;
  position: relative;
  z-index: 1;
  animation: pageEnter 0.4s cubic-bezier(0.2, 0.8, 0.2, 1);
}

@keyframes pageEnter {
  from { opacity: 0; transform: translateY(10px); }
  to { opacity: 1; transform: translateY(0); }
}

.container {
  max-width: 1200px;
  margin: 0 auto;
}

.adminLayout {
  display: grid;
  grid-template-columns: 260px 1fr;
  gap: 24px;
}

.glass {
  background: var(--card-bg);
  border: 1px solid var(--card-border);
  backdrop-filter: blur(12px);
  border-radius: 20px;
}

.sidebar {
  padding: 24px;
  height: fit-content;
}

.sbTitle {
  font-size: 12px;
  font-weight: 700;
  letter-spacing: 0.1em;
  text-transform: uppercase;
  color: var(--text-muted);
  margin-bottom: 16px;
  padding-left: 12px;
}

.sbNav {
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.sbLink {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 12px 16px;
  border-radius: 12px;
  color: rgba(255,255,255,0.7);
  text-decoration: none;
  font-size: 14px;
  font-weight: 500;
  transition: all 0.2s;
  border: 1px solid transparent;
}

.sbLink:hover {
  background: rgba(255,255,255,0.04);
  color: #fff;
}

.sbLink.active {
  background: rgba(99, 102, 241, 0.1);
  color: #fff;
  border-color: rgba(99, 102, 241, 0.2);
}

.sbIcon { font-size: 16px; }

.mainPanel {
  padding: 32px;
  min-height: 500px;
}

.title {
  font-size: 32px;
  font-weight: 800;
  margin: 0 0 8px;
  letter-spacing: -0.02em;
}

.accent {
  background: linear-gradient(135deg, #fff 30%, #94a3b8 100%);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
}

.sub {
  font-size: 15px;
  color: var(--text-muted);
  margin-bottom: 32px;
}

.state {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  height: 300px;
  color: var(--text-muted);
  gap: 16px;
}

.spinner {
  width: 24px;
  height: 24px;
  border: 2px solid rgba(255,255,255,0.1);
  border-top-color: #fff;
  border-radius: 50%;
  animation: spin 1s linear infinite;
}

@keyframes spin { to { transform: rotate(360deg); } }

.dashGrid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
  gap: 16px;
}

.dashCard {
  padding: 20px;
  border-radius: 16px;
  background: rgba(255,255,255,0.03);
  border: 1px solid rgba(255,255,255,0.06);
}

.dashIcon { font-size: 24px; margin-bottom: 12px; }
.dashLabel { font-size: 12px; color: var(--text-muted); text-transform: uppercase; font-weight: 600; letter-spacing: 0.05em; }
.dashValue { font-size: 18px; color: #fff; font-weight: 700; margin-top: 4px; }
.dashValue.ok { color: #4ade80; }

.errorMsg {
  margin-top: 20px;
  padding: 12px;
  background: rgba(239, 68, 68, 0.1);
  border: 1px solid rgba(239, 68, 68, 0.2);
  color: #fca5a5;
  border-radius: 8px;
  font-size: 14px;
}

@media (max-width: 900px) {
  .adminLayout { grid-template-columns: 1fr; }
}
`
