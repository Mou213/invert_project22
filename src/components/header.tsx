import { useEffect, useMemo, useRef, useState } from "react"
import logo from "../assets/logo.png"
import { NavLink, useNavigate } from "react-router-dom"

type Me =
  | {
      id: string
      username: string
      avatarUrl?: string | null
      isSuperAdmin?: boolean
      isManager?: boolean
      isAdmin?: boolean
      permissions?: string[]
      canReviewSlugs?: string[]
    }
  | null

export default function Header() {
  const [me, setMe] = useState<Me>(null)
  const [, setMeLoading] = useState(true)
  const [open, setOpen] = useState(false)
  const [navOpen, setNavOpen] = useState(false)
  
  const [devOpen, setDevOpen] = useState(false)
  const [mx, setMx] = useState(0)
  const [my, setMy] = useState(0)
  const [hover, setHover] = useState(false)
  const menuRef = useRef<HTMLDivElement | null>(null)
  const navRef = useRef<HTMLDivElement | null>(null)
  
  const devRef = useRef<HTMLDivElement | null>(null)
  const navigate = useNavigate()

  const API_BASE = useMemo(() => {
    const raw = import.meta.env.VITE_API_BASE_URL
    return raw.replace(/\/$/, "")
  }, [])

  useEffect(() => {
    let cancelled = false

    ;(async () => {
      setMeLoading(true)
      try {
        const res = await fetch(`${API_BASE}/api/me`, { credentials: "include" })
        if (!res.ok) {
          if (!cancelled) setMe(null)
          return
        }
        const data = await res.json().catch(() => null)
        if (!cancelled) setMe(data?.user || null)
      } catch {
        if (!cancelled) setMe(null)
      } finally {
        if (!cancelled) setMeLoading(false)
      }
    })()

    return () => {
      cancelled = true
    }
  }, [API_BASE])

  

  useEffect(() => {
    const onDown = (e: MouseEvent) => {
      const t = e.target as Node
      if (open) {
        const el = menuRef.current
        if (el && el.contains(t)) return
        setOpen(false)
      }

      if (devOpen) {
        const d = devRef.current
        if (d && d.contains(t)) return
        setDevOpen(false)
      }
    }

    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false)
      if (e.key === "Escape") setNavOpen(false)
      if (e.key === "Escape") setDevOpen(false)
    }

    window.addEventListener("mousedown", onDown)
    window.addEventListener("keydown", onKey)
    return () => {
      window.removeEventListener("mousedown", onDown)
      window.removeEventListener("keydown", onKey)
    }
  }, [open, navOpen, devOpen])

  const login = () => {
    window.location.assign(`${API_BASE}/auth/discord`)
  }
  const goToSteamApps = () => {
    const after = `${API_BASE}/auth/steam?redirect=${encodeURIComponent(location.origin + "/ansogninger")}`
    window.location.assign(after)
  }

  const logout = async () => {
    try {
      await fetch(`${API_BASE}/auth/logout`, { method: "POST", credentials: "include" })
    } catch {}
    setMe(null)
    setOpen(false)
    navigate("/", { replace: true })
  }

  const canSeeStaffPanel = !!me && !!me.isAdmin

  const rankLabel = (() => {
    if (!me) return ""
    if (me.isSuperAdmin) return "SuperAdmin"
    if (me.isManager) return "Manager"
    if ((me as any).isDeveloper) return "Developer"
    const perms = me.permissions || []
    if (perms.includes("admin.roles.manage")) return "Admin"
    if (perms.includes("admin.players.support")) return "Support"
    if (perms.includes("admin.players.view")) return "Staff"
    return ""
  })()

  return (
    <>
      <style>{styles}</style>

      <header className="header-island">
        <div className="glass-container">
          <nav className={`nav-center ${navOpen ? "open" : ""}`}>
            <NavLink to="/" end className={({ isActive }) => `nav-item ${isActive ? "active" : ""}`}>
              <span className="nav-text">Forside</span>
              <div className="active-glow" />
            </NavLink>
            <NavLink to="/om" className={({ isActive }) => `nav-item ${isActive ? "active" : ""}`}>
              <span className="nav-text">FAQ</span>
              <div className="active-glow" />
            </NavLink>
            <NavLink to="/regler" className={({ isActive }) => `nav-item ${isActive ? "active" : ""}`}>
              <span className="nav-text">Regler</span>
              <div className="active-glow" />
            </NavLink>
            <NavLink to="/udvikling" className={({ isActive }) => `nav-item ${isActive ? "active" : ""}`}>
              <span className="nav-text">Udvikling</span>
              <div className="active-glow" />
            </NavLink>
            
            {me ? (
              <NavLink to="/ansogninger" className={({ isActive }) => `nav-item ${isActive ? "active" : ""}`}>
                <span className="nav-text">Ansøgninger</span>
                <div className="active-glow" />
              </NavLink>
            ) : (
              <button type="button" className="nav-item" onClick={goToSteamApps}>
                <span className="nav-text">Ansøgninger</span>
              </button>
            )}
          </nav>

          <div className="right-actions">
            {!me ? (
              <button className="login-btn" onClick={login}>
                <span className="login-icon">
                  <svg viewBox="0 0 24 24" fill="currentColor"><path d="M20.317 4.37a19.791 19.791 0 0 0-4.885-1.515.074.074 0 0 0-.079.037c-.21.375-.444.864-.608 1.25a18.27 18.27 0 0 0-5.487 0 12.64 12.64 0 0 0-.617-1.25.077.077 0 0 0-.079-.037A19.736 19.736 0 0 0 3.677 4.37a.07.07 0 0 0-.032.027C.533 9.046-.32 13.58.099 18.057a.082.082 0 0 0 .031.057 19.9 19.9 0 0 0 5.993 3.03.078.078 0 0 0 .084-.028 14.09 14.09 0 0 0 1.226-1.994.076.076 0 0 0-.041-.106 13.107 13.107 0 0 1-1.872-.892.077.077 0 0 1-.008-.128 10.2 10.2 0 0 0 .372-.292.074.074 0 0 1 .077-.01c3.928 1.793 8.18 1.793 12.062 0a.074.074 0 0 1 .078.01c.12.098.246.198.373.292a.077.077 0 0 1-.006.127 12.299 12.299 0 0 1-1.873.892.077.077 0 0 0-.041.107c.36.698.772 1.362 1.225 1.993a.076.076 0 0 0 .084.028 19.839 19.839 0 0 0 6.002-3.03.077.077 0 0 0 .032-.054c.5-5.177-.838-9.674-3.549-13.66a.061.061 0 0 0-.031-.03zM8.02 15.33c-1.183 0-2.157-1.085-2.157-2.419 0-1.333.956-2.419 2.157-2.419 1.21 0 2.176 1.096 2.157 2.42 0 1.333-.956 2.418-2.157 2.418zm7.975 0c-1.183 0-2.157-1.085-2.157-2.419 0-1.333.955-2.419 2.157-2.419 1.21 0 2.176 1.096 2.157 2.42 0 1.333-.946 2.418-2.157 2.418z"/></svg>
                </span>
                <span>Login</span>
              </button>
            ) : (
              <div className="profile-menu" ref={menuRef}>
                <button
                  className="profile-trigger"
                  onClick={() => setOpen((v) => !v)}
                  aria-expanded={open}
                >
                  <img src={me.avatarUrl || "https://i.pravatar.cc/150?img=11"} alt="" className="avatar" />
                  <div className="profile-info">
                    <span className="username">{me.username}</span>
                    {rankLabel && <span className={`role-tag ${rankLabel.toLowerCase()}`}>{rankLabel}</span>}
                  </div>
                </button>

                <div className={`dropdown-menu ${open ? "visible" : ""}`}>
                  <NavLink to="/dashboard" className="dd-item" onClick={() => setOpen(false)}>
                    Dashboard
                  </NavLink>
                  <NavLink to="/mine-ansogninger" className="dd-item" onClick={() => setOpen(false)}>
                    Mine Ansøgninger
                  </NavLink>
                  {me.isManager && (
                    <NavLink to="/fivem" className="dd-item" onClick={() => setOpen(false)}>
                      FiveM Panel
                    </NavLink>
                  )}
                  {canSeeStaffPanel && (
                    <NavLink to="/admin" className="dd-item highlight" onClick={() => setOpen(false)}>
                      Admin Panel
                    </NavLink>
                  )}
                  <div className="dd-sep" />
                  <button className="dd-item danger" onClick={logout}>
                    Log ud
                  </button>
                </div>
              </div>
            )}
            
            <button className="mobile-toggle" onClick={() => setNavOpen(!navOpen)}>
              <span className="bar" />
              <span className="bar" />
            </button>
          </div>
        </div>
      </header>
    </>
  )
}

const styles = `
.header-island {
  position: fixed;
  top: 24px;
  left: 0;
  right: 0;
  display: flex;
  justify-content: center;
  z-index: 100;
  padding: 0 24px;
  pointer-events: none;
}

.glass-container {
  pointer-events: auto;
  display: flex;
  align-items: center;
  gap: 32px;
  background: rgba(8, 8, 12, 0.65);
  backdrop-filter: blur(16px);
  padding: 8px 10px 8px 24px;
  border-radius: 24px;
  border: 1px solid rgba(255, 255, 255, 0.08);
  box-shadow: 
    0 4px 24px -1px rgba(0, 0, 0, 0.2),
    0 0 0 1px rgba(0, 0, 0, 0.2),
    inset 0 1px 0 rgba(255, 255, 255, 0.1);
  transition: all 0.3s cubic-bezier(0.2, 0.8, 0.2, 1);
  animation: slideDown 0.6s cubic-bezier(0.2, 0.8, 0.2, 1);
}

@keyframes slideDown {
  from { transform: translateY(-100%); opacity: 0; }
  to { transform: translateY(0); opacity: 1; }
}

.logo-link {
  display: flex;
  align-items: center;
}

.brand-logo {
  height: 54px;
  width: auto;
  filter: drop-shadow(0 0 12px rgba(99, 102, 241, 0.3));
  transition: transform 0.3s;
}
.brand-logo:hover {
  transform: scale(1.05);
  filter: drop-shadow(0 0 16px rgba(99, 102, 241, 0.5));
}

.nav-center {
  display: flex;
  align-items: center;
  gap: 8px;
}

.nav-item {
  position: relative;
  padding: 8px 16px;
  color: #94a3b8;
  text-decoration: none;
  font-size: 14px;
  font-weight: 500;
  border-radius: 12px;
  transition: all 0.2s;
  background: transparent;
  border: none;
  cursor: pointer;
}

.nav-item:hover {
  color: #fff;
  background: rgba(255, 255, 255, 0.04);
}

.nav-item.active {
  color: #fff;
  background: rgba(255, 255, 255, 0.08);
}

.active-glow {
  position: absolute;
  bottom: -4px;
  left: 50%;
  transform: translateX(-50%) scaleX(0);
  width: 20px;
  height: 2px;
  background: #6366f1;
  border-radius: 2px;
  box-shadow: 0 0 10px #6366f1;
  transition: transform 0.2s;
}

.nav-item.active .active-glow {
  transform: translateX(-50%) scaleX(1);
}

.right-actions {
  display: flex;
  align-items: center;
  gap: 16px;
  padding-left: 24px;
  border-left: 1px solid rgba(255, 255, 255, 0.1);
}

.login-btn {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 8px 16px;
  border-radius: 12px;
  background: #5865F2;
  color: #fff;
  border: none;
  font-weight: 600;
  font-size: 14px;
  cursor: pointer;
  transition: all 0.2s;
  box-shadow: 0 4px 12px rgba(88, 101, 242, 0.3);
}

.login-btn:hover {
  background: #4752c4;
  transform: translateY(-1px);
  box-shadow: 0 6px 16px rgba(88, 101, 242, 0.4);
}

.login-icon svg { width: 18px; height: 18px; }

.profile-menu {
  position: relative;
}

.profile-trigger {
  display: flex;
  align-items: center;
  gap: 12px;
  background: transparent;
  border: none;
  padding: 4px;
  cursor: pointer;
  border-radius: 12px;
  transition: background 0.2s;
}

.profile-trigger:hover {
  background: rgba(255, 255, 255, 0.04);
}

.avatar {
  width: 36px;
  height: 36px;
  border-radius: 10px;
  object-fit: cover;
  border: 2px solid rgba(255, 255, 255, 0.1);
}

.profile-info {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: 2px;
  text-align: left;
}

.username {
  font-size: 14px;
  font-weight: 600;
  color: #fff;
}

.role-tag {
  font-size: 10px;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 0.05em;
  padding: 2px 6px;
  border-radius: 4px;
  background: rgba(255, 255, 255, 0.1);
  color: #94a3b8;
}

.role-tag.superadmin { color: #f472b6; background: rgba(244, 114, 182, 0.1); }
.role-tag.manager { color: #4ade80; background: rgba(74, 222, 128, 0.1); }
.role-tag.admin { color: #60a5fa; background: rgba(96, 165, 250, 0.1); }

.dropdown-menu {
  position: absolute;
  top: calc(100% + 16px);
  right: 0;
  width: 200px;
  background: rgba(15, 15, 20, 0.95);
  border: 1px solid rgba(255, 255, 255, 0.1);
  border-radius: 16px;
  padding: 6px;
  opacity: 0;
  transform: translateY(-8px) scale(0.95);
  pointer-events: none;
  transition: all 0.2s cubic-bezier(0.2, 0.8, 0.2, 1);
  box-shadow: 0 10px 40px rgba(0,0,0,0.5);
}

.dropdown-menu.visible {
  opacity: 1;
  transform: translateY(0) scale(1);
  pointer-events: auto;
}

.dd-item {
  display: block;
  width: 100%;
  text-align: left;
  padding: 10px 12px;
  border-radius: 10px;
  color: #94a3b8;
  text-decoration: none;
  font-size: 14px;
  font-weight: 500;
  background: transparent;
  border: none;
  cursor: pointer;
  transition: all 0.2s;
}

.dd-item:hover {
  background: rgba(255, 255, 255, 0.06);
  color: #fff;
}

.dd-item.highlight { color: #818cf8; }
.dd-item.danger { color: #f87171; }
.dd-item.danger:hover { background: rgba(248, 113, 113, 0.1); }

.dd-sep {
  height: 1px;
  background: rgba(255, 255, 255, 0.08);
  margin: 4px 0;
}

.mobile-toggle {
  display: none;
  flex-direction: column;
  gap: 5px;
  background: transparent;
  border: none;
  padding: 4px;
  cursor: pointer;
}

.bar {
  width: 24px;
  height: 2px;
  background: #fff;
  border-radius: 2px;
}

@media (max-width: 900px) {
  .header-island { top: 12px; padding: 0 12px; }
  .glass-container { width: 100%; justify-content: space-between; padding: 12px 20px; }
  .nav-center {
    position: absolute;
    top: calc(100% + 12px);
    left: 0;
    right: 0;
    background: rgba(15, 15, 20, 0.95);
    backdrop-filter: blur(20px);
    border: 1px solid rgba(255, 255, 255, 0.1);
    border-radius: 20px;
    padding: 12px;
    flex-direction: column;
    align-items: stretch;
    opacity: 0;
    transform: translateY(-10px);
    pointer-events: none;
    transition: all 0.2s;
  }
  .nav-center.open { opacity: 1; transform: translateY(0); pointer-events: auto; }
  .right-actions { border: none; padding: 0; }
  .profile-info { display: none; }
  .mobile-toggle { display: flex; }
}
`
