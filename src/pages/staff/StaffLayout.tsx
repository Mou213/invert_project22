import { useEffect, useMemo, useState } from "react"
import { NavLink, Outlet } from "react-router-dom"
import Header from "../../components/header"
import {
  LayoutDashboard,
  FileText,
  ScrollText,
  Settings,
  Activity,
  ShieldAlert,
  ChevronRight,
  Shield,
  Bell,
  Dot
} from "lucide-react"

export default function StaffLayout() {
  const [pendingCount, setPendingCount] = useState(0)
  const [sysActive, setSysActive] = useState(false)
  const [user, setUser] = useState<any>(null)

  const API_BASE = useMemo(() => {
    const raw = import.meta.env.VITE_API_BASE_URL || ""
    return raw.replace(/\/$/, "")
  }, [])

  useEffect(() => {
    fetch(`${API_BASE}/api/admin/applications`, { credentials: "include" })
      .then(r => r.json())
      .then(d => {
        if (d?.items) {
          setPendingCount(d.items.filter((i: any) => i.status === "pending").length)
        }
      })
      .catch(() => {})

    fetch(`${API_BASE}/api/system/incident`)
      .then(r => r.json())
      .then(d => { if (d?.status) setSysActive(d.status.active) })
      .catch(() => {})

    fetch(`${API_BASE}/api/me`, { credentials: "include" })
      .then(r => r.json())
      .then(d => { if (d?.user) setUser(d.user) })
      .catch(() => {})
  }, [API_BASE])

  return (
    <>
      <style>{styles}</style>
      <div className="sl-page">
        <div className="sl-orb1" />
        <div className="sl-orb2" />
        <div className="sl-orb3" />
        <Header />
        <main className="sl-content">
          <div className="sl-container sl-layout">
            <aside className="sl-sidebar">
              <div className="sl-brand">
                <div className="sl-brand-icon">
                  <Shield size={22} />
                </div>
                <div className="sl-brand-text">
                  <div className="sl-brand-name">Staff Panel</div>
                  <div className="sl-brand-sub">Management System</div>
                </div>
                {sysActive && (
                  <div className="sl-alert-dot" title="Aktiv system incident">
                    <Bell size={14} />
                  </div>
                )}
              </div>

              <nav className="sl-nav">
                <div className="sl-nav-section">
                  <div className="sl-nav-label">Oversigt</div>
                  <NavLink to="/admin" end className={({ isActive }) => `sl-link ${isActive ? "active" : ""}`}>
                    <span className="sl-link-icon"><LayoutDashboard size={17} /></span>
                    <span className="sl-link-text">Dashboard</span>
                    <ChevronRight size={13} className="sl-link-arrow" />
                  </NavLink>
                </div>

                <div className="sl-nav-section">
                  <div className="sl-nav-label">Ansøgninger</div>
                  <NavLink to="/admin/applications" className={({ isActive }) => `sl-link ${isActive ? "active" : ""}`}>
                    <span className="sl-link-icon"><FileText size={17} /></span>
                    <span className="sl-link-text">Alle Ansøgninger</span>
                    {pendingCount > 0 && <span className="sl-badge">{pendingCount}</span>}
                    <ChevronRight size={13} className="sl-link-arrow" />
                  </NavLink>
                  <NavLink to="/admin/config" className={({ isActive }) => `sl-link ${isActive ? "active" : ""}`}>
                    <span className="sl-link-icon"><Settings size={17} /></span>
                    <span className="sl-link-text">Konfiguration</span>
                    <ChevronRight size={13} className="sl-link-arrow" />
                  </NavLink>
                </div>

                <div className="sl-nav-section">
                  <div className="sl-nav-label">System</div>
                  <NavLink to="/admin/status" className={({ isActive }) => `sl-link ${isActive ? "active" : ""}`}>
                    <span className="sl-link-icon"><Activity size={17} /></span>
                    <span className="sl-link-text">Status & Incidents</span>
                    {sysActive && <span className="sl-badge danger"><Dot size={14} />Live</span>}
                    <ChevronRight size={13} className="sl-link-arrow" />
                  </NavLink>
                  <NavLink to="/admin/logs" className={({ isActive }) => `sl-link ${isActive ? "active" : ""}`}>
                    <span className="sl-link-icon"><ScrollText size={17} /></span>
                    <span className="sl-link-text">Audit Logs</span>
                    <ChevronRight size={13} className="sl-link-arrow" />
                  </NavLink>
                </div>
              </nav>

              <div className="sl-sidebar-footer">
                {user && (
                  <div className="sl-user-card">
                    {user.avatar ? (
                      <img
                        src={`https://cdn.discordapp.com/avatars/${user.discord_id}/${user.avatar}.png?size=64`}
                        alt={user.username}
                        className="sl-user-avatar"
                      />
                    ) : (
                      <div className="sl-user-avatar-placeholder">
                        {(user.username || "S")[0].toUpperCase()}
                      </div>
                    )}
                    <div className="sl-user-info">
                      <div className="sl-user-name">{user.username}</div>
                      <div className="sl-user-role">
                        <ShieldAlert size={11} />
                        {user.role || "Staff"}
                      </div>
                    </div>
                  </div>
                )}
                <div className="sl-sys-status">
                  <div className={`sl-status-dot ${sysActive ? "danger" : "ok"}`} />
                  <span>{sysActive ? "Aktiv Incident" : "Alle Systemer OK"}</span>
                </div>
              </div>
            </aside>

            <section className="sl-main">
              <Outlet />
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
  --card-bg: rgba(15,15,20,0.5);
  --card-border: rgba(255,255,255,0.06);
  --primary: #6366f1;
  --primary-glow: rgba(99,102,241,0.2);
  --text-main: #ffffff;
  --text-muted: #94a3b8;
}

.sl-page {
  min-height: 100vh;
  background: var(--bg);
  color: var(--text-main);
  position: relative;
  overflow-x: hidden;
  font-family: 'Inter', sans-serif;
}

.sl-orb1 {
  position: fixed; top: -15vh; left: 15%; width: 55vw; height: 55vh;
  background: radial-gradient(circle, rgba(99,102,241,0.07) 0%, transparent 70%);
  pointer-events: none; z-index: 0; filter: blur(80px);
  animation: slFloat 22s infinite ease-in-out;
}
.sl-orb2 {
  position: fixed; bottom: -15vh; right: 5%; width: 45vw; height: 45vh;
  background: radial-gradient(circle, rgba(168,85,247,0.05) 0%, transparent 70%);
  pointer-events: none; z-index: 0; filter: blur(60px);
  animation: slFloat 28s infinite ease-in-out reverse;
}
.sl-orb3 {
  position: fixed; top: 40%; left: -10%; width: 30vw; height: 40vh;
  background: radial-gradient(circle, rgba(59,130,246,0.04) 0%, transparent 70%);
  pointer-events: none; z-index: 0; filter: blur(60px);
  animation: slFloat 35s infinite ease-in-out;
}

@keyframes slFloat {
  0%, 100% { transform: translate(0,0) scale(1); }
  50% { transform: translate(15px,15px) scale(1.05); }
}

.sl-content {
  padding: 110px 20px 40px;
  position: relative; z-index: 1;
}

.sl-container { max-width: 1500px; margin: 0 auto; }

.sl-layout {
  display: grid;
  grid-template-columns: 265px 1fr;
  gap: 24px;
  align-items: start;
}

.sl-sidebar {
  position: sticky;
  top: 110px;
  background: rgba(10,10,16,0.75);
  border: 1px solid rgba(255,255,255,0.07);
  border-radius: 22px;
  padding: 20px;
  backdrop-filter: blur(24px);
  display: flex;
  flex-direction: column;
  box-shadow: 0 24px 48px -12px rgba(0,0,0,0.4);
}

.sl-brand {
  display: flex; align-items: center; gap: 12px;
  padding-bottom: 18px;
  border-bottom: 1px solid rgba(255,255,255,0.06);
  margin-bottom: 16px;
}
.sl-brand-icon {
  width: 40px; height: 40px; border-radius: 12px; flex-shrink: 0;
  background: linear-gradient(135deg, rgba(99,102,241,0.25), rgba(99,102,241,0.08));
  border: 1px solid rgba(99,102,241,0.25);
  display: flex; align-items: center; justify-content: center; color: #a5b4fc;
  box-shadow: 0 4px 12px rgba(99,102,241,0.15);
}
.sl-brand-text { flex: 1; min-width: 0; }
.sl-brand-name { font-weight: 800; font-size: 15px; letter-spacing: -0.02em; }
.sl-brand-sub { font-size: 11px; color: var(--text-muted); margin-top: 1px; }

.sl-alert-dot {
  width: 28px; height: 28px; border-radius: 8px; flex-shrink: 0;
  background: rgba(239,68,68,0.15); border: 1px solid rgba(239,68,68,0.3);
  display: flex; align-items: center; justify-content: center; color: #f87171;
  animation: slPulse 2s infinite;
}
@keyframes slPulse { 0%,100%{opacity:1} 50%{opacity:0.5} }

.sl-nav { display: flex; flex-direction: column; gap: 2px; flex: 1; }
.sl-nav-section { }
.sl-nav-label {
  font-size: 10px; font-weight: 700; color: rgba(255,255,255,0.22);
  text-transform: uppercase; letter-spacing: 0.1em;
  padding: 14px 10px 6px;
}

.sl-link {
  display: flex; align-items: center; gap: 10px;
  padding: 10px 12px;
  border-radius: 11px;
  color: var(--text-muted);
  text-decoration: none;
  font-size: 13.5px; font-weight: 500;
  transition: all 0.2s cubic-bezier(0.2,0.8,0.2,1);
  border: 1px solid transparent;
}
.sl-link:hover {
  background: rgba(255,255,255,0.04);
  color: rgba(255,255,255,0.9);
  transform: translateX(3px);
}
.sl-link.active {
  background: linear-gradient(90deg, rgba(99,102,241,0.14), rgba(99,102,241,0.05));
  color: #c7d2fe;
  border-color: rgba(99,102,241,0.2);
}
.sl-link.active .sl-link-icon { color: #818cf8; }
.sl-link-icon { display: flex; align-items: center; flex-shrink: 0; }
.sl-link-text { flex: 1; min-width: 0; }

.sl-link-arrow {
  opacity: 0; transform: translateX(-6px); transition: all 0.2s; flex-shrink: 0;
}
.sl-link.active .sl-link-arrow, .sl-link:hover .sl-link-arrow {
  opacity: 0.4; transform: translateX(0);
}

.sl-badge {
  background: rgba(99,102,241,0.18); color: #a5b4fc;
  border: 1px solid rgba(99,102,241,0.3);
  font-size: 10px; font-weight: 700; padding: 2px 7px;
  border-radius: 20px; flex-shrink: 0;
}
.sl-badge.danger {
  background: rgba(239,68,68,0.12); color: #fca5a5;
  border-color: rgba(239,68,68,0.25);
  display: flex; align-items: center; gap: 2px;
  animation: slPulse 2s infinite;
}

.sl-sidebar-footer {
  margin-top: 16px; padding-top: 16px;
  border-top: 1px solid rgba(255,255,255,0.06);
  display: flex; flex-direction: column; gap: 10px;
}

.sl-user-card {
  display: flex; align-items: center; gap: 10px;
  padding: 10px 12px;
  background: rgba(255,255,255,0.03);
  border: 1px solid rgba(255,255,255,0.06);
  border-radius: 13px;
}
.sl-user-avatar {
  width: 34px; height: 34px; border-radius: 50%;
  border: 2px solid rgba(99,102,241,0.3); flex-shrink: 0; object-fit: cover;
}
.sl-user-avatar-placeholder {
  width: 34px; height: 34px; border-radius: 50%; flex-shrink: 0;
  background: linear-gradient(135deg, #6366f1, #8b5cf6);
  display: flex; align-items: center; justify-content: center;
  font-weight: 700; font-size: 13px;
}
.sl-user-info { min-width: 0; }
.sl-user-name { font-size: 13px; font-weight: 600; color: #fff; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.sl-user-role {
  font-size: 11px; color: #818cf8; font-weight: 600;
  display: flex; align-items: center; gap: 3px; margin-top: 2px;
}

.sl-sys-status {
  display: flex; align-items: center; gap: 8px;
  font-size: 11.5px; color: var(--text-muted); font-weight: 500;
  padding: 6px 10px;
}
.sl-status-dot {
  width: 7px; height: 7px; border-radius: 50%; flex-shrink: 0;
}
.sl-status-dot.ok { background: #4ade80; box-shadow: 0 0 6px rgba(74,222,128,0.5); }
.sl-status-dot.danger {
  background: #f87171; box-shadow: 0 0 6px rgba(248,113,113,0.5);
  animation: slPulse 1.5s infinite;
}

.sl-main {
  min-height: 600px;
  animation: slFadeIn 0.4s cubic-bezier(0.2,0.8,0.2,1);
}

@keyframes slFadeIn {
  from { opacity: 0; transform: translateY(16px); filter: blur(8px); }
  to   { opacity: 1; transform: translateY(0); filter: blur(0); }
}

@media (max-width: 1100px) {
  .sl-layout { grid-template-columns: 1fr; }
  .sl-sidebar { position: static; }
}
`
