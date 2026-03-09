import { useEffect, useMemo, useState, useRef } from "react"
import Header from "../components/header"
import { TrendingUp, Award, Clock, CheckCircle, XCircle, AlertCircle, Zap, Shield, Activity, ExternalLink } from "lucide-react"

type Me = {
  id: string
  username: string
  avatarUrl?: string | null
  isAdmin?: boolean
  isWhitelisted?: boolean
  isStaff?: boolean
  steamId?: string | null
  steamLinked?: boolean
} | null

type Summary = {
  total: number
  approved: number
  pending: number
  interview: number
}

type MyApplication = {
  id: number
  type: string
  status: "pending" | "approved" | "rejected" | "interview" | string
  created_at: string
  updated_at: string
}

type RoleItem = { id: string; name: string }

function niceType(t: string) {
  const x = String(t || "").toLowerCase()
  if (x === "allowlist" || x === "whitelist") return "Allowlist"
  if (x === "staff") return "Staff"
  if (x === "police") return "Politi"
  if (x === "ambulance") return "Ambulance"
  if (x === "contentcreator") return "Content Creator"
  if (x === "gang") return "Bande"
  return t || "Ansøgning"
}

function niceStatus(s: string) {
  const x = String(s || "").toLowerCase()
  if (x === "pending") return "Afventer"
  if (x === "approved") return "Godkendt"
  if (x === "rejected") return "Afvist"
  if (x === "interview") return "Samtale"
  return s || "Ukendt"
}

function statusClass(s: string) {
  const x = String(s || "").toLowerCase()
  if (x === "approved") return "approved"
  if (x === "pending") return "pending"
  if (x === "rejected") return "rejected"
  if (x === "interview") return "in_review"
  return "muted"
}

function fmtDate(iso: string) {
  const d = new Date(iso)
  if (Number.isNaN(d.getTime())) return ""
  return new Intl.DateTimeFormat("da-DK", { day: "2-digit", month: "short", year: "numeric" }).format(d)
}

export default function DashboardPage() {
  const [me, setMe] = useState<Me>(null)
  const [summary, setSummary] = useState<Summary>({ total: 0, approved: 0, pending: 0, interview: 0 })
  const [apps, setApps] = useState<MyApplication[]>([])
  const [loadingApps, setLoadingApps] = useState(false)
  const [roles, setRoles] = useState<RoleItem[]>([])
  const [mousePos, setMousePos] = useState({ x: 0, y: 0 })
  const containerRef = useRef<HTMLDivElement>(null)

  const API_BASE = useMemo(() => {
    const raw = import.meta.env.VITE_API_BASE_URL
    return raw.replace(/\/$/, "")
  }, [])

  const handleMouseMove = (e: React.MouseEvent) => {
    if (!containerRef.current) return
    const rect = containerRef.current.getBoundingClientRect()
    setMousePos({
      x: ((e.clientX - rect.left) / rect.width) * 100,
      y: ((e.clientY - rect.top) / rect.height) * 100
    })
  }

  useEffect(() => {
    let cancelled = false
    
    ;(async () => {
      try {
        const res = await fetch(`${API_BASE}/api/me`, { credentials: "include" })
        if (!res.ok) {
          if (!cancelled) setMe(null)
          return
        }
        const data = await res.json()
        if (!cancelled) setMe(data?.user || null)
      } catch {
        if (!cancelled) setMe(null)
      }
    })()

    return () => {
      cancelled = true
    }
  }, [API_BASE])

  useEffect(() => {
    let cancelled = false
    if (!me) return

    ;(async () => {
      try {
        const res = await fetch(`${API_BASE}/api/dashboard/summary`, { credentials: "include" })
        if (!res.ok) return
        const data = await res.json()
        if (!cancelled) {
          setSummary({
            total: Number(data?.total || 0),
            approved: Number(data?.approved || 0),
            pending: Number(data?.pending || 0),
            interview: Number(data?.interview || 0),
          })
        }
      } catch { void 0 }
    })()

    return () => {
      cancelled = true
    }
  }, [API_BASE, me])

  useEffect(() => {
    let cancelled = false
    if (!me) return

    setLoadingApps(true)

    ;(async () => {
      try {
        const res = await fetch(`${API_BASE}/api/my-applications`, { credentials: "include" })
        if (!res.ok) return
        const data = await res.json()
        const items = Array.isArray(data?.items) ? data.items : []
        if (!cancelled) setApps(items)
      } catch { void 0 } finally {
        if (!cancelled) setLoadingApps(false)
      }
    })()

    return () => {
      cancelled = true
    }
  }, [API_BASE, me])

  useEffect(() => {
    let cancelled = false
    if (!me) return
    ;(async () => {
      try {
        const r = await fetch(`${API_BASE}/api/me/roles`, { credentials: "include" })
        const j = r.ok ? await r.json().catch(() => null) : null
        const list = Array.isArray(j?.roles) ? j.roles : []
        if (!cancelled) setRoles(list)
      } catch {
        if (!cancelled) setRoles([])
      }
    })()
    return () => { cancelled = true }
  }, [API_BASE, me])

  const displayName = me?.username || ""
  const avatar = me?.avatarUrl || ""
  const discordId = me?.id || ""
  const isWhitelisted = !!me?.isWhitelisted
  const steamId = me?.steamId || null
  const hasSteam = !!steamId

  return (
    <>
      <style>{styles}</style>

      <div className="page" ref={containerRef} onMouseMove={handleMouseMove}>
        <div 
          className="bg-gradient" 
          style={{
            background: `radial-gradient(circle at ${mousePos.x}% ${mousePos.y}%, rgba(99, 102, 241, 0.15), transparent 50%)`
          }}
        />
        <div className="bg-grid" />
        
        <Header />

        <main className="content">
          <div className="container">
            {/* Hero Section */}
            <div className="hero">
              <div className="hero-badge">
                <Activity size={14} />
                <span>Live Dashboard</span>
              </div>
              <h1 className="hero-title">
                Velkommen tilbage, <span className="gradient-text">{displayName}</span>
              </h1>
              <p className="hero-subtitle">
                Her er dit personlige overblik over ansøgninger, status og aktivitet.
              </p>
            </div>

            {/* Quick Stats */}
            <div className="stats-grid">
              <div className="stat-card" style={{ "--delay": "0ms" } as any}>
                <div className="stat-icon purple">
                  <TrendingUp size={24} />
                </div>
                <div className="stat-content">
                  <div className="stat-label">Total Ansøgninger</div>
                  <div className="stat-value">{summary.total}</div>
                  <div className="stat-trend">
                    <span className="trend-up">+{summary.total}</span> i alt
                  </div>
                </div>
                <div className="stat-glow purple" />
              </div>

              <div className="stat-card" style={{ "--delay": "100ms" } as any}>
                <div className="stat-icon green">
                  <CheckCircle size={24} />
                </div>
                <div className="stat-content">
                  <div className="stat-label">Godkendte</div>
                  <div className="stat-value">{summary.approved}</div>
                  <div className="stat-trend">
                    <span className="trend-up">+{summary.approved}</span> godkendt
                  </div>
                </div>
                <div className="stat-glow green" />
              </div>

              <div className="stat-card" style={{ "--delay": "200ms" } as any}>
                <div className="stat-icon yellow">
                  <Clock size={24} />
                </div>
                <div className="stat-content">
                  <div className="stat-label">Afventer</div>
                  <div className="stat-value">{summary.pending}</div>
                  <div className="stat-trend">
                    <span className="trend-neutral">{summary.pending}</span> pending
                  </div>
                </div>
                <div className="stat-glow yellow" />
              </div>

              <div className="stat-card" style={{ "--delay": "300ms" } as any}>
                <div className="stat-icon blue">
                  <AlertCircle size={24} />
                </div>
                <div className="stat-content">
                  <div className="stat-label">Til Samtale</div>
                  <div className="stat-value">{summary.interview}</div>
                  <div className="stat-trend">
                    <span className="trend-neutral">{summary.interview}</span> interview
                  </div>
                </div>
                <div className="stat-glow blue" />
              </div>
            </div>

            {/* Main Grid */}
            <div className="main-grid">
              {/* Profile Card */}
              <div className="profile-card glass-card">
                <div className="card-header">
                  <div className="card-title">
                    <Shield size={20} />
                    <span>Din Profil</span>
                  </div>
                  <div className={`status-dot ${isWhitelisted ? 'online' : 'offline'}`} />
                </div>

                <div className="profile-content">
                  <div className="avatar-section">
                    <div className="avatar-wrapper">
                      {avatar ? (
                        <img src={avatar} alt="Avatar" className="avatar-img" />
                      ) : (
                        <div className="avatar-placeholder">
                          {displayName.charAt(0).toUpperCase()}
                        </div>
                      )}
                      <div className="avatar-ring" />
                    </div>
                    <div className="profile-name">{displayName}</div>
                    <div className="profile-badges">
                      <div className={`badge ${isWhitelisted ? 'success' : 'error'}`}>
                        {isWhitelisted ? <CheckCircle size={14} /> : <XCircle size={14} />}
                        {isWhitelisted ? "Allowlistet" : "Ikke Allowlistet"}
                      </div>
                      <div className={`badge ${hasSteam ? 'success' : 'warning'}`}>
                        {hasSteam ? <CheckCircle size={14} /> : <AlertCircle size={14} />}
                        {hasSteam ? "Steam Forbundet" : "Mangler Steam"}
                      </div>
                    </div>
                  </div>

                  {!hasSteam && (
                    <button
                      className="connect-btn"
                      onClick={() => {
                        const after = `${API_BASE}/auth/steam?redirect=${encodeURIComponent(location.origin + "/dashboard")}`
                        const url = me ? after : `${API_BASE}/auth/discord?redirect=${encodeURIComponent(after)}`
                        window.location.href = url
                      }}
                    >
                      <Zap size={18} />
                      Forbind Steam
                      <ExternalLink size={16} />
                    </button>
                  )}

                  <div className="divider" />

                  <div className="info-section">
                    <div className="info-row">
                      <span className="info-label">Discord ID</span>
                      <span className="info-value mono">{discordId}</span>
                    </div>
                    <div className="info-row">
                      <span className="info-label">Steam ID</span>
                      <span className="info-value mono">{steamId || "-"}</span>
                    </div>
                  </div>

                  <div className="divider" />

                  <div className="roles-section">
                    <div className="section-label">
                      <Award size={16} />
                      Dine Roller
                    </div>
                    <div className="roles-grid">
                      {roles.length === 0 ? (
                        <div className="empty-text">Ingen roller fundet</div>
                      ) : (
                        roles.map((r) => (
                          <div key={r.id} className="role-chip">
                            {r.name}
                          </div>
                        ))
                      )}
                    </div>
                  </div>
                </div>
              </div>
              {/* Applications Card */}
              <div className="applications-card glass-card">
                <div className="card-header">
                  <div className="card-title">
                    <Activity size={20} />
                    <span>Mine Ansøgninger</span>
                  </div>
                  <a href="/mine-ansogninger" className="view-all">
                    Se alle
                    <ExternalLink size={14} />
                  </a>
                </div>

                <div className="applications-content">
                  {loadingApps ? (
                    <div className="loading-state">
                      <div className="spinner" />
                      <span>Henter ansøgninger...</span>
                    </div>
                  ) : apps.length === 0 ? (
                    <div className="empty-state">
                      <div className="empty-icon">📭</div>
                      <div className="empty-title">Ingen ansøgninger</div>
                      <div className="empty-desc">Du har ikke sendt nogen ansøgninger endnu.</div>
                      <a href="/ansogninger" className="empty-btn">
                        <Zap size={16} />
                        Opret Ansøgning
                      </a>
                    </div>
                  ) : (
                    <div className="applications-list">
                      {apps.slice(0, 5).map((a, idx) => (
                        <div key={a.id} className="app-item" style={{ "--delay": `${idx * 50}ms` } as any}>
                          <div className="app-left">
                            <div className="app-type">{niceType(a.type)}</div>
                            <div className="app-meta">
                              <span>#{a.id}</span>
                              <span>•</span>
                              <span>{fmtDate(a.created_at)}</span>
                            </div>
                          </div>
                          <div className={`app-status ${statusClass(a.status)}`}>
                            {a.status === 'approved' && <CheckCircle size={14} />}
                            {a.status === 'rejected' && <XCircle size={14} />}
                            {a.status === 'pending' && <Clock size={14} />}
                            {a.status === 'interview' && <AlertCircle size={14} />}
                            {niceStatus(a.status)}
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        </main>
      </div>
    </>
  )
}

const styles = `
@keyframes fadeIn { from { opacity: 0; transform: translateY(20px); } to { opacity: 1; transform: translateY(0); } }
@keyframes slideIn { from { opacity: 0; transform: translateX(-20px); } to { opacity: 1; transform: translateX(0); } }
@keyframes scaleIn { from { opacity: 0; transform: scale(0.95); } to { opacity: 1; transform: scale(1); } }
@keyframes spin { to { transform: rotate(360deg); } }
@keyframes pulse { 0%, 100% { opacity: 1; } 50% { opacity: 0.6; } }
@keyframes float { 0%, 100% { transform: translateY(0px); } 50% { transform: translateY(-10px); } }
@keyframes shimmer { 0% { transform: translateX(-100%); } 100% { transform: translateX(100%); } }
@keyframes glow { 0%, 100% { opacity: 0.5; } 50% { opacity: 1; } }
@keyframes slideUp { from { opacity: 0; transform: translateY(10px); } to { opacity: 1; transform: translateY(0); } }

.page {
  min-height: 100vh;
  background: #030304;
  color: #fff;
  position: relative;
  overflow-x: hidden;
  font-family: 'Inter', -apple-system, BlinkMacSystemFont, sans-serif;
}

.bg-gradient {
  position: fixed;
  inset: 0;
  pointer-events: none;
  z-index: 0;
  transition: background 0.3s ease;
}

.bg-grid {
  position: fixed;
  inset: 0;
  background-image: 
    linear-gradient(rgba(255,255,255,0.02) 1px, transparent 1px),
    linear-gradient(90deg, rgba(255,255,255,0.02) 1px, transparent 1px);
  background-size: 50px 50px;
  pointer-events: none;
  z-index: 0;
  opacity: 0.3;
}

.content {
  padding: 110px 24px 60px;
  position: relative;
  z-index: 1;
}

.container {
  max-width: 1400px;
  margin: 0 auto;
}

/* Hero */
.hero {
  margin-bottom: 48px;
  animation: fadeIn 0.6s ease-out;
}

.hero-badge {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  padding: 8px 16px;
  background: rgba(99, 102, 241, 0.1);
  border: 1px solid rgba(99, 102, 241, 0.2);
  border-radius: 99px;
  font-size: 13px;
  font-weight: 600;
  color: #a5b4fc;
  margin-bottom: 20px;
  animation: pulse 2s infinite;
}

.hero-title {
  font-size: clamp(32px, 5vw, 56px);
  font-weight: 900;
  letter-spacing: -0.03em;
  margin: 0 0 16px;
  line-height: 1.1;
}

.gradient-text {
  background: linear-gradient(135deg, #a5b4fc 0%, #6366f1 100%);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  position: relative;
}

.hero-subtitle {
  font-size: 18px;
  color: #94a3b8;
  margin: 0;
  max-width: 600px;
}

/* Stats Grid */
.stats-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
  gap: 20px;
  margin-bottom: 32px;
}

.stat-card {
  position: relative;
  background: rgba(15, 15, 20, 0.8);
  border: 1px solid rgba(255, 255, 255, 0.08);
  border-radius: 20px;
  padding: 24px;
  display: flex;
  align-items: center;
  gap: 20px;
  overflow: hidden;
  transition: all 0.3s cubic-bezier(0.2, 0.8, 0.2, 1);
  backdrop-filter: blur(12px);
  opacity: 0;
  animation: slideUp 0.6s ease-out forwards;
  animation-delay: var(--delay);
}

.stat-card:hover {
  transform: translateY(-4px);
  border-color: rgba(255, 255, 255, 0.15);
  box-shadow: 0 20px 40px -10px rgba(0, 0, 0, 0.5);
}

.stat-icon {
  width: 56px;
  height: 56px;
  border-radius: 16px;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
  position: relative;
  z-index: 1;
}

.stat-icon.purple {
  background: rgba(139, 92, 246, 0.1);
  border: 1px solid rgba(139, 92, 246, 0.2);
  color: #a78bfa;
}

.stat-icon.green {
  background: rgba(34, 197, 94, 0.1);
  border: 1px solid rgba(34, 197, 94, 0.2);
  color: #4ade80;
}

.stat-icon.yellow {
  background: rgba(234, 179, 8, 0.1);
  border: 1px solid rgba(234, 179, 8, 0.2);
  color: #facc15;
}

.stat-icon.blue {
  background: rgba(59, 130, 246, 0.1);
  border: 1px solid rgba(59, 130, 246, 0.2);
  color: #60a5fa;
}

.stat-content {
  flex: 1;
  min-width: 0;
}

.stat-label {
  font-size: 13px;
  font-weight: 600;
  color: #94a3b8;
  text-transform: uppercase;
  letter-spacing: 0.05em;
  margin-bottom: 8px;
}

.stat-value {
  font-size: 32px;
  font-weight: 800;
  color: #fff;
  line-height: 1;
  margin-bottom: 8px;
}

.stat-trend {
  font-size: 13px;
  color: #64748b;
}

.trend-up {
  color: #4ade80;
  font-weight: 600;
}

.trend-neutral {
  color: #94a3b8;
  font-weight: 600;
}

.stat-glow {
  position: absolute;
  width: 200px;
  height: 200px;
  border-radius: 50%;
  filter: blur(60px);
  opacity: 0;
  transition: opacity 0.3s;
  pointer-events: none;
}

.stat-card:hover .stat-glow {
  opacity: 0.3;
  animation: glow 2s infinite;
}

.stat-glow.purple {
  background: #8b5cf6;
  top: -50%;
  right: -50%;
}

.stat-glow.green {
  background: #22c55e;
  top: -50%;
  right: -50%;
}

.stat-glow.yellow {
  background: #eab308;
  top: -50%;
  right: -50%;
}

.stat-glow.blue {
  background: #3b82f6;
  top: -50%;
  right: -50%;
}

/* Main Grid */
.main-grid {
  display: grid;
  grid-template-columns: 400px 1fr;
  gap: 24px;
}

@media (max-width: 1200px) {
  .main-grid {
    grid-template-columns: 1fr;
  }
}

/* Glass Card */
.glass-card {
  background: rgba(15, 15, 20, 0.8);
  border: 1px solid rgba(255, 255, 255, 0.08);
  border-radius: 24px;
  backdrop-filter: blur(12px);
  overflow: hidden;
  transition: all 0.3s ease;
}

.glass-card:hover {
  border-color: rgba(255, 255, 255, 0.12);
}

.card-header {
  padding: 24px;
  border-bottom: 1px solid rgba(255, 255, 255, 0.06);
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.card-title {
  display: flex;
  align-items: center;
  gap: 12px;
  font-size: 18px;
  font-weight: 700;
  color: #fff;
}

.status-dot {
  width: 8px;
  height: 8px;
  border-radius: 50%;
  animation: pulse 2s infinite;
}

.status-dot.online {
  background: #4ade80;
  box-shadow: 0 0 10px #4ade80;
}

.status-dot.offline {
  background: #64748b;
}

.view-all {
  display: flex;
  align-items: center;
  gap: 6px;
  font-size: 13px;
  font-weight: 600;
  color: #94a3b8;
  text-decoration: none;
  transition: color 0.2s;
}

.view-all:hover {
  color: #fff;
}

/* Profile Card */
.profile-content {
  padding: 32px 24px;
}

.avatar-section {
  display: flex;
  flex-direction: column;
  align-items: center;
  text-align: center;
  margin-bottom: 24px;
}

.avatar-wrapper {
  position: relative;
  margin-bottom: 16px;
}

.avatar-img {
  width: 100px;
  height: 100px;
  border-radius: 50%;
  object-fit: cover;
  border: 3px solid rgba(99, 102, 241, 0.3);
  position: relative;
  z-index: 1;
}

.avatar-placeholder {
  width: 100px;
  height: 100px;
  border-radius: 50%;
  background: linear-gradient(135deg, #6366f1, #8b5cf6);
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 36px;
  font-weight: 700;
  color: #fff;
  border: 3px solid rgba(99, 102, 241, 0.3);
}

.avatar-ring {
  position: absolute;
  inset: -4px;
  border-radius: 50%;
  background: conic-gradient(from 0deg, #6366f1, #8b5cf6, #6366f1);
  opacity: 0;
  transition: opacity 0.3s;
  animation: spin 3s linear infinite;
}

.avatar-wrapper:hover .avatar-ring {
  opacity: 0.5;
}

.profile-name {
  font-size: 24px;
  font-weight: 700;
  color: #fff;
  margin-bottom: 12px;
}

.profile-badges {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  justify-content: center;
}

.badge {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 6px 12px;
  border-radius: 99px;
  font-size: 12px;
  font-weight: 600;
  border: 1px solid;
}

.badge.success {
  background: rgba(34, 197, 94, 0.1);
  border-color: rgba(34, 197, 94, 0.2);
  color: #4ade80;
}

.badge.error {
  background: rgba(239, 68, 68, 0.1);
  border-color: rgba(239, 68, 68, 0.2);
  color: #f87171;
}

.badge.warning {
  background: rgba(234, 179, 8, 0.1);
  border-color: rgba(234, 179, 8, 0.2);
  color: #facc15;
}

.connect-btn {
  width: 100%;
  height: 48px;
  margin-top: 20px;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  background: linear-gradient(135deg, #6366f1, #8b5cf6);
  border: none;
  border-radius: 12px;
  color: #fff;
  font-size: 14px;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.3s;
}

.connect-btn:hover {
  transform: translateY(-2px);
  box-shadow: 0 10px 30px rgba(99, 102, 241, 0.4);
}

.divider {
  height: 1px;
  background: rgba(255, 255, 255, 0.06);
  margin: 24px 0;
}

.info-section {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.info-row {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.info-label {
  font-size: 13px;
  color: #94a3b8;
  font-weight: 500;
}

.info-value {
  font-size: 14px;
  color: #fff;
  font-weight: 600;
}

.mono {
  font-family: 'JetBrains Mono', monospace;
  font-size: 12px;
}

.roles-section {
  text-align: left;
}

.section-label {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 13px;
  font-weight: 600;
  color: #94a3b8;
  margin-bottom: 12px;
  text-transform: uppercase;
  letter-spacing: 0.05em;
}

.roles-grid {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}

.role-chip {
  padding: 8px 12px;
  background: rgba(255, 255, 255, 0.04);
  border: 1px solid rgba(255, 255, 255, 0.08);
  border-radius: 8px;
  font-size: 12px;
  color: #e4e4e7;
  font-weight: 500;
  transition: all 0.2s;
}

.role-chip:hover {
  background: rgba(255, 255, 255, 0.08);
  border-color: rgba(99, 102, 241, 0.3);
  transform: translateY(-2px);
}

.empty-text {
  color: #64748b;
  font-size: 14px;
  text-align: center;
  padding: 20px;
}

/* Applications Card */
.applications-content {
  padding: 24px;
}

.loading-state {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 16px;
  padding: 60px 20px;
  color: #64748b;
}

.spinner {
  width: 32px;
  height: 32px;
  border: 3px solid rgba(255, 255, 255, 0.1);
  border-top-color: #6366f1;
  border-radius: 50%;
  animation: spin 1s linear infinite;
}

.empty-state {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 12px;
  padding: 60px 20px;
  text-align: center;
}

.empty-icon {
  font-size: 48px;
  margin-bottom: 8px;
  opacity: 0.5;
}

.empty-title {
  font-size: 18px;
  font-weight: 600;
  color: #fff;
}

.empty-desc {
  font-size: 14px;
  color: #94a3b8;
  margin-bottom: 12px;
}

.empty-btn {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  padding: 12px 24px;
  background: linear-gradient(135deg, #6366f1, #8b5cf6);
  border-radius: 12px;
  color: #fff;
  font-size: 14px;
  font-weight: 600;
  text-decoration: none;
  transition: all 0.3s;
}

.empty-btn:hover {
  transform: translateY(-2px);
  box-shadow: 0 10px 30px rgba(99, 102, 241, 0.4);
}

.applications-list {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.app-item {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 16px;
  background: rgba(255, 255, 255, 0.02);
  border: 1px solid rgba(255, 255, 255, 0.06);
  border-radius: 12px;
  transition: all 0.2s;
  opacity: 0;
  animation: slideUp 0.4s ease-out forwards;
  animation-delay: var(--delay);
}

.app-item:hover {
  background: rgba(255, 255, 255, 0.04);
  border-color: rgba(255, 255, 255, 0.1);
  transform: translateX(4px);
}

.app-left {
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.app-type {
  font-size: 15px;
  font-weight: 600;
  color: #fff;
}

.app-meta {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 12px;
  color: #64748b;
  font-family: 'JetBrains Mono', monospace;
}

.app-status {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 6px 12px;
  border-radius: 99px;
  font-size: 11px;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 0.05em;
  border: 1px solid;
}

.app-status.approved {
  background: rgba(34, 197, 94, 0.1);
  border-color: rgba(34, 197, 94, 0.2);
  color: #4ade80;
}

.app-status.rejected {
  background: rgba(239, 68, 68, 0.1);
  border-color: rgba(239, 68, 68, 0.2);
  color: #f87171;
}

.app-status.pending {
  background: rgba(234, 179, 8, 0.1);
  border-color: rgba(234, 179, 8, 0.2);
  color: #facc15;
}

.app-status.in_review {
  background: rgba(99, 102, 241, 0.1);
  border-color: rgba(99, 102, 241, 0.2);
  color: #a5b4fc;
}

@media (max-width: 768px) {
  .stats-grid {
    grid-template-columns: 1fr;
  }
  
  .app-item {
    flex-direction: column;
    align-items: flex-start;
    gap: 12px;
  }
}
`