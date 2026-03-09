import { useEffect, useMemo, useState } from "react"
import { ScrollText, Search, Activity, Power, UserMinus, UserPlus, Trash2 } from "lucide-react"

export default function FivemLogsPage() {
  const [logs, setLogs] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [q, setQ] = useState("")

  const API_BASE = useMemo(() => {
    const raw = import.meta.env.VITE_API_BASE_URL || ""
    return raw.replace(/\/$/, "")
  }, [])

  const fetchLogs = () => {
    fetch(`${API_BASE}/api/admin/fivem/logs`, { credentials: "include" })
      .then(r => r.json())
      .then(d => {
        if (d?.logs) setLogs(d.logs)
        setLoading(false)
      })
      .catch(() => setLoading(false))
  }

  useEffect(() => {
    fetchLogs()
    
    // Auto-refresh every 10s
    const timer = setInterval(() => {
        fetchLogs()
    }, 10000)
    
    return () => clearInterval(timer)
  }, [API_BASE])

  const clearLogs = async () => {
    if (!confirm('Er du sikker på du vil slette alle logs?')) return
    try {
        await fetch(`${API_BASE}/api/admin/fivem/logs/clear`, { method: 'POST', credentials: "include" })
        setLogs([])
    } catch {}
  }

  const filtered = logs.filter(l => 
    JSON.stringify(l).toLowerCase().includes(q.toLowerCase())
  )

  const getIcon = (type: string) => {
    if (type === 'connection') return <UserPlus size={16} color="#4ade80" />
    if (type === 'disconnection') return <UserMinus size={16} color="#ef4444" />
    if (type === 'system') return <Power size={16} color="#facc15" />
    if (type === 'admin') return <Activity size={16} color="#a855f7" />
    if (type === 'economy') return <Activity size={16} color="#22c55e" />
    return <Activity size={16} color="#60a5fa" />
  }

  return (
    <div className="pageContainer">
      <div className="pageHeader">
        <div>
          <h2 className="pageTitle">Server Logs</h2>
          <p className="pageSub">Live logs fra FiveM serveren (Automatisk opdateret)</p>
        </div>
        <div className="searchBox">
          <Search size={16} />
          <input placeholder="Søg i logs..." value={q} onChange={e => setQ(e.target.value)} />
        </div>
        <button className="clearBtn" onClick={clearLogs} title="Ryd logs">
          <Trash2 size={16} />
        </button>
      </div>

      <div className="logsCard">
        {loading ? (
          <div className="state"><div className="spinner"></div>Henter logs...</div>
        ) : (
          <div className="logsList">
            {filtered.map(log => (
              <div key={log.id} className="logItem">
                <div className="logIcon">
                  {getIcon(log.type)}
                </div>
                <div className="logContent">
                  <div className="logHeader">
                    <span className="logType">{log.type}</span>
                    <span className="logTime">{new Date(log.timestamp).toLocaleTimeString()}</span>
                  </div>
                  <div className="logMsg">{log.message}</div>
                  {log.details && Object.keys(log.details).length > 0 && (
                    <div className="logDetails">
                      {Object.entries(log.details).map(([key, val]) => (
                        <div key={key} className="detailItem">
                          <span className="detailKey">{key}:</span>
                          <span className="detailValue">{String(val)}</span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            ))}
            {filtered.length === 0 && <div className="empty">Ingen logs fundet</div>}
          </div>
        )}
      </div>

      <style>{`
        .pageContainer { animation: fadeIn 0.4s ease-out; }
        .pageHeader { display: flex; justify-content: space-between; align-items: center; margin-bottom: 24px; }
        .pageTitle { font-size: 24px; font-weight: 800; color: #fff; margin: 0; }
        .pageSub { font-size: 14px; color: var(--text-muted); margin: 4px 0 0; }
        
        .searchBox {
          display: flex; align-items: center; gap: 12px;
          background: rgba(255,255,255,0.05); border: 1px solid rgba(255,255,255,0.1);
          padding: 0 16px; border-radius: 12px; width: 300px; color: var(--text-muted);
          height: 40px;
        }
        .searchBox input { background: transparent; border: none; outline: none; color: #fff; width: 100%; font-size: 13px; }
        
        .clearBtn {
          width: 40px; height: 40px; border-radius: 12px; border: 1px solid rgba(239, 68, 68, 0.2);
          background: rgba(239, 68, 68, 0.1); color: #ef4444;
          display: flex; align-items: center; justify-content: center;
          cursor: pointer; transition: all 0.2s; margin-left: 12px;
        }
        .clearBtn:hover { background: rgba(239, 68, 68, 0.2); transform: scale(1.05); }
        
        .logsCard {
          background: rgba(255,255,255,0.03); border: 1px solid rgba(255,255,255,0.06);
          border-radius: 20px; overflow: hidden; backdrop-filter: blur(20px);
          min-height: 400px; max-height: 700px; overflow-y: auto;
        }
        
        .logsList { display: flex; flex-direction: column; }
        
        .logItem {
          display: flex; gap: 16px; padding: 16px 24px;
          border-bottom: 1px solid rgba(255,255,255,0.03);
          transition: background 0.2s;
        }
        .logItem:hover { background: rgba(255,255,255,0.02); }
        .logItem:last-child { border-bottom: none; }
        
        .logIcon {
          width: 32px; height: 32px; border-radius: 8px;
          background: rgba(255,255,255,0.05);
          display: flex; align-items: center; justify-content: center;
        }
        
        .logContent { flex: 1; }
        
        .logHeader { display: flex; justify-content: space-between; margin-bottom: 4px; }
        .logType { font-weight: 700; color: var(--text-muted); font-size: 11px; text-transform: uppercase; letter-spacing: 0.05em; }
        .logTime { font-size: 12px; color: var(--text-muted); font-family: monospace; }
        
        .logMsg { color: #fff; font-size: 14px; margin-bottom: 4px; }
        
        .logDetails { 
          display: flex; flex-wrap: wrap; gap: 8px; margin-top: 8px;
        }
        
        .detailItem {
          background: rgba(255,255,255,0.05); border: 1px solid rgba(255,255,255,0.1);
          border-radius: 6px; padding: 4px 8px; font-size: 11px;
          display: flex; gap: 4px; align-items: center;
        }
        
        .detailKey { color: var(--text-muted); font-weight: 600; text-transform: capitalize; }
        .detailValue { color: #fff; font-family: monospace; }
        
        .state { display: flex; flex-direction: column; align-items: center; justify-content: center; height: 400px; color: var(--text-muted); gap: 16px; }
        .spinner { width: 24px; height: 24px; border: 2px solid rgba(255,255,255,0.1); border-top-color: #fff; border-radius: 50%; animation: spin 1s linear infinite; }
        .empty { padding: 40px; text-align: center; color: var(--text-muted); font-style: italic; }
      `}</style>
    </div>
  )
}
