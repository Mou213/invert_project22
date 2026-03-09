import { useEffect, useMemo, useState } from "react"
import { Search, RefreshCw, ChevronDown, ChevronUp, User, ArrowRight, Calendar, Hash } from "lucide-react"

const ACTION_CONFIG: Record<string, { color: string; bg: string; label: string }> = {
  approve:   { color: "#4ade80", bg: "rgba(74,222,128,0.1)",  label: "Godkendt" },
  reject:    { color: "#f87171", bg: "rgba(248,113,113,0.1)", label: "Afvist" },
  interview: { color: "#60a5fa", bg: "rgba(96,165,250,0.1)",  label: "Samtale" },
  incident:  { color: "#fb923c", bg: "rgba(251,146,60,0.1)",  label: "Incident" },
  config:    { color: "#a78bfa", bg: "rgba(167,139,250,0.1)", label: "Config" },
  login:     { color: "#818cf8", bg: "rgba(129,140,248,0.1)", label: "Login" },
  system:    { color: "#94a3b8", bg: "rgba(148,163,184,0.1)", label: "System" },
}

function getActionCfg(action: string) {
  const key = Object.keys(ACTION_CONFIG).find(k => action?.toLowerCase().includes(k))
  return key ? ACTION_CONFIG[key] : { color: "#94a3b8", bg: "rgba(148,163,184,0.1)", label: action }
}

const PAGE_SIZE = 20

export default function StaffLogsPage() {
  const [logs, setLogs] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [q, setQ] = useState("")
  const [typeFilter, setTypeFilter] = useState("all")
  const [expanded, setExpanded] = useState<number | null>(null)
  const [page, setPage] = useState(1)

  const API_BASE = useMemo(() => {
    const raw = import.meta.env.VITE_API_BASE_URL || ""
    return raw.replace(/\/$/, "")
  }, [])

  const fetchLogs = () => {
    setLoading(true)
    fetch(`${API_BASE}/api/admin/logs?limit=200`, { credentials: "include" })
      .then(r => r.json())
      .then(d => { if (d?.items) setLogs(d.items); setLoading(false) })
      .catch(() => setLoading(false))
  }

  useEffect(() => { fetchLogs() }, [API_BASE])

  const actionTypes = useMemo(() => {
    const types = new Set(logs.map(l => l.action?.split("_")[0]).filter(Boolean))
    return Array.from(types)
  }, [logs])

  const filtered = useMemo(() => {
    return logs.filter(l => {
      if (typeFilter !== "all" && !l.action?.toLowerCase().includes(typeFilter)) return false
      if (q) {
        const t = q.toLowerCase()
        return JSON.stringify(l).toLowerCase().includes(t)
      }
      return true
    })
  }, [logs, typeFilter, q])

  const totalPages = Math.ceil(filtered.length / PAGE_SIZE)
  const paginated = filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE)

  const toggleExpand = (id: number) => setExpanded(prev => prev === id ? null : id)

  return (
    <div className="sl-wrap">
      <div className="sl-topbar">
        <div>
          <h2 className="sl-title">Audit Logs</h2>
          <p className="sl-sub">Komplet historik over systemaktivitet og staff handlinger</p>
        </div>
        <div className="sl-toolbar">
          <div className="sl-search">
            <Search size={15} />
            <input
              placeholder="Søg i logs..."
              value={q}
              onChange={e => { setQ(e.target.value); setPage(1) }}
            />
          </div>
          <div className="sl-select-wrap">
            <select value={typeFilter} onChange={e => { setTypeFilter(e.target.value); setPage(1) }}>
              <option value="all">Alle handlinger</option>
              {Object.keys(ACTION_CONFIG).map(k => (
                <option key={k} value={k}>{ACTION_CONFIG[k].label}</option>
              ))}
            </select>
            <ChevronDown size={13} />
          </div>
          <button className="sl-refresh-btn" onClick={fetchLogs} title="Genindlæs">
            <RefreshCw size={15} />
          </button>
        </div>
      </div>

      <div className="sl-stats-row">
        <div className="sl-stat">
          <span className="sl-stat-n">{filtered.length}</span>
          <span className="sl-stat-l">Resultater</span>
        </div>
        {Object.entries(ACTION_CONFIG).map(([key, cfg]) => {
          const count = logs.filter(l => l.action?.toLowerCase().includes(key)).length
          if (count === 0) return null
          return (
            <button
              key={key}
              className={`sl-type-chip ${typeFilter === key ? "active" : ""}`}
              style={{ "--tc": cfg.color, "--tb": cfg.bg } as any}
              onClick={() => { setTypeFilter(typeFilter === key ? "all" : key); setPage(1) }}
            >
              <span className="sl-chip-dot" style={{ background: cfg.color }} />
              {cfg.label}
              <span className="sl-chip-count">{count}</span>
            </button>
          )
        })}
      </div>

      <div className="sl-card">
        {loading ? (
          <div className="sl-loading"><div className="sl-spinner" /><span>Henter logs...</span></div>
        ) : paginated.length === 0 ? (
          <div className="sl-empty">Ingen logs fundet for det valgte filter</div>
        ) : (
          <div className="sl-list">
            {paginated.map((log, i) => {
              const cfg = getActionCfg(log.action)
              const isOpen = expanded === log.id
              const hasDetails = log.details && Object.keys(log.details).length > 0
              return (
                <div
                  key={log.id || i}
                  className={`sl-item ${isOpen ? "open" : ""} ${hasDetails ? "clickable" : ""}`}
                  onClick={() => hasDetails && toggleExpand(log.id)}
                >
                  <div className="sl-item-main">
                    <div className="sl-item-accent" style={{ background: cfg.color }} />

                    <div className="sl-action-pill" style={{ background: cfg.bg, color: cfg.color }}>
                      <span className="sl-action-dot" style={{ background: cfg.color }} />
                      {log.action?.replace(/_/g, " ")}
                    </div>

                    <div className="sl-item-meta">
                      <span className="sl-meta-user">
                        <User size={12} />
                        {log.actor_username || "System"}
                      </span>
                      {log.target_id && (
                        <>
                          <ArrowRight size={11} className="sl-meta-arrow" />
                          <span className="sl-meta-target">
                            <Hash size={11} /> {log.target_id}
                          </span>
                        </>
                      )}
                    </div>

                    <div className="sl-item-right">
                      <span className="sl-time">
                        <Calendar size={11} />
                        {new Date(log.ts).toLocaleString("da-DK", { day: "2-digit", month: "short", hour: "2-digit", minute: "2-digit" })}
                      </span>
                      {hasDetails && (
                        <span className="sl-expand-icon">
                          {isOpen ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
                        </span>
                      )}
                    </div>
                  </div>

                  {isOpen && hasDetails && (
                    <div className="sl-details">
                      <pre className="sl-details-pre">
                        {typeof log.details === "object"
                          ? JSON.stringify(log.details, null, 2)
                          : String(log.details)}
                      </pre>
                    </div>
                  )}
                </div>
              )
            })}
          </div>
        )}
      </div>

      {totalPages > 1 && (
        <div className="sl-pagination">
          <button className="sl-page-btn" onClick={() => setPage(p => Math.max(1, p - 1))} disabled={page === 1}>
            ‹ Forrige
          </button>
          <div className="sl-page-info">
            Side {page} / {totalPages}
            <span className="sl-page-count">{filtered.length} total</span>
          </div>
          <button className="sl-page-btn" onClick={() => setPage(p => Math.min(totalPages, p + 1))} disabled={page === totalPages}>
            Næste ›
          </button>
        </div>
      )}

      <style>{`
        .sl-wrap { display: flex; flex-direction: column; gap: 20px; animation: slFade 0.4s ease-out; }
        @keyframes slFade { from { opacity: 0; transform: translateY(12px); } to { opacity: 1; transform: translateY(0); } }

        .sl-topbar {
          display: flex; justify-content: space-between; align-items: flex-start;
          gap: 16px; flex-wrap: wrap;
        }
        .sl-title {
          font-size: 26px; font-weight: 800; margin: 0 0 4px; letter-spacing: -0.03em;
          background: linear-gradient(135deg, #fff 0%, #94a3b8 100%);
          -webkit-background-clip: text; -webkit-text-fill-color: transparent;
        }
        .sl-sub { font-size: 13px; color: var(--text-muted); margin: 0; }

        .sl-toolbar { display: flex; align-items: center; gap: 10px; flex-wrap: wrap; }
        .sl-search {
          display: flex; align-items: center; gap: 10px;
          background: rgba(255,255,255,0.05); border: 1px solid rgba(255,255,255,0.1);
          border-radius: 12px; padding: 0 14px; height: 38px; color: var(--text-muted); width: 220px;
        }
        .sl-search input { background: none; border: none; outline: none; color: #fff; font-size: 13px; width: 100%; }
        .sl-select-wrap {
          display: flex; align-items: center; gap: 8px;
          background: rgba(255,255,255,0.05); border: 1px solid rgba(255,255,255,0.1);
          border-radius: 12px; padding: 0 12px; height: 38px; color: var(--text-muted);
        }
        .sl-select-wrap select { background: none; border: none; outline: none; color: #fff; font-size: 13px; cursor: pointer; appearance: none; }
        .sl-refresh-btn {
          width: 38px; height: 38px; border-radius: 10px; border: 1px solid rgba(255,255,255,0.1);
          background: rgba(255,255,255,0.05); color: var(--text-muted); cursor: pointer;
          display: flex; align-items: center; justify-content: center; transition: all 0.2s;
        }
        .sl-refresh-btn:hover { background: rgba(255,255,255,0.1); color: #fff; }

        /* Stats row */
        .sl-stats-row {
          display: flex; align-items: center; gap: 8px; flex-wrap: wrap;
        }
        .sl-stat { display: flex; align-items: center; gap: 6px; padding-right: 16px; border-right: 1px solid rgba(255,255,255,0.08); }
        .sl-stat-n { font-size: 18px; font-weight: 800; color: #fff; }
        .sl-stat-l { font-size: 12px; color: var(--text-muted); }

        .sl-type-chip {
          display: flex; align-items: center; gap: 6px;
          padding: 5px 12px; border-radius: 20px; cursor: pointer;
          background: rgba(255,255,255,0.04); border: 1px solid rgba(255,255,255,0.08);
          font-size: 12px; font-weight: 600; color: var(--text-muted); transition: all 0.2s;
        }
        .sl-type-chip:hover { background: var(--tb); color: var(--tc); border-color: var(--tc, rgba(255,255,255,0.2)); }
        .sl-type-chip.active { background: var(--tb); color: var(--tc); border-color: var(--tc, rgba(255,255,255,0.3)); }
        .sl-chip-dot { width: 6px; height: 6px; border-radius: 50%; flex-shrink: 0; }
        .sl-chip-count {
          background: rgba(255,255,255,0.1); padding: 1px 6px; border-radius: 20px;
          font-size: 10px;
        }

        /* Card */
        .sl-card {
          background: rgba(255,255,255,0.025); border: 1px solid rgba(255,255,255,0.06);
          border-radius: 18px; overflow: hidden;
        }

        .sl-list { display: flex; flex-direction: column; }

        .sl-item {
          border-bottom: 1px solid rgba(255,255,255,0.04); transition: background 0.15s;
          overflow: hidden;
        }
        .sl-item:last-child { border-bottom: none; }
        .sl-item:hover { background: rgba(255,255,255,0.02); }
        .sl-item.clickable { cursor: pointer; }
        .sl-item.open { background: rgba(255,255,255,0.03); }

        .sl-item-main {
          display: flex; align-items: center; gap: 14px; padding: 13px 20px;
          flex-wrap: wrap;
        }
        .sl-item-accent { width: 3px; height: 32px; border-radius: 2px; flex-shrink: 0; }

        .sl-action-pill {
          display: flex; align-items: center; gap: 7px;
          padding: 5px 12px; border-radius: 20px;
          font-size: 12px; font-weight: 700; text-transform: capitalize;
          white-space: nowrap; flex-shrink: 0;
        }
        .sl-action-dot { width: 6px; height: 6px; border-radius: 50%; flex-shrink: 0; }

        .sl-item-meta {
          display: flex; align-items: center; gap: 8px; flex: 1; min-width: 0;
          flex-wrap: wrap;
        }
        .sl-meta-user, .sl-meta-target {
          display: flex; align-items: center; gap: 5px; font-size: 13px; color: rgba(255,255,255,0.6); font-weight: 500;
        }
        .sl-meta-arrow { color: rgba(255,255,255,0.2); flex-shrink: 0; }

        .sl-item-right {
          display: flex; align-items: center; gap: 10px; margin-left: auto; flex-shrink: 0;
        }
        .sl-time {
          display: flex; align-items: center; gap: 6px;
          font-size: 11.5px; color: var(--text-muted); font-family: monospace;
        }
        .sl-expand-icon { color: var(--text-muted); display: flex; }

        /* Details */
        .sl-details {
          padding: 0 20px 16px 20px; border-top: 1px solid rgba(255,255,255,0.04);
          margin-top: 0;
        }
        .sl-details-pre {
          font-family: monospace; font-size: 12px; color: var(--text-muted);
          background: rgba(0,0,0,0.3); padding: 14px; border-radius: 10px;
          overflow-x: auto; margin: 12px 0 0; white-space: pre-wrap; word-break: break-all;
        }

        /* Pagination */
        .sl-pagination {
          display: flex; align-items: center; justify-content: center; gap: 20px;
          padding: 8px 0;
        }
        .sl-page-btn {
          padding: 8px 18px; border-radius: 10px; border: 1px solid rgba(255,255,255,0.1);
          background: rgba(255,255,255,0.04); color: var(--text-muted);
          font-size: 13px; font-weight: 600; cursor: pointer; transition: all 0.2s;
        }
        .sl-page-btn:hover:not(:disabled) { background: rgba(255,255,255,0.09); color: #fff; }
        .sl-page-btn:disabled { opacity: 0.3; cursor: not-allowed; }
        .sl-page-info { display: flex; align-items: center; gap: 10px; font-size: 13px; color: var(--text-muted); }
        .sl-page-count { font-size: 11px; background: rgba(255,255,255,0.06); padding: 2px 8px; border-radius: 20px; }

        .sl-loading, .sl-empty {
          display: flex; flex-direction: column; align-items: center; justify-content: center;
          padding: 60px; color: var(--text-muted); gap: 14px; font-size: 13px;
        }
        .sl-spinner {
          width: 28px; height: 28px; border-radius: 50%;
          border: 2px solid rgba(255,255,255,0.1); border-top-color: #818cf8;
          animation: slSpin 0.8s linear infinite;
        }
        @keyframes slSpin { to { transform: rotate(360deg); } }
      `}</style>
    </div>
  )
}
