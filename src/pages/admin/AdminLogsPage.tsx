import { useEffect, useMemo, useState } from "react"
import Header from "../../components/header"
import { NavLink } from "react-router-dom"

type LogItem = {
  id: number
  ts: string
  actor_discord_id?: string | null
  actor_username?: string | null
  action: string
  target_type?: string | null
  target_id?: string | null
  meta?: string | null
}

export default function AdminLogsPage() {
  const [items, setItems] = useState<LogItem[]>([])
  const [total, setTotal] = useState(0)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [q, setQ] = useState("")
  const [action, setAction] = useState("")
  const [limit, setLimit] = useState(50)
  const [offset, setOffset] = useState(0)

  const API_BASE = useMemo(() => {
    const raw = import.meta.env.VITE_API_BASE_URL
    return raw.replace(/\/$/, "")
  }, [])

  async function load() {
    setLoading(true)
    try {
      const url = new URL(`${API_BASE}/api/admin/logs`)
      url.searchParams.set("limit", String(limit))
      url.searchParams.set("offset", String(offset))
      if (q) url.searchParams.set("q", q)
      if (action) url.searchParams.set("action", action)
      const res = await fetch(url.toString(), { credentials: "include" })
      const data = await res.json().catch(() => null)
      if (!res.ok) { setError(data?.error || "Kunne ikke hente logs"); setLoading(false); return }
      setItems(Array.isArray(data?.items) ? data.items : [])
      setTotal(Number(data?.total || 0))
      setLoading(false)
    } catch {
      setError("Fejl under indlæsning")
      setLoading(false)
    }
  }

  useEffect(() => { load() }, [API_BASE, q, action, limit, offset])

  function prettyMeta(m?: string | null) {
    if (!m) return ""
    try {
      const obj = JSON.parse(m)
      return JSON.stringify(obj, null, 2)
    } catch {
      return String(m)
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
                  <h1 className="title">System Logs</h1>
                  <p className="sub">Se hvad der sker på serveren og i panelet.</p>
                </div>
                <div className="filters">
                  <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Søgning..." />
                  <input value={action} onChange={(e) => setAction(e.target.value)} placeholder="Action filter" />
                  <select value={limit} onChange={(e) => setLimit(Number(e.target.value))}>
                    <option value={25}>25 rækker</option>
                    <option value={50}>50 rækker</option>
                    <option value={100}>100 rækker</option>
                  </select>
                  <button className="miniBtn" onClick={() => { setOffset(0); load() }}>Opdater</button>
                </div>
              </div>
              
              {loading ? (
                <div className="state">
                  <div className="spinner"></div>
                  Indlæser logs...
                </div>
              ) : error ? (
                <div className="errorMsg">{error}</div>
              ) : (
                <>
                  <div className="table">
                    <div className="thead">
                      <div>ID</div>
                      <div>Tid</div>
                      <div>Actor</div>
                      <div>Action</div>
                      <div>Target</div>
                      <div>Meta</div>
                    </div>
                    {items.map((it) => (
                      <div key={it.id} className="row">
                        <div className="mono">#{it.id}</div>
                        <div className="muted">{new Date(it.ts).toLocaleString()}</div>
                        <div className="actor">{it.actor_username || it.actor_discord_id || "—"}</div>
                        <div><span className="pill">{it.action}</span></div>
                        <div>{it.target_type ? `${it.target_type}:${it.target_id || "—"}` : "—"}</div>
                        <pre className="meta">{prettyMeta(it.meta)}</pre>
                      </div>
                    ))}
                  </div>
                  <div className="pager">
                    <button className="miniBtn" disabled={offset===0} onClick={() => setOffset(Math.max(0, offset - limit))}>Forrige</button>
                    <div className="mono">{offset} / {total}</div>
                    <button className="miniBtn" disabled={offset + limit >= total} onClick={() => setOffset(offset + limit)}>Næste</button>
                  </div>
                </>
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
  flex-wrap: wrap;
  gap: 20px;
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

.filters {
  display: flex;
  gap: 10px;
  flex-wrap: wrap;
}

.filters input, .filters select {
  padding: 8px 12px;
  border-radius: 10px;
  border: 1px solid rgba(255,255,255,0.1);
  background: rgba(255,255,255,0.03);
  color: #fff;
  font-size: 13px;
  outline: none;
}
.filters input:focus, .filters select:focus {
  border-color: var(--primary);
  background: rgba(255,255,255,0.06);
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

.table {
  display: grid;
  gap: 8px;
  overflow-x: auto;
}

.thead {
  display: grid;
  grid-template-columns: 60px 150px 140px 160px 140px 1fr;
  gap: 12px;
  padding: 12px 16px;
  border-bottom: 1px solid rgba(255,255,255,0.1);
  color: var(--text-muted);
  font-size: 12px;
  font-weight: 600;
  text-transform: uppercase;
  letter-spacing: 0.05em;
  min-width: 800px;
}

.row {
  display: grid;
  grid-template-columns: 60px 150px 140px 160px 140px 1fr;
  gap: 12px;
  padding: 12px 16px;
  border-radius: 12px;
  background: rgba(255,255,255,0.02);
  border: 1px solid rgba(255,255,255,0.04);
  align-items: center;
  font-size: 13px;
  transition: all 0.2s;
  min-width: 800px;
}
.row:hover {
  background: rgba(255,255,255,0.04);
  border-color: rgba(255,255,255,0.08);
}

.mono { font-family: 'JetBrains Mono', monospace; font-size: 12px; color: var(--text-muted); }
.muted { color: var(--text-muted); font-size: 12px; }
.actor { font-weight: 500; color: #fff; }

.pill {
  display: inline-block;
  padding: 2px 8px;
  border-radius: 6px;
  background: rgba(255,255,255,0.06);
  border: 1px solid rgba(255,255,255,0.08);
  font-size: 11px;
  font-weight: 500;
}

.meta {
  margin: 0;
  font-size: 11px;
  color: var(--text-muted);
  font-family: 'JetBrains Mono', monospace;
  white-space: pre-wrap;
  word-break: break-all;
  max-height: 60px;
  overflow: hidden;
}

.pager {
  display: flex;
  align-items: center;
  justify-content: flex-end;
  gap: 12px;
  margin-top: 24px;
}

@media (max-width: 900px) {
  .adminLayout { grid-template-columns: 1fr; }
}
`
