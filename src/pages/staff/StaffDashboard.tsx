import { useEffect, useMemo, useState } from "react"
import { useNavigate } from "react-router-dom"
import {
  Users, FileText, CheckCircle, Clock, XCircle, Activity,
  ArrowUpRight, TrendingUp, TrendingDown, Minus,
  Shield, Zap, Bell, BarChart3, ChevronRight
} from "lucide-react"

interface Stats {
  total: number
  pending: number
  interview: number
  approved: number
  rejected: number
  byType: Record<string, number>
}

export default function StaffDashboard() {
  const [stats, setStats] = useState<Stats>({ total: 0, pending: 0, interview: 0, approved: 0, rejected: 0, byType: {} })
  const [logs, setLogs] = useState<any[]>([])
  const [sysStatus, setSysStatus] = useState<any>(null)
  const [loading, setLoading] = useState(true)
  const navigate = useNavigate()

  const API_BASE = useMemo(() => {
    const raw = import.meta.env.VITE_API_BASE_URL || ""
    return raw.replace(/\/$/, "")
  }, [])

  useEffect(() => {
    Promise.all([
      fetch(`${API_BASE}/api/admin/applications`, { credentials: "include" }).then(r => r.json()),
      fetch(`${API_BASE}/api/admin/logs?limit=8`, { credentials: "include" }).then(r => r.json()),
      fetch(`${API_BASE}/api/system/incident`).then(r => r.json()),
    ]).then(([apps, logsData, sys]) => {
      if (apps?.items) {
        const items = apps.items
        const byType: Record<string, number> = {}
        items.forEach((i: any) => { byType[i.type] = (byType[i.type] || 0) + 1 })
        setStats({
          total: items.length,
          pending: items.filter((i: any) => i.status === "pending").length,
          interview: items.filter((i: any) => i.status === "in_review").length,
          approved: items.filter((i: any) => i.status === "approved").length,
          rejected: items.filter((i: any) => i.status === "rejected").length,
          byType,
        })
      }
      if (logsData?.items) setLogs(logsData.items)
      if (sys?.status) setSysStatus(sys.status)
      setLoading(false)
    }).catch(() => setLoading(false))
  }, [API_BASE])

  const maxTypeCount = Math.max(...Object.values(stats.byType), 1)

  const actionColor = (action: string) => {
    if (action.includes("approve")) return "#4ade80"
    if (action.includes("reject")) return "#f87171"
    if (action.includes("interview")) return "#60a5fa"
    if (action.includes("incident")) return "#fb923c"
    return "#818cf8"
  }

  const statCards = [
    { label: "Total Ansøgninger", value: stats.total, icon: FileText, color: "#818cf8", bg: "rgba(99,102,241,0.1)", trend: null },
    { label: "Afventer Svar", value: stats.pending, icon: Clock, color: "#facc15", bg: "rgba(234,179,8,0.1)", trend: stats.pending > 5 ? "up" : stats.pending > 0 ? "neutral" : "down" },
    { label: "Til Samtale", value: stats.interview, icon: Users, color: "#60a5fa", bg: "rgba(59,130,246,0.1)", trend: null },
    { label: "Godkendte", value: stats.approved, icon: CheckCircle, color: "#4ade80", bg: "rgba(34,197,94,0.1)", trend: "up" },
    { label: "Afviste", value: stats.rejected, icon: XCircle, color: "#f87171", bg: "rgba(239,68,68,0.1)", trend: null },
  ]

  return (
    <div className="sd-wrap">
      <div className="sd-hero">
        <div className="sd-hero-left">
          <div className="sd-tag"><Shield size={13} /> Staff Panel</div>
          <h1 className="sd-title">Velkommen tilbage</h1>
          <p className="sd-sub">Her er en oversigt over dagens aktiviteter og systemstatus.</p>
        </div>
        {sysStatus?.active && (
          <div className="sd-incident-banner">
            <Bell size={16} />
            <span><strong>Aktiv Incident:</strong> {sysStatus.title}</span>
          </div>
        )}
      </div>

      <div className="sd-stats">
        {statCards.map((c, i) => (
          <div key={i} className="sd-stat-card" style={{ "--accent": c.color, "--accent-bg": c.bg } as any}>
            <div className="sd-stat-top">
              <div className="sd-stat-icon" style={{ background: c.bg, color: c.color }}>
                <c.icon size={20} />
              </div>
              {c.trend === "up" && <div className="sd-trend up"><TrendingUp size={14} /></div>}
              {c.trend === "down" && <div className="sd-trend down"><TrendingDown size={14} /></div>}
              {c.trend === "neutral" && <div className="sd-trend neutral"><Minus size={14} /></div>}
            </div>
            <div className="sd-stat-value">{c.value}</div>
            <div className="sd-stat-label">{c.label}</div>
            <div className="sd-stat-glow" />
          </div>
        ))}
      </div>

      <div className="sd-grid">
        <div className="sd-card sd-activity">
          <div className="sd-card-header">
            <div className="sd-card-title"><Activity size={18} /> Seneste Aktivitet</div>
            <button className="sd-btn-ghost" onClick={() => navigate("/admin/logs")}>
              Se alle <ArrowUpRight size={14} />
            </button>
          </div>
          <div className="sd-activity-list">
            {loading ? (
              <div className="sd-loading"><div className="sd-spinner" /></div>
            ) : logs.length === 0 ? (
              <div className="sd-empty">Ingen aktivitet endnu</div>
            ) : logs.map((log, i) => (
              <div key={log.id || i} className="sd-activity-item">
                <div className="sd-act-dot" style={{ background: actionColor(log.action) }} />
                <div className="sd-act-body">
                  <div className="sd-act-row">
                    <span className="sd-act-action" style={{ color: actionColor(log.action) }}>
                      {log.action?.replace(/_/g, " ")}
                    </span>
                    <span className="sd-act-time">{new Date(log.ts).toLocaleString("da-DK", { day: "2-digit", month: "short", hour: "2-digit", minute: "2-digit" })}</span>
                  </div>
                  <div className="sd-act-meta">
                    Af <strong>{log.actor_username || "System"}</strong>
                    {log.target_id ? ` · #${log.target_id}` : ""}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="sd-right-col">
          <div className="sd-card sd-by-type">
            <div className="sd-card-header">
              <div className="sd-card-title"><BarChart3 size={18} /> Ansøgninger pr. Type</div>
            </div>
            <div className="sd-chart">
              {Object.entries(stats.byType).length === 0 ? (
                <div className="sd-empty">Ingen data</div>
              ) : Object.entries(stats.byType).sort((a,b) => b[1] - a[1]).map(([type, count]) => (
                <div key={type} className="sd-bar-row">
                  <span className="sd-bar-label">{type}</span>
                  <div className="sd-bar-track">
                    <div className="sd-bar-fill" style={{ width: `${(count / maxTypeCount) * 100}%` }} />
                  </div>
                  <span className="sd-bar-count">{count}</span>
                </div>
              ))}
            </div>
          </div>

          <div className="sd-card sd-quicknav">
            <div className="sd-card-header">
              <div className="sd-card-title"><Zap size={18} /> Hurtig Adgang</div>
            </div>
            <div className="sd-quick-list">
              {[
                { label: "Åbne Ansøgninger", sub: `${stats.pending} afventer`, path: "/admin/applications", color: "#facc15" },
                { label: "System Status", sub: sysStatus?.active ? "Aktiv incident" : "OK", path: "/admin/status", color: sysStatus?.active ? "#f87171" : "#4ade80" },
                { label: "Konfiguration", sub: "Ansøgningstyper", path: "/admin/config", color: "#818cf8" },
                { label: "Audit Logs", sub: "Systemaktivitet", path: "/admin/logs", color: "#60a5fa" },
              ].map((item, i) => (
                <button key={i} className="sd-quick-item" onClick={() => navigate(item.path)}>
                  <div className="sd-quick-dot" style={{ background: item.color, boxShadow: `0 0 8px ${item.color}60` }} />
                  <div className="sd-quick-text">
                    <span className="sd-quick-label">{item.label}</span>
                    <span className="sd-quick-sub">{item.sub}</span>
                  </div>
                  <ChevronRight size={15} className="sd-quick-arrow" />
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>

      <style>{`
        .sd-wrap { animation: sdFade 0.4s ease-out; }

        @keyframes sdFade {
          from { opacity: 0; transform: translateY(12px); }
          to { opacity: 1; transform: translateY(0); }
        }

        .sd-hero {
          display: flex; justify-content: space-between; align-items: flex-start;
          margin-bottom: 32px; gap: 16px; flex-wrap: wrap;
        }
        .sd-tag {
          display: inline-flex; align-items: center; gap: 6px;
          font-size: 11px; font-weight: 700; text-transform: uppercase; letter-spacing: 0.1em;
          color: #818cf8; background: rgba(99,102,241,0.1); border: 1px solid rgba(99,102,241,0.2);
          padding: 4px 10px; border-radius: 20px; margin-bottom: 12px;
        }
        .sd-title {
          font-size: 30px; font-weight: 800; letter-spacing: -0.03em; margin: 0 0 6px;
          background: linear-gradient(135deg, #fff 0%, #94a3b8 100%);
          -webkit-background-clip: text; -webkit-text-fill-color: transparent;
        }
        .sd-sub { font-size: 14px; color: var(--text-muted); margin: 0; }

        .sd-incident-banner {
          display: flex; align-items: center; gap: 10px;
          background: rgba(239,68,68,0.1); border: 1px solid rgba(239,68,68,0.25);
          border-radius: 14px; padding: 12px 18px; color: #fca5a5;
          font-size: 13px; font-weight: 500; animation: sdPulse 2s infinite;
          align-self: flex-start;
        }
        @keyframes sdPulse { 0%,100%{opacity:1} 50%{opacity:0.7} }

        /* Stats */
        .sd-stats {
          display: grid;
          grid-template-columns: repeat(5, 1fr);
          gap: 16px; margin-bottom: 28px;
        }
        .sd-stat-card {
          position: relative; overflow: hidden;
          background: rgba(255,255,255,0.03);
          border: 1px solid rgba(255,255,255,0.06);
          border-radius: 20px; padding: 20px;
          transition: all 0.3s cubic-bezier(0.2,0.8,0.2,1);
          cursor: default;
        }
        .sd-stat-card:hover {
          transform: translateY(-4px);
          background: rgba(255,255,255,0.05);
          border-color: rgba(var(--accent), 0.3);
          box-shadow: 0 16px 32px -8px rgba(0,0,0,0.3);
        }
        .sd-stat-top { display: flex; justify-content: space-between; align-items: flex-start; margin-bottom: 14px; }
        .sd-stat-icon {
          width: 44px; height: 44px; border-radius: 14px;
          display: flex; align-items: center; justify-content: center;
        }
        .sd-trend {
          width: 28px; height: 28px; border-radius: 8px;
          display: flex; align-items: center; justify-content: center; font-size: 12px;
        }
        .sd-trend.up { background: rgba(74,222,128,0.1); color: #4ade80; }
        .sd-trend.down { background: rgba(248,113,113,0.1); color: #f87171; }
        .sd-trend.neutral { background: rgba(234,179,8,0.1); color: #facc15; }
        .sd-stat-value {
          font-size: 32px; font-weight: 800; letter-spacing: -0.04em;
          color: #fff; line-height: 1; margin-bottom: 5px;
        }
        .sd-stat-label { font-size: 12px; color: var(--text-muted); font-weight: 600; text-transform: uppercase; letter-spacing: 0.05em; }
        .sd-stat-glow {
          position: absolute; bottom: -30%; right: -10%; width: 80px; height: 80px;
          background: radial-gradient(circle, var(--accent) 0%, transparent 70%);
          opacity: 0.12; filter: blur(20px); pointer-events: none;
          transition: opacity 0.3s;
        }
        .sd-stat-card:hover .sd-stat-glow { opacity: 0.25; }

        /* Main grid */
        .sd-grid {
          display: grid; grid-template-columns: 1fr 380px; gap: 24px;
        }

        .sd-card {
          background: rgba(255,255,255,0.03);
          border: 1px solid rgba(255,255,255,0.06);
          border-radius: 20px; overflow: hidden;
          backdrop-filter: blur(16px);
        }
        .sd-card-header {
          display: flex; justify-content: space-between; align-items: center;
          padding: 18px 22px; border-bottom: 1px solid rgba(255,255,255,0.05);
          background: rgba(255,255,255,0.02);
        }
        .sd-card-title {
          font-size: 14px; font-weight: 700; color: #fff;
          display: flex; align-items: center; gap: 9px;
        }
        .sd-btn-ghost {
          display: flex; align-items: center; gap: 5px;
          font-size: 12px; font-weight: 600; color: var(--text-muted);
          background: none; border: none; cursor: pointer; padding: 6px 10px;
          border-radius: 8px; transition: all 0.2s;
        }
        .sd-btn-ghost:hover { background: rgba(255,255,255,0.05); color: #fff; }

        /* Activity */
        .sd-activity-list { padding: 8px 0; }
        .sd-activity-item {
          display: flex; gap: 14px; padding: 13px 22px;
          border-bottom: 1px solid rgba(255,255,255,0.03);
          transition: background 0.15s; align-items: flex-start;
        }
        .sd-activity-item:hover { background: rgba(255,255,255,0.02); }
        .sd-activity-item:last-child { border-bottom: none; }
        .sd-act-dot {
          width: 8px; height: 8px; border-radius: 50%; margin-top: 6px; flex-shrink: 0;
        }
        .sd-act-body { flex: 1; min-width: 0; }
        .sd-act-row { display: flex; justify-content: space-between; align-items: baseline; gap: 8px; }
        .sd-act-action { font-size: 13px; font-weight: 600; text-transform: capitalize; }
        .sd-act-time { font-size: 11px; color: var(--text-muted); font-family: monospace; flex-shrink: 0; }
        .sd-act-meta { font-size: 12px; color: var(--text-muted); margin-top: 3px; }
        .sd-act-meta strong { color: rgba(255,255,255,0.7); }

        /* Right col */
        .sd-right-col { display: flex; flex-direction: column; gap: 20px; }

        /* Bar chart */
        .sd-chart { padding: 16px 20px; display: flex; flex-direction: column; gap: 10px; }
        .sd-bar-row { display: flex; align-items: center; gap: 10px; }
        .sd-bar-label { font-size: 12px; color: var(--text-muted); width: 80px; flex-shrink: 0; font-weight: 500; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
        .sd-bar-track {
          flex: 1; height: 6px; background: rgba(255,255,255,0.06); border-radius: 4px; overflow: hidden;
        }
        .sd-bar-fill {
          height: 100%; background: linear-gradient(90deg, #6366f1, #8b5cf6);
          border-radius: 4px; transition: width 0.8s cubic-bezier(0.2,0.8,0.2,1);
        }
        .sd-bar-count { font-size: 12px; color: #fff; font-weight: 700; width: 24px; text-align: right; flex-shrink: 0; }

        /* Quick nav */
        .sd-quick-list { padding: 10px 12px; display: flex; flex-direction: column; gap: 4px; }
        .sd-quick-item {
          display: flex; align-items: center; gap: 12px;
          padding: 12px 10px; border-radius: 13px;
          background: none; border: 1px solid transparent; cursor: pointer;
          transition: all 0.2s; width: 100%;
        }
        .sd-quick-item:hover {
          background: rgba(255,255,255,0.04); border-color: rgba(255,255,255,0.08);
          transform: translateX(3px);
        }
        .sd-quick-dot { width: 9px; height: 9px; border-radius: 50%; flex-shrink: 0; }
        .sd-quick-text { flex: 1; text-align: left; }
        .sd-quick-label { display: block; font-size: 13px; font-weight: 600; color: #fff; }
        .sd-quick-sub { display: block; font-size: 11px; color: var(--text-muted); margin-top: 2px; }
        .sd-quick-arrow { color: var(--text-muted); transition: transform 0.2s; flex-shrink: 0; }
        .sd-quick-item:hover .sd-quick-arrow { transform: translateX(3px); color: #fff; }

        .sd-loading { display: flex; justify-content: center; padding: 40px; }
        .sd-spinner {
          width: 24px; height: 24px; border-radius: 50%;
          border: 2px solid rgba(255,255,255,0.1); border-top-color: #818cf8;
          animation: sdSpin 0.8s linear infinite;
        }
        @keyframes sdSpin { to { transform: rotate(360deg); } }
        .sd-empty { padding: 32px; text-align: center; color: var(--text-muted); font-size: 13px; font-style: italic; }

        @media (max-width: 1200px) {
          .sd-stats { grid-template-columns: repeat(3, 1fr); }
          .sd-grid { grid-template-columns: 1fr; }
          .sd-right-col { flex-direction: row; }
        }
        @media (max-width: 700px) {
          .sd-stats { grid-template-columns: repeat(2, 1fr); }
          .sd-right-col { flex-direction: column; }
        }
      `}</style>
    </div>
  )
}
