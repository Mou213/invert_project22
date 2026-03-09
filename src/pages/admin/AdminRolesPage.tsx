import { useEffect, useMemo, useState } from "react"
import Header from "../../components/header"
import { NavLink } from "react-router-dom"

type Role = { id: string; name: string }

const ALL_PERMS = [
  'admin.access',
  'admin.roles.manage',
  'admin.logs.view',
  'admin.players.view',
  'admin.players.support',
  'admin.players.kick',
  'admin.players.ban',
  'admin.players.give',
]

export default function AdminRolesPage() {
  const [roles, setRoles] = useState<Role[]>([])
  const [mapping, setMapping] = useState<Record<string, string[]>>({})
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [busyRole, setBusyRole] = useState<string | null>(null)

  const API_BASE = useMemo(() => {
    const raw = import.meta.env.VITE_API_BASE_URL
    return raw.replace(/\/$/, "")
  }, [])

  async function loadData() {
    setLoading(true)
    try {
      const [r1, r2] = await Promise.all([
        fetch(`${API_BASE}/api/admin/roles`, { credentials: "include" }),
        fetch(`${API_BASE}/api/admin/roles/permissions`, { credentials: "include" }),
      ])
      const d1 = await r1.json().catch(() => null)
      const d2 = await r2.json().catch(() => null)
      if (!r1.ok) { setError(d1?.error || "Kunne ikke hente roller"); setLoading(false); return }
      if (!r2.ok) { setError(d2?.error || "Kunne ikke hente permissions"); setLoading(false); return }
      setRoles(Array.isArray(d1?.roles) ? d1.roles : [])
      setMapping(d2?.mapping || {})
      setLoading(false)
    } catch {
      setError("Fejl under indlæsning")
      setLoading(false)
    }
  }

  useEffect(() => { loadData() }, [API_BASE])

  function isChecked(roleId: string, perm: string) {
    const arr = mapping[roleId] || []
    return arr.includes(perm)
  }

  function toggle(roleId: string, perm: string) {
    setMapping((prev) => {
      const arr = prev[roleId] ? [...prev[roleId]] : []
      const idx = arr.indexOf(perm)
      if (idx >= 0) arr.splice(idx, 1)
      else arr.push(perm)
      return { ...prev, [roleId]: arr }
    })
  }

  async function save(roleId: string) {
    setBusyRole(roleId)
    try {
      const res = await fetch(`${API_BASE}/api/admin/roles/${roleId}/permissions`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ permissions: mapping[roleId] || [] }),
      })
      const data = await res.json().catch(() => null)
      if (!res.ok) { setError(data?.error || "Kunne ikke gemme"); setBusyRole(null); return }
      setBusyRole(null)
    } catch {
      setError("Kunne ikke gemme")
      setBusyRole(null)
    }
  }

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
              <nav className="sbNav">
                <NavLink to="/superadmin/roles" className={({ isActive }) => `sbLink ${isActive ? "active" : ""}`}>
                  <span className="sbIcon">🛡️</span> Roller & Adgange
                </NavLink>
                <NavLink to="/superadmin/logs" className={({ isActive }) => `sbLink ${isActive ? "active" : ""}`}>
                  <span className="sbIcon">📜</span> Logs
                </NavLink>
                <NavLink to="/superadmin/rules" className={({ isActive }) => `sbLink ${isActive ? "active" : ""}`}>
                  <span className="sbIcon">📋</span> Regler
                </NavLink>
              </nav>
            </aside>
            <section className="mainPanel glass">
              <div className="panelHead">
                <div>
                  <h1 className="title">Roller & Adgange</h1>
                  <p className="sub">Administrer tilladelser for forskellige roller.</p>
                </div>
              </div>

              {loading ? (
                <div className="state">
                  <div className="spinner"></div>
                  Indlæser roller...
                </div>
              ) : error ? (
                <div className="errorMsg">{error}</div>
              ) : (
                <div className="roleGrid">
                  {roles.map((r) => (
                    <div key={r.id} className="roleCard">
                      <div className="roleTop">
                        <div className="roleName">{r.name}</div>
                        <button className="miniBtn" disabled={busyRole === r.id} onClick={() => save(r.id)}>
                          {busyRole === r.id ? "Gemmer..." : "Gem ændringer"}
                        </button>
                      </div>
                      <div className="permGrid">
                        {ALL_PERMS.map((p) => (
                          <label key={p} className={`permItem ${isChecked(r.id, p) ? "on" : "off"}`}>
                            <input
                              type="checkbox"
                              checked={isChecked(r.id, p)}
                              onChange={() => toggle(r.id, p)}
                            />
                            <span>{p}</span>
                          </label>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              )}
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

.panelHead {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  margin-bottom: 24px;
}

.title {
  font-size: 28px;
  font-weight: 800;
  margin: 0 0 4px;
  letter-spacing: -0.02em;
}

.sub {
  font-size: 14px;
  color: var(--text-muted);
}

.miniBtn {
  padding: 8px 16px;
  border-radius: 10px;
  background: rgba(255,255,255,0.08);
  color: #fff;
  border: 1px solid rgba(255,255,255,0.1);
  font-size: 13px;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.2s;
}
.miniBtn:hover:not(:disabled) {
  background: rgba(255,255,255,0.12);
  border-color: rgba(255,255,255,0.2);
}
.miniBtn:disabled { opacity: 0.5; cursor: not-allowed; }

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

.errorMsg {
  padding: 12px;
  background: rgba(239, 68, 68, 0.1);
  border: 1px solid rgba(239, 68, 68, 0.2);
  color: #fca5a5;
  border-radius: 8px;
  font-size: 14px;
}

.roleGrid {
  display: grid;
  gap: 16px;
}

.roleCard {
  border: 1px solid rgba(255,255,255,0.08);
  border-radius: 16px;
  padding: 20px;
  background: rgba(255,255,255,0.02);
  transition: all 0.2s;
}
.roleCard:hover {
  background: rgba(255,255,255,0.04);
  border-color: rgba(255,255,255,0.12);
}

.roleTop {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 16px;
  padding-bottom: 16px;
  border-bottom: 1px solid rgba(255,255,255,0.06);
}

.roleName {
  font-size: 18px;
  color: #fff;
  font-weight: 700;
}

.permGrid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(240px, 1fr));
  gap: 10px;
}

.permItem {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 10px 14px;
  border-radius: 10px;
  border: 1px solid rgba(255,255,255,0.08);
  cursor: pointer;
  transition: all 0.2s;
  user-select: none;
}

.permItem:hover {
  background: rgba(255,255,255,0.04);
}

.permItem.on {
  background: rgba(99, 102, 241, 0.1);
  border-color: rgba(99, 102, 241, 0.3);
  color: #fff;
}

.permItem.off {
  background: rgba(255,255,255,0.02);
  color: var(--text-muted);
}

.permItem input {
  cursor: pointer;
  accent-color: var(--primary);
}

@media (max-width: 900px) {
  .adminLayout { grid-template-columns: 1fr; }
}
`
