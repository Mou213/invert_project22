import { useEffect, useMemo, useState } from "react"
import Header from "../components/header"
import { FORMS } from "./applicationformpage"

type Item = {
  id: number
  user_id: string
  username: string
  type: string
  created_at: string
  updated_at?: string
  status: string
}

type DetailItem = Item & {
  answers: unknown
}

export default function StaffPanel() {
  const [items, setItems] = useState<Item[]>([])
  const [error, setError] = useState<string | null>(null)
  const [view, setView] = useState<"overview" | "applications" | "logs" | "config" | "status">("overview")
  const [q, setQ] = useState("")
  const [status, setStatus] = useState<string>("")
  const [type, setType] = useState<string>("")

  const [open, setOpen] = useState(false)
  const [selectedId, setSelectedId] = useState<number | null>(null)
  const [detail, setDetail] = useState<DetailItem | null>(null)
  const [detailError, setDetailError] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)
  const [actionOpen, setActionOpen] = useState(false)
  const [actionType, setActionType] = useState<"approve" | "reject" | "interview" | null>(null)
  const [note, setNote] = useState("")
  const [interviewAt, setInterviewAt] = useState<string>("")
  const [actionError, setActionError] = useState<string | null>(null)
  const [activity, setActivity] = useState<Array<{ id: number; ts: string; actor_username: string | null; action: string }>>([])
  const [logs, setLogs] = useState<Array<{ id: number; ts: string; actor_username: string | null; action: string; target_id?: string | null; meta?: string | null }>>([])
  const [logsQ, setLogsQ] = useState("")
  const [logsAction, setLogsAction] = useState("")
  const [logsLimit, setLogsLimit] = useState(3)
  const [openCfg, setOpenCfg] = useState<Record<string, boolean>>({})
  const [cfgError, setCfgError] = useState<string | null>(null)
  const [sysStatus, setSysStatus] = useState<any>(null)
  const [sysForm, setSysForm] = useState({ title: '', message: '', type: 'investigating', pages: {} as Record<string, boolean> })
  const [sysLoading, setSysLoading] = useState(false)

  const API_BASE = useMemo(() => {
    const raw = import.meta.env.VITE_API_BASE_URL
    return raw.replace(/\/$/, "")
  }, [])

  async function loadList() {
    try {
      setError(null)
      const res = await fetch(`${API_BASE}/api/admin/applications`, { credentials: "include" })
      const data = await res.json().catch(() => null)
      if (!res.ok) {
        setError(data?.error ? String(data.error) : "Ingen adgang eller ikke logget ind")
        return
      }
      setItems(Array.isArray(data?.items) ? data.items : [])
    } catch {
      setError("Kunne ikke hente ansøgninger")
    }
  }

  async function loadDetail(id: number) {
    try {
      setDetailError(null)
      setDetail(null)
      const res = await fetch(`${API_BASE}/api/admin/applications/${id}`, { credentials: "include" })
      const data = await res.json().catch(() => null)
      if (!res.ok) {
        setDetailError(data?.error ? String(data.error) : "Kunne ikke hente ansøgning")
        return
      }
      setDetail(data?.item || null)
    } catch {
      setDetailError("Kunne ikke hente ansøgning")
    }
  }

  function openRow(it: Item) {
    setSelectedId(it.id)
    setOpen(true)
    loadDetail(it.id)
    loadActivity(it.id)
  }

  async function doAction(action: "approve" | "reject" | "interview", extra?: { note?: string; interviewAt?: string }) {
    if (!selectedId) return
    setBusy(true)
    try {
      const res = await fetch(`${API_BASE}/api/admin/applications/${selectedId}/action`, {
        method: "POST",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action, note: extra?.note || "", interviewAt: extra?.interviewAt || "" }),
      })
      const data = await res.json().catch(() => null)
      if (!res.ok) {
        setDetailError(data?.error ? String(data.error) : "Handling fejlede")
      } else {
        setOpen(false)
        setSelectedId(null)
        setDetail(null)
        setDetailError(null)
        setActionOpen(false)
        setActionType(null)
        setNote("")
        setInterviewAt("")
        setActionError(null)
        loadList()
      }
    } catch {
      setDetailError("Handling fejlede")
    } finally {
      setBusy(false)
    }
  }
  function openActionForm(t: "approve" | "reject" | "interview") {
    setActionType(t)
    setActionOpen(true)
    setActionError(null)
  }
  function confirmAction() {
    if (!actionType) return
    if (actionType === "reject" && (note.trim().length < 3)) {
      setActionError("Skriv en kort begrundelse")
      return
    }
    if (actionType === "interview" && !interviewAt) {
      setActionError("Vælg dato og tidspunkt")
      return
    }
    doAction(actionType, { note: note.trim(), interviewAt })
  }
  async function loadActivity(id: number) {
    try {
      const res = await fetch(`${API_BASE}/api/admin/logs?q=${encodeURIComponent(String(id))}`, { credentials: "include" })
      const data = await res.json().catch(() => null)
      const items = Array.isArray(data?.items) ? data.items : []
      const filtered = items.filter((x: any) => String(x.target_id || "") === String(id) && String(x.action || "").startsWith("application."))
      setActivity(filtered.map((x: any) => ({ id: Number(x.id), ts: String(x.ts), actor_username: x.actor_username || null, action: String(x.action) })))
    } catch {}
  }
  async function loadLogs() {
    try {
      const url = `${API_BASE}/api/admin/logs?limit=${logsLimit}&q=${encodeURIComponent(logsQ)}${logsAction ? `&action=${encodeURIComponent(logsAction)}` : ""}`
      const res = await fetch(url, { credentials: "include" })
      const data = await res.json().catch(() => null)
      const items = Array.isArray(data?.items) ? data.items : []
      setLogs(items.map((x: any) => ({ id: Number(x.id), ts: String(x.ts), actor_username: x.actor_username || null, action: String(x.action), target_id: x.target_id || null, meta: x.meta || null })))
    } catch {}
  }
  async function loadOpenConfig() {
    try {
      setCfgError(null)
      const res = await fetch(`${API_BASE}/api/applications/open-config`, { credentials: "include" })
      const data = await res.json().catch(() => null)
      if (!res.ok) {
        setCfgError(data?.error ? String(data.error) : "Kunne ikke hente konfiguration")
        return
      }
      setOpenCfg(data?.open || {})
    } catch {
      setCfgError("Kunne ikke hente konfiguration")
    }
  }
  async function toggleOpen(slug: string, val: boolean) {
    try {
      setCfgError(null)
      const res = await fetch(`${API_BASE}/api/applications/open-config/${slug}`, {
        method: "POST",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ open: val }),
      })
      const data = await res.json().catch(() => null)
      if (!res.ok) {
        setCfgError(data?.error ? String(data.error) : "Kunne ikke opdatere")
        return
      }
      setOpenCfg((prev) => ({ ...prev, [slug]: !!data?.open }))
    } catch {
      setCfgError("Kunne ikke opdatere")
    }
  }

  async function loadSystemStatus() {
    try {
      const res = await fetch(`${API_BASE}/api/system/incident`)
      const data = await res.json().catch(() => null)
      if (data?.status) {
        setSysStatus(data.status)
        setSysForm({
          title: data.status.title || "Service Ude af Drift",
          message: data.status.message || "Vi undersøger i øjeblikket problemer med hjemmesiden.",
          type: data.status.type || "investigating",
          pages: data.status.pages || { "/": false, "/ansogninger": false, "/dashboard": false, "/fivem": false }
        })
      }
    } catch {}
  }

  async function updateSystemStatus(active: boolean, specificPage?: { path: string, val: boolean }) {
    setSysLoading(true)
    let payload: any = { active, ...sysForm }
    
    // If specific page toggle, update that only
    if (specificPage) {
        payload.pages = { ...sysForm.pages, [specificPage.path]: specificPage.val }
        // If enabling a specific page, ensure global is active? No, global active means "Global Incident". 
        // We want granular control.
        // Let's say active=true means "Something is wrong".
        // But the overlay logic checks: (active || pages[path]).
        // So we can keep active=false (Global OFF) and pages['/'] = true (Home Maintenance).
        payload.active = sysStatus.active // Keep global status as is unless explicitly changed
    }

    try {
      const res = await fetch(`${API_BASE}/api/admin/system/incident`, {
        method: "POST",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      })
      const data = await res.json().catch(() => null)
      if (data?.status) {
        setSysStatus(data.status)
        setSysForm(prev => ({ ...prev, pages: data.status.pages || prev.pages }))
      }
    } catch {}
    setSysLoading(false)
  }

  useEffect(() => {
    loadList()
  }, [API_BASE])
  useEffect(() => {
    if (view === "logs") loadLogs()
    if (view === "config") loadOpenConfig()
    if (view === "status") loadSystemStatus()
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [view, logsQ, logsAction, logsLimit])

  const filtered = items.filter((it) => {
    const text = `${it.username} ${it.user_id} ${it.type} ${it.status}`.toLowerCase()
    const matchesQ = q ? text.includes(q.toLowerCase()) : true
    const matchesStatus = status ? String(it.status).toLowerCase() === status.toLowerCase() : true
    const matchesType = type ? String(it.type).toLowerCase() === type.toLowerCase() : true
    return matchesQ && matchesStatus && matchesType
  })
  const list = filtered
    .slice()
    .sort((a, b) => {
      const da = new Date(a.created_at).getTime()
      const db = new Date(b.created_at).getTime()
      return db - da
    })

  const prettyAnswers = (() => {
    if (!detail) return ""
    try {
      return JSON.stringify(detail.answers ?? {}, null, 2)
    } catch {
      return String(detail.answers ?? "")
    }
  })()

  return (
    <>
      <style>{styles}</style>
      <div className="page">
        <div className="bg-orb" />
        <Header />
        <main className="content">
          <div className="container">
            <div className="titleBar">
              <div className="titleWrap">
                <h1 className="title">Staff Dashboard</h1>
                <div className="titleBadge">Admin</div>
              </div>
              <div className="titleRight">
                <div className="search">
                  <svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M10 2a8 8 0 1 0 0 16 8 8 0 0 0 0-16zm8.7 18.3-4.3-4.3 1.4-1.4 4.3 4.3-1.4 1.4z"/></svg>
                  <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Søg i ansøgninger..." />
                </div>
                <div className="selects">
                  <select value={type} onChange={(e) => setType(e.target.value)}>
                    <option value="">Alle typer</option>
                    <option value="allowlist">Allowlist</option>
                    <option value="staff">Staff</option>
                    <option value="contentcreator">Content Creator</option>
                    <option value="police">Politi</option>
                    <option value="ambulance">Ambulance</option>
                    <option value="gang">Bande</option>
                    <option value="firma">Firma</option>
                  </select>
                  <select value={status} onChange={(e) => setStatus(e.target.value)}>
                    <option value="">Alle status</option>
                    <option value="pending">Afventer</option>
                    <option value="in_review">Samtale</option>
                    <option value="approved">Godkendt</option>
                    <option value="rejected">Afvist</option>
                  </select>
                </div>
              </div>
            </div>
            
            <div className="tabsWrap">
              <div className="tabs">
                <button className={`tab ${view==='overview'?'on':''}`} onClick={()=>setView('overview')}>
                  <svg viewBox="0 0 24 24"><path fill="currentColor" d="M3 13h8V3H3v10zm0 8h8v-6H3v6zm10 0h8V11h-8v10zm0-18v6h8V3h-8z"/></svg>
                  Oversigt
                </button>
                <button className={`tab ${view==='applications'?'on':''}`} onClick={()=>setView('applications')}>
                  <svg viewBox="0 0 24 24"><path fill="currentColor" d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8l-6-6zm2 16H8v-2h8v2zm0-4H8v-2h8v2zm-3-5V3.5L18.5 9H13z"/></svg>
                  Ansøgninger
                </button>
                <button className={`tab ${view==='logs'?'on':''}`} onClick={()=>setView('logs')}>
                  <svg viewBox="0 0 24 24"><path fill="currentColor" d="M13 3a9 9 0 0 0-9 9H1l3.89 3.89.07.14L9 12H6c0-3.87 3.13-7 7-7s7 3.13 7 7-3.13 7-7 7c-1.93 0-3.68-.79-4.94-2.06l-1.42 1.42A8.954 8.954 0 0 0 13 21a9 9 0 0 0 0-18zm-1 5v5l4.28 2.54.72-1.21-3.5-2.08V8H12z"/></svg>
                  Logs
                </button>
                <button className={`tab ${view==='config'?'on':''}`} onClick={()=>setView('config')}>
                  <svg viewBox="0 0 24 24"><path fill="currentColor" d="M19.14 12.94c.04-.3.06-.61.06-.94 0-.32-.02-.64-.07-.94l2.03-1.58a.49.49 0 0 0 .12-.61l-1.92-3.32a.488.488 0 0 0-.59-.22l-2.39.96c-.5-.38-1.03-.7-1.62-.94l-.36-2.54a.484.484 0 0 0-.48-.41h-3.84a.484.484 0 0 0-.48.41l-.36 2.54c-.59.24-1.13.57-1.62.94l-2.39-.96a.488.488 0 0 0-.59.22L2.74 8.87a.49.49 0 0 0 .12.61l2.03 1.58c-.05.3-.07.62-.07.94s.02.64.07.94l-2.03 1.58a.49.49 0 0 0-.12.61l1.92 3.32c.12.22.37.29.59.22l2.39-.96c.5.38 1.03.7 1.62.94l.36 2.54c.05.24.24.41.48.41h3.84c.24 0 .44-.17.48-.41l.36-2.54c.59-.24 1.13-.57 1.62-.94l2.39.96c.22.08.47 0 .59-.22l1.92-3.32a.49.49 0 0 0-.12-.61l-2.01-1.58zM12 15.6c-1.98 0-3.6-1.62-3.6-3.6s1.62-3.6 3.6-3.6 3.6 1.62 3.6 3.6-1.62 3.6-3.6 3.6z"/></svg>
                  Konfiguration
                </button>
                <button className={`tab ${view==='status'?'on':''}`} onClick={()=>setView('status')}>
                  <svg viewBox="0 0 24 24"><path fill="currentColor" d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm1 15h-2v-2h2v2zm0-4h-2V7h2v6z"/></svg>
                  Status
                </button>
              </div>
            </div>

            {view === "overview" && (
              <div className="fadeIn">
                <div className="stats">
                  <div className="stat">
                    <div className="statIcon">📊</div>
                    <div className="statInfo"><div className="label">Total Ansøgninger</div><div className="val">{items.length}</div></div>
                  </div>
                  <div className="stat">
                    <div className="statIcon">⏳</div>
                    <div className="statInfo"><div className="label">Afventer</div><div className="val">{items.filter(i=>i.status==='pending').length}</div></div>
                  </div>
                  <div className="stat">
                    <div className="statIcon">💬</div>
                    <div className="statInfo"><div className="label">Til Samtale</div><div className="val">{items.filter(i=>i.status==='in_review').length}</div></div>
                  </div>
                  <div className="stat">
                    <div className="statIcon">✅</div>
                    <div className="statInfo"><div className="label">Godkendte</div><div className="val">{items.filter(i=>i.status==='approved').length}</div></div>
                  </div>
                </div>
                <div className="panelGrid">
                  <div className="panelCard">
                    <div className="panelTitle">
                      <svg viewBox="0 0 24 24" width="20" height="20"><path fill="currentColor" d="M11.99 2C6.47 2 2 6.48 2 12s4.47 10 9.99 10C17.52 22 22 17.52 22 12S17.52 2 11.99 2zM12 20c-4.42 0-8-3.58-8-8s3.58-8 8-8 8 3.58 8 8-3.58 8-8 8zm.5-13H11v6l5.25 3.15.75-1.23-4.5-2.67z"/></svg>
                      Seneste Aktivitet
                    </div>
                    <div className="miniLogs">
                      {logs.slice(0,8).map((l)=>(
                        <div key={l.id} className="miniLog">
                          <div className="miniLogMain">
                            <span className="miniAction">{l.action.replace('application.', '')}</span>
                            <span className="miniUser">af {l.actor_username || 'System'}</span>
                          </div>
                          <span className="miniTs">{new Date(l.ts).toLocaleTimeString([], {hour:'2-digit', minute:'2-digit'})}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                  <div className="panelCard">
                    <div className="panelTitle">
                      <svg viewBox="0 0 24 24" width="20" height="20"><path fill="currentColor" d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm1 15h-2v-6h2v6zm0-8h-2V7h2v2z"/></svg>
                      Ansøgnings Status
                    </div>
                    <div className="miniGrid">
                      {Object.keys(openCfg).length === 0 ? (<div className="muted">Indlæser…</div>) : (
                        Object.entries(openCfg).map(([slug, val])=>(
                          <div key={slug} className="miniItem">
                            <span className="miniLabel">{slug}</span>
                            <span className={`miniBadge ${val?'on':'off'}`}>{val?'Åben':'Lukket'}</span>
                          </div>
                        ))
                      )}
                    </div>
                  </div>
                </div>
              </div>
            )}
            {view === "applications" && (
              <div className="fadeIn">
                {error && <div className="error">{error}</div>}
                <div className="tableHeader">
                  <div className="th">ID</div>
                  <div className="th">Type</div>
                  <div className="th">Bruger</div>
                  <div className="th">Oprettet</div>
                  <div className="th">Status</div>
                  <div className="th right">Handling</div>
                </div>
                <div className="tableList">
                  {list.map((it) => (
                    <div className="tableRow" key={it.id} onClick={() => openRow(it)}>
                      <div className="td mono">#{it.id}</div>
                      <div className="td"><span className="pill">{it.type}</span></div>
                      <div className="td userCell">
                        <div className="userName">{it.username}</div>
                        <div className="userId">{it.user_id}</div>
                      </div>
                      <div className="td muted">{new Date(it.created_at).toLocaleDateString()}</div>
                      <div className="td"><span className={`statusPill ${it.status}`}>{it.status}</span></div>
                      <div className="td right">
                        <button className="iconBtn small">
                          <svg viewBox="0 0 24 24" width="16" height="16"><path fill="currentColor" d="M12 4.5C7 4.5 2.73 7.61 1 12c1.73 4.39 6 7.5 11 7.5s9.27-3.11 11-7.5c-1.73-4.39-6-7.5-11-7.5zM12 17c-2.76 0-5-2.24-5-5s2.24-5 5-5 5 2.24 5 5-2.24 5-5 5zm0-8c-1.66 0-3 1.34-3 3s1.34 3 3 3 3-1.34 3-3-1.34-3-3-3z"/></svg>
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
            {error && view !== 'applications' && <div className="error">{error}</div>}
            {view === "logs" && (
              <div className="logsPanel fadeIn">
                <div className="logsToolbar">
                  <input className="logsSearch" value={logsQ} onChange={(e)=>setLogsQ(e.target.value)} placeholder="Søg i logs..."/>
                  <select className="logsSelect" value={logsAction} onChange={(e)=>setLogsAction(e.target.value)}>
                    <option value="">Alle actions</option>
                    <option value="application.create">application.create</option>
                    <option value="application.approve">application.approve</option>
                    <option value="application.reject">application.reject</option>
                    <option value="application.interview">application.interview</option>
                    <option value="applications.open.toggle">applications.open.toggle</option>
                    <option value="player.kick">player.kick</option>
                    <option value="player.ban">player.ban</option>
                    <option value="player.give">player.give</option>
                  </select>
                  <select className="logsSelect" value={String(logsLimit)} onChange={(e)=>setLogsLimit(Number(e.target.value))}>
                    <option value="3">3</option>
                    <option value="10">10</option>
                    <option value="25">25</option>
                    <option value="50">50</option>
                  </select>
                </div>
                <div className="logsTable">
                  <div className="thead">
                    <div>ID</div>
                    <div>Action</div>
                    <div>Target</div>
                    <div>Bruger</div>
                    <div>Dato</div>
                  </div>
                  {logs.map((l)=>(
                    <div key={l.id} className="row">
                      <div className="mono">#{l.id}</div>
                      <div className="pill">{l.action}</div>
                      <div className="mono">{l.target_id || "-"}</div>
                      <div>{l.actor_username || "Ukendt"}</div>
                      <div className="muted">{new Date(l.ts).toLocaleString()}</div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {view === "config" && (
              <div className="configPanel fadeIn">
                <p className="sub">Styr hvilke ansøgningstyper der er åbne for nye ansøgere.</p>
                {cfgError && <div className="error">{cfgError}</div>}
                <div className="cfgGrid">
                  {["allowlist","staff","contentcreator","police","ambulance","gang","firma"].map((slug)=>(
                    <div key={slug} className="cfgItem">
                      <div className="cfgLabel">{slug}</div>
                      <div className="cfgActions">
                        <button className={`btn ${openCfg[slug]?'primary':'ghost'}`} type="button" onClick={()=>toggleOpen(slug, true)}>Åben</button>
                        <button className={`btn ${!openCfg[slug]?'danger':'ghost'}`} type="button" onClick={()=>toggleOpen(slug, false)}>Luk</button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </main>

        {open && (
          <div className="overlay" role="dialog" aria-modal="true">
            <div className="drawer">
              <div className="drawerTop">
                <div>
                  <div className="drawerTitle">Ansøgning #{selectedId}</div>
                  <div className="drawerSub">{detail ? `${detail.username} • ${detail.type}` : "Indlæser..."}</div>
                </div>

                <button
                  className="iconBtn"
                  type="button"
                  onClick={() => {
                    setOpen(false)
                    setSelectedId(null)
                    setDetail(null)
                    setDetailError(null)
                  }}
                  aria-label="Luk"
                >
                  ✕
                </button>
              </div>

              <div className="drawerContent">
                {detailError && <div className="error">{detailError}</div>}
                {!detail && !detailError && <div className="loadingBox">
                    <div className="spinner"></div>
                    <div>Henter data...</div>
                </div>}

                {detail && (
                  <>
                    <div className="metaGrid">
                      <div className="metaCard">
                        <div className="metaLabel">Status</div>
                        <div className={`statusBadge ${String(detail.status).toLowerCase()}`}>{detail.status}</div>
                      </div>
                      <div className="metaCard">
                        <div className="metaLabel">Oprettet</div>
                        <div className="metaValue">{new Date(detail.created_at).toLocaleString()}</div>
                      </div>
                      <div className="metaCard">
                        <div className="metaLabel">Bruger</div>
                        <div className="metaValue">{detail.username}</div>
                        <div className="metaHint">{detail.user_id}</div>
                      </div>
                      <div className="metaCard">
                        <div className="metaLabel">Type</div>
                        <div className="metaValue">{detail.type}</div>
                      </div>
                    </div>

                    <div className="answersBox">
                      <div className="sectionTitle">
                        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"></path><polyline points="14 2 14 8 20 8"></polyline><line x1="16" y1="13" x2="8" y2="13"></line><line x1="16" y1="17" x2="8" y2="17"></line><polyline points="10 9 9 9 8 9"></polyline></svg>
                        Svar / data
                      </div>
                      <div className="answersGrid">
                        {detail.answers && typeof detail.answers === 'object' ? (
                          Object.entries(detail.answers as Record<string, any>).map(([k, v]) => {
                            const formDef = FORMS[detail.type]
                            const field = formDef?.fields.find(f => f.key === k)
                            const label = field ? field.label : k
                            
                            return (
                              <div key={k} className="answerCard">
                                <div className="answerLabel">{label}</div>
                                <div className="answerValue">{String(v)}</div>
                              </div>
                            )
                          })
                        ) : (
                          <pre className="answersPre">{prettyAnswers}</pre>
                        )}
                      </div>
                    </div>
                    
                    <div className="activityBox">
                      <div className="sectionTitle">
                        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10"></circle><polyline points="12 6 12 12 16 14"></polyline></svg>
                        Historik
                      </div>
                      <div className="timeline">
                        {activity.length === 0 ? (
                          <div className="muted">Ingen historik endnu</div>
                        ) : (
                          activity.map((a) => (
                            <div key={a.id} className="tlRow">
                              <div className={`dot ${a.action.endsWith("approve") ? "ok" : a.action.endsWith("reject") ? "bad" : "info"}`} />
                              <div className="tlBody">
                                <div className="tlTop">
                                  <div className="tlAction">{a.action.replace("application.", "")}</div>
                                  <div className="tlTs">{new Date(a.ts).toLocaleString()}</div>
                                </div>
                                <div className="tlUser">{a.actor_username || "Ukendt"}</div>
                              </div>
                            </div>
                          ))
                        )}
                      </div>
                    </div>

                    <div className="actions">
                      <button className="btn danger" type="button" disabled={busy} onClick={() => openActionForm("reject")}>
                        Afvis
                      </button>
                      <button className="btn primary" type="button" disabled={busy} onClick={() => openActionForm("approve")}>
                        Godkend
                      </button>
                      <button className="btn ghost" type="button" disabled={busy} onClick={() => openActionForm("interview")}>
                        Indkald
                      </button>
                    </div>
                    {actionOpen && (
                      <div className="actionForm">
                        <div className="seg">
                          <button className={`segBtn ${actionType==='approve'?'on':''}`} type="button" onClick={()=>setActionType('approve')}>Godkend</button>
                          <button className={`segBtn ${actionType==='interview'?'on':''}`} type="button" onClick={()=>setActionType('interview')}>Indkald</button>
                          <button className={`segBtn ${actionType==='reject'?'on':''}`} type="button" onClick={()=>setActionType('reject')}>Afvis</button>
                        </div>
                        {actionType==='approve' && (
                          <div className="fields">
                            <label className="field">
                              <div className="label">Note (valgfri)</div>
                              <textarea value={note} onChange={(e)=>setNote(e.target.value)} rows={3} placeholder="Evt. besked til ansøger" />
                            </label>
                          </div>
                        )}
                        {actionType==='interview' && (
                          <div className="fields">
                            <label className="field">
                              <div className="label">Dato og tidspunkt</div>
                              <input type="datetime-local" value={interviewAt} onChange={(e)=>setInterviewAt(e.target.value)} />
                            </label>
                            <label className="field">
                              <div className="label">Note (valgfri)</div>
                              <textarea value={note} onChange={(e)=>setNote(e.target.value)} rows={3} placeholder="Detaljer, fx sted, emner" />
                            </label>
                          </div>
                        )}
                        {actionType==='reject' && (
                          <div className="fields">
                            <label className="field">
                              <div className="label">Begrundelse</div>
                              <textarea value={note} onChange={(e)=>setNote(e.target.value)} rows={3} placeholder="Kort begrundelse for afvisning" />
                            </label>
                          </div>
                        )}
                        <div className="preview">
                          <div className="label">Discord besked</div>
                          <div className="msg">
                            {actionType==='approve' && (
                              <div>✅ Godkendt: #{detail.id} • {detail.type}<br/>Ansøger: @{detail.username}<br/>{note ? `Note: ${note}` : `Note: -`}</div>
                            )}
                            {actionType==='interview' && (
                              <div>🗓️ Indkaldt: #{detail.id} • {detail.type}<br/>Ansøger: @{detail.username}<br/>Tid: {interviewAt || '-'}<br/>{note ? `Note: ${note}` : `Note: -`}</div>
                            )}
                            {actionType==='reject' && (
                              <div>❌ Afvist: #{detail.id} • {detail.type}<br/>Ansøger: @{detail.username}<br/>Begrundelse: {note || '-'}</div>
                            )}
                          </div>
                        </div>
                        {actionError && <div className="error">{actionError}</div>}
                        <div className="actionBtns">
                          <button className="btn ghost" type="button" onClick={()=>{ setActionOpen(false); setActionType(null); setNote(''); setInterviewAt(''); setActionError(null) }}>Annullér</button>
                          <button className="btn primary" type="button" disabled={busy} onClick={confirmAction}>Bekræft</button>
                        </div>
                      </div>
                    )}
                  </>
                )}
              </div>
            </div>
          </div>
        )}

        {view === "status" && sysStatus && (
          <div className="section">
            <div className="sectionHead">
              <div className="title">System Status (Incidents)</div>
              <div className="actions">
                 <button className="btn" onClick={() => updateSystemStatus(!sysStatus.active)} disabled={sysLoading}>
                    {sysStatus.active ? 'Deaktiver Global' : 'Aktiver Global'}
                 </button>
              </div>
            </div>
            
            <div className="configGrid">
                <div className="configCard">
                    <div className="cfgTitle">Besked Indstillinger</div>
                    <div className="cfgDesc">Vælg en skabelon eller skriv din egen besked.</div>
                    
                    <div style={{display:'flex', gap:8, marginBottom:16, flexWrap:'wrap'}}>
                      <button className="miniBtn ghost" onClick={() => setSysForm({...sysForm, title: 'Service Ude af Drift', message: 'Vi undersøger i øjeblikket problemer med hjemmesiden.', type: 'investigating'})}>🔴 Nedbrud</button>
                      <button className="miniBtn ghost" onClick={() => setSysForm({...sysForm, title: 'Planlagt Vedligeholdelse', message: 'Vi opdaterer systemet. Forventet nedetid: 30 min.', type: 'monitoring'})}>🔵 Vedligehold</button>
                      <button className="miniBtn ghost" onClick={() => setSysForm({...sysForm, title: 'Performance Problemer', message: 'Vi oplever langsomme svartider og arbejder på en løsning.', type: 'identified'})}>🟡 Langsom</button>
                      <button className="miniBtn ghost" onClick={() => setSysForm({...sysForm, title: 'Problemer Løst', message: 'Alle systemer kører normalt igen.', type: 'resolved'})}>🟢 Løst</button>
                    </div>

                    <div style={{display:'flex', flexDirection:'column', gap:12}}>
                        <div className="field">
                            <label style={{fontSize:12, color:'#888'}}>Titel</label>
                            <input 
                                style={{background:'rgba(0,0,0,0.2)', border:'1px solid rgba(255,255,255,0.1)', padding:8, color:'#fff', borderRadius:6}}
                                value={sysForm.title} 
                                onChange={e => setSysForm({...sysForm, title: e.target.value})} 
                            />
                        </div>
                        <div className="field">
                            <label style={{fontSize:12, color:'#888'}}>Type</label>
                            <select 
                                style={{background:'rgba(0,0,0,0.2)', border:'1px solid rgba(255,255,255,0.1)', padding:8, color:'#fff', borderRadius:6}}
                                value={sysForm.type} 
                                onChange={e => setSysForm({...sysForm, type: e.target.value})}
                            >
                                <option value="investigating">Undersøger (Rød)</option>
                                <option value="identified">Identificeret (Gul)</option>
                                <option value="monitoring">Overvåger (Blå)</option>
                                <option value="resolved">Løst (Grøn)</option>
                            </select>
                        </div>
                        <div className="field">
                            <label style={{fontSize:12, color:'#888'}}>Besked</label>
                            <textarea 
                                style={{background:'rgba(0,0,0,0.2)', border:'1px solid rgba(255,255,255,0.1)', padding:8, color:'#fff', borderRadius:6, minHeight:80}}
                                value={sysForm.message} 
                                onChange={e => setSysForm({...sysForm, message: e.target.value})} 
                            />
                        </div>
                        <button className="btn primary" onClick={() => updateSystemStatus(sysStatus.active)} disabled={sysLoading}>
                            <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{marginRight:6}}><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"></path><polyline points="7 10 12 15 17 10"></polyline><line x1="12" y1="15" x2="12" y2="3"></line></svg>
                            Gem Tekst
                        </button>
                    </div>
                </div>

                <div className="configCard">
                    <div className="cfgTitle">Side Kontrol</div>
                    <div className="cfgDesc">Slå maintenance til/fra for specifikke sider.</div>
                    
                    <div style={{marginTop:16, display:'flex', flexDirection:'column', gap:8}}>
                        {[
                            { path: '/', label: 'Forside (Home)' },
                            { path: '/ansogninger', label: 'Ansøgningsportal' },
                            { path: '/mine-ansogninger', label: 'Mine Ansøgninger' },
                            { path: '/dashboard', label: 'Bruger Dashboard' },
                            { path: '/fivem', label: 'FiveM Panel' },
                            { path: '/om', label: 'Om Os' },
                            { path: '/regler', label: 'Regler' },
                            { path: '/udvikling', label: 'Udvikling' },
                            { path: '/admin', label: 'Admin Panel (Advarsel!)' }
                        ].map(p => (
                            <div key={p.path} style={{display:'flex', alignItems:'center', justifyContent:'space-between', padding:12, background:'rgba(255,255,255,0.03)', borderRadius:8}}>
                                <div>
                                    <div style={{fontWeight:600, fontSize:14}}>{p.label}</div>
                                    <div style={{fontSize:12, color:'#666'}}>{p.path}</div>
                                </div>
                                <label className="switch">
                                    <input 
                                        type="checkbox" 
                                        checked={!!sysForm.pages[p.path]} 
                                        onChange={(e) => updateSystemStatus(sysStatus.active, { path: p.path, val: e.target.checked })}
                                    />
                                    <span className="slider round"></span>
                                </label>
                            </div>
                        ))}
                    </div>
                </div>
            </div>
          </div>
        )}
      </div>
    </>
  )
}

const styles = `
:root {
  --bg: #030304;
  --card-bg: rgba(20, 20, 24, 0.4);
  --card-border: rgba(255, 255, 255, 0.08);
  --primary: #6366f1;
  --primary-glow: rgba(99, 102, 241, 0.2);
  --text-main: #ffffff;
  --text-muted: #a1a1aa;
}

.page { 
  min-height: 100vh; 
  width: 100%; 
  color: var(--text-main); 
  background: var(--bg); 
  font-family: 'Inter', system-ui, sans-serif; 
  overflow-x: hidden;
  position: relative;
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

.content { padding-top: 100px; padding-bottom: 80px; position: relative; z-index: 1; }
.container { width: min(1200px, 94vw); margin: 0 auto; }

.titleBar { 
  display: flex; flex-direction: column; gap: 20px; margin-bottom: 40px; 
}
@media(min-width: 800px) { .titleBar { flex-direction: row; align-items: center; justify-content: space-between; } }

.titleWrap { display: flex; align-items: center; gap: 12px; }
.title { 
  font-size: 36px; font-weight: 800; letter-spacing: -0.03em; 
  background: linear-gradient(135deg, #fff 30%, #94a3b8 100%); 
  -webkit-background-clip: text; -webkit-text-fill-color: transparent; 
  margin: 0; 
  text-shadow: 0 0 30px rgba(255,255,255,0.1);
}
.titleBadge {
  background: var(--primary-glow);
  color: #a5b4fc;
  border: 1px solid rgba(99, 102, 241, 0.3);
  font-size: 11px; font-weight: 700; text-transform: uppercase;
  padding: 4px 8px; border-radius: 6px; letter-spacing: 0.05em;
}

.titleRight { display:flex; align-items:center; gap: 12px; flex-wrap: wrap; }

.search { position: relative; display: flex; align-items: center; }
.search svg { position: absolute; left: 14px; width: 18px; height: 18px; color: var(--text-muted); pointer-events: none; }
.search input { 
  height: 44px; padding: 0 16px 0 42px; 
  background: rgba(255,255,255,0.03); 
  border: 1px solid var(--card-border); 
  border-radius: 12px; 
  color: #fff; font-size: 14px; 
  transition: all 0.2s; 
  width: 260px;
}
.search input:focus { 
  background: rgba(255,255,255,0.06); 
  border-color: var(--primary); 
  box-shadow: 0 0 0 4px var(--primary-glow); 
  outline: none; 
}

.selects { display: flex; gap: 10px; }
.selects select { 
  height: 44px; padding: 0 32px 0 14px; 
  background: rgba(255,255,255,0.03); 
  border: 1px solid var(--card-border); 
  border-radius: 12px; 
  color: #d4d4d8; font-size: 14px; font-weight: 500;
  outline: none; cursor: pointer; 
  transition: all 0.2s; 
  appearance: none;
  background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' fill='none' viewBox='0 0 24 24' stroke='%2371717a'%3E%3Cpath stroke-linecap='round' stroke-linejoin='round' stroke-width='2' d='M19 9l-7 7-7-7'%3E%3C/path%3E%3C/svg%3E");
  background-repeat: no-repeat;
  background-position: right 10px center;
  background-size: 16px;
}
.selects select:hover { border-color: rgba(255,255,255,0.2); }

/* Tabs */
.tabsWrap { margin-bottom: 32px; overflow-x: auto; padding-bottom: 4px; }
.tabs { 
  display: inline-flex; 
  padding: 6px; 
  background: rgba(20, 20, 24, 0.6); 
  border: 1px solid var(--card-border); 
  border-radius: 16px; 
  gap: 2px; 
  backdrop-filter: blur(10px);
}
.tab { 
  height: 38px; padding: 0 20px; 
  border-radius: 12px; 
  font-size: 13px; font-weight: 600; 
  color: var(--text-muted); 
  background: transparent; 
  border: none; cursor: pointer; 
  transition: all 0.2s; 
  display: flex; align-items: center; gap: 8px;
}
.tab svg { width: 16px; height: 16px; opacity: 0.6; }
.tab:hover { color: #fff; background: rgba(255,255,255,0.04); }
.tab.on { 
  background: rgba(255,255,255,0.1); 
  color: #fff; 
  box-shadow: 0 1px 2px rgba(0,0,0,0.1); 
}
.tab.on svg { opacity: 1; }

.error { 
  margin-bottom: 24px; padding: 16px; border-radius: 12px; 
  border: 1px solid rgba(239,68,68,0.3); background: rgba(239,68,68,0.1); 
  color: #fca5a5; font-size: 14px; font-weight: 500; display: flex; align-items: center; gap: 10px;
}

/* Stats */
.stats { display: grid; grid-template-columns: repeat(auto-fit, minmax(200px, 1fr)); gap: 16px; margin-bottom: 32px; }
.stat { 
  padding: 20px; 
  background: var(--card-bg);
  border: 1px solid var(--card-border); 
  border-radius: 20px; 
  display: flex; align-items: center; gap: 16px;
  transition: all 0.3s cubic-bezier(0.2, 0.8, 0.2, 1);
  position: relative; overflow: hidden;
}
.stat::before {
  content: ""; position: absolute; inset: 0;
  background: linear-gradient(45deg, transparent, rgba(255,255,255,0.03));
  opacity: 0; transition: opacity 0.3s;
}
.stat:hover { transform: translateY(-4px); border-color: rgba(255,255,255,0.15); box-shadow: 0 10px 30px -10px rgba(0,0,0,0.5); }
.stat:hover::before { opacity: 1; }

.statIcon { 
  width: 48px; height: 48px; 
  border-radius: 14px; 
  background: rgba(255,255,255,0.03); 
  display: flex; align-items: center; justify-content: center; 
  font-size: 20px; 
  border: 1px solid rgba(255,255,255,0.05);
}
.statInfo { display: flex; flex-direction: column; gap: 4px; }
.stat .label { font-size: 12px; font-weight: 600; color: var(--text-muted); text-transform: uppercase; letter-spacing: 0.02em; }
.stat .val { font-size: 24px; font-weight: 700; color: #fff; line-height: 1; }

/* Panels */
.panelGrid { display:grid; grid-template-columns: repeat(auto-fit, minmax(450px, 1fr)); gap: 24px; }
.panelCard { 
  padding: 24px; border-radius: 24px; 
  border: 1px solid var(--card-border); 
  background: var(--card-bg); 
  backdrop-filter: blur(12px);
}
.panelTitle { 
  font-size: 16px; font-weight: 600; color: #fff; margin-bottom: 20px; 
  display:flex; align-items:center; gap:10px; 
  padding-bottom: 16px; border-bottom: 1px solid rgba(255,255,255,0.06);
}

.miniLogs { display:grid; gap: 0; }
.miniLog { 
  display:flex; justify-content: space-between; align-items: center; gap:12px; 
  padding: 12px 0; border-bottom: 1px solid rgba(255,255,255,0.04); font-size: 13px; 
}
.miniLog:last-child { border-bottom: none; }
.miniLogMain { display: flex; flex-direction: column; gap: 2px; }
.miniAction { color: #e4e4e7; font-weight: 500; text-transform: capitalize; }
.miniUser { font-size: 11px; color: #71717a; }
.miniTs { color: #52525b; font-family: monospace; font-size: 12px; }

.miniGrid { display:grid; grid-template-columns: repeat(2, minmax(0,1fr)); gap: 12px; }
.miniItem { 
  display:flex; align-items:center; justify-content: space-between; gap:10px; 
  padding: 12px 16px; 
  border-radius: 12px; 
  border: 1px solid rgba(255,255,255,0.06); 
  background: rgba(255,255,255,0.02); 
  transition: all 0.2s;
}
.miniItem:hover { background: rgba(255,255,255,0.04); }
.miniLabel { text-transform: capitalize; color: #d4d4d8; font-weight: 500; font-size: 13px; }
.miniBadge { 
  font-size: 11px; font-weight: 700; padding: 2px 8px; border-radius: 99px; 
  border: 1px solid transparent; text-transform: uppercase; letter-spacing: 0.05em;
}
.miniBadge.on { background: rgba(34,197,94,0.15); color: #4ade80; border-color: rgba(34,197,94,0.2); }
.miniBadge.off { background: rgba(239,68,68,0.15); color: #f87171; border-color: rgba(239,68,68,0.2); }

/* Applications List */
.tableHeader {
  display: grid; grid-template-columns: 80px 140px 1fr 150px 130px 60px; gap: 16px;
  padding: 0 20px 12px;
  font-size: 11px; font-weight: 600; text-transform: uppercase; letter-spacing: 0.05em; color: #71717a;
}
.tableList { display: grid; gap: 8px; }
.tableRow { 
  display: grid; grid-template-columns: 80px 140px 1fr 150px 130px 60px; gap: 16px; align-items: center; 
  padding: 16px 20px; 
  background: var(--card-bg); 
  border: 1px solid var(--card-border); 
  border-radius: 16px; 
  text-align: left; 
  transition: all 0.2s cubic-bezier(0.2, 0.8, 0.2, 1); 
  cursor: pointer;
}
.tableRow:hover { 
  background: rgba(255,255,255,0.05); 
  border-color: rgba(255,255,255,0.15); 
  transform: scale(1.005); 
  box-shadow: 0 8px 24px -6px rgba(0,0,0,0.5); 
  z-index: 1;
}

.th.right, .td.right { text-align: right; justify-self: end; }

.mono { font-family: 'JetBrains Mono', ui-monospace, monospace; color: #71717a; font-size: 12px; font-weight: 500; }
.pill { 
  display: inline-flex; align-items: center; justify-content: center; 
  padding: 4px 10px; border-radius: 6px; 
  font-size: 12px; font-weight: 600; 
  background: rgba(255,255,255,0.06); color: #e4e4e7; 
  border: 1px solid rgba(255,255,255,0.06); 
  text-transform: capitalize;
}

.userCell { display: flex; flex-direction: column; gap: 2px; }
.userName { font-weight: 600; color: #fff; font-size: 14px; }
.userId { font-size: 11px; color: #52525b; font-family: monospace; }
.muted { color: #71717a; font-size: 13px; font-variant-numeric: tabular-nums; }

.statusPill { 
  display: inline-flex; align-items: center; gap: 6px; 
  padding: 4px 10px; border-radius: 99px; 
  font-size: 11px; font-weight: 700; text-transform: uppercase; letter-spacing: 0.05em;
  border: 1px solid transparent;
}
.statusPill::before { content: ''; width: 6px; height: 6px; border-radius: 50%; background: currentColor; box-shadow: 0 0 6px currentColor; }
.statusPill.approved { background: rgba(34,197,94,0.1); color: #4ade80; border-color: rgba(34,197,94,0.15); }
.statusPill.rejected { background: rgba(239,68,68,0.1); color: #f87171; border-color: rgba(239,68,68,0.15); }
.statusPill.pending { background: rgba(234,179,8,0.1); color: #facc15; border-color: rgba(234,179,8,0.15); }
.statusPill.in_review { background: rgba(99,102,241,0.1); color: #818cf8; border-color: rgba(99,102,241,0.15); }

/* Drawer / Overlay */
.overlay { 
  position: fixed; inset: 0; z-index: 200;
  backdrop-filter: blur(8px); 
  background: rgba(0,0,0,0.7); 
  display: flex; align-items: center; justify-content: center; 
  padding: 20px; animation: fadeIn 0.2s ease-out;
}
.drawer { 
  width: min(900px, 96vw); 
  border-radius: 24px; 
  background: #0f0f12; 
  border: 1px solid rgba(255,255,255,0.1); 
  box-shadow: 0 40px 80px -20px rgba(0,0,0,0.8); 
  overflow: hidden; 
  display: flex; flex-direction: column;
  max-height: 90vh;
  animation: slideUp 0.3s cubic-bezier(0.2, 0.8, 0.2, 1);
}

.drawerTop { 
  display: flex; justify-content: space-between; align-items: center; 
  padding: 24px 32px; border-bottom: 1px solid rgba(255,255,255,0.06); 
  background: rgba(255,255,255,0.02);
}
.drawerTitle { font-size: 24px; font-weight: 700; color: #fff; letter-spacing: -0.02em; }
.drawerSub { color: #a1a1aa; font-size: 14px; margin-top: 4px; display:flex; gap:8px; align-items:center; }

.drawerContent { padding: 32px; overflow-y: auto; background: linear-gradient(180deg, rgba(255,255,255,0.01) 0%, transparent 100%); }

.iconBtn { 
  width: 36px; height: 36px; display: flex; align-items: center; justify-content: center;
  border-radius: 10px; background: rgba(255,255,255,0.06); 
  color: #fff; border: 1px solid rgba(255,255,255,0.06); cursor: pointer; 
  transition: all 0.2s; 
}
.iconBtn:hover { background: rgba(255,255,255,0.15); transform: rotate(90deg); }
.iconBtn.small { width: 32px; height: 32px; background: transparent; border-color: transparent; }
.iconBtn.small:hover { background: rgba(255,255,255,0.1); transform: none; }

.metaGrid { display: grid; grid-template-columns: repeat(auto-fit, minmax(140px, 1fr)); gap: 16px; margin-bottom: 32px; }
.metaCard { 
  padding: 16px; border-radius: 16px; 
  border: 1px solid rgba(255,255,255,0.06); 
  background: rgba(255,255,255,0.02); 
}
.metaLabel { font-size: 11px; font-weight: 700; text-transform: uppercase; color: #71717a; margin-bottom: 8px; letter-spacing: 0.05em; }
.metaValue { font-size: 15px; color: #fff; font-weight: 600; }
.metaHint { font-size: 11px; color: #52525b; margin-top: 4px; font-family: monospace; }

.statusBadge { 
  display: inline-flex; align-items: center; padding: 4px 12px; 
  border-radius: 8px; font-size: 13px; font-weight: 600; text-transform: capitalize; 
}
.statusBadge.approved { background: rgba(34,197,94,0.15); color: #4ade80; }
.statusBadge.pending { background: rgba(234,179,8,0.15); color: #facc15; }
.statusBadge.in_review { background: rgba(99,102,241,0.15); color: #818cf8; }
.statusBadge.rejected { background: rgba(239,68,68,0.15); color: #f87171; }

.sectionTitle { 
  font-size: 15px; font-weight: 700; color: #fff; margin-bottom: 16px; 
  display: flex; align-items: center; gap: 10px; 
  padding-bottom: 12px; border-bottom: 1px solid rgba(255,255,255,0.06);
}

.answersBox { margin-bottom: 32px; }
.answersPre { 
    padding: 20px; border-radius: 16px; 
    border: 1px solid rgba(255,255,255,0.08); 
    background: #050507; 
    max-height: 400px; overflow: auto; 
    color: #d4d4d8; font-family: 'JetBrains Mono', monospace; font-size: 13px; line-height: 1.6; 
  }

  .answersGrid {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
    gap: 16px;
  }
  .answerCard {
    background: rgba(255,255,255,0.02);
    border: 1px solid rgba(255,255,255,0.06);
    border-radius: 12px;
    padding: 16px;
  }
  .answerLabel {
    font-size: 11px; font-weight: 700; color: #71717a; 
    text-transform: uppercase; margin-bottom: 8px; letter-spacing: 0.05em;
  }
  .answerValue {
    font-size: 14px; color: #fff; line-height: 1.5; white-space: pre-wrap;
  }

  .timeline { display: grid; gap: 0; margin-top: 16px; position: relative; padding-left: 12px; }
.timeline::before { content: ''; position: absolute; left: 19px; top: 16px; bottom: 16px; width: 2px; background: rgba(255,255,255,0.06); border-radius: 2px; }

.tlRow { position: relative; display: grid; grid-template-columns: 40px 1fr; gap: 16px; padding-bottom: 24px; }
.tlRow:last-child { padding-bottom: 0; }
.dot { 
  width: 16px; height: 16px; border-radius: 50%; margin-top: 6px; margin-left: -7px; z-index: 2;
  border: 3px solid #0f0f12; 
  box-shadow: 0 0 0 1px rgba(255,255,255,0.1);
}
.dot.ok { background: #4ade80; box-shadow: 0 0 0 1px rgba(74, 222, 128, 0.3); }
.dot.bad { background: #f87171; box-shadow: 0 0 0 1px rgba(248, 113, 113, 0.3); }
.dot.info { background: #60a5fa; box-shadow: 0 0 0 1px rgba(96, 165, 250, 0.3); }

.tlBody { background: rgba(255,255,255,0.02); padding: 16px; border-radius: 14px; border: 1px solid rgba(255,255,255,0.06); transition: all 0.2s; }
.tlBody:hover { background: rgba(255,255,255,0.04); border-color: rgba(255,255,255,0.1); }
.tlTop { display: flex; justify-content: space-between; margin-bottom: 6px; }
.tlAction { font-weight: 700; color: #fff; text-transform: capitalize; font-size: 14px; }
.tlTs { font-size: 12px; color: #71717a; font-family: monospace; }
.tlUser { font-size: 13px; color: #a1a1aa; }

.actions { 
  padding: 24px; border-top: 1px solid rgba(255,255,255,0.06); background: rgba(255,255,255,0.02);
  display: flex; justify-content: flex-end; gap: 12px; margin-top: 24px; border-radius: 0 0 24px 24px;
}

.btn { 
  height: 42px; padding: 0 24px; border-radius: 12px; 
  font-size: 13px; font-weight: 600; cursor: pointer; 
  border: 1px solid transparent; transition: all 0.2s; 
  display: inline-flex; align-items: center; gap: 8px;
}
.btn.primary { background: #fff; color: #000; border-color: #fff; box-shadow: 0 4px 12px rgba(255,255,255,0.2); }
.btn.primary:hover { transform: translateY(-2px); box-shadow: 0 6px 16px rgba(255,255,255,0.3); }
.btn.ghost { background: rgba(255,255,255,0.06); color: #fff; border-color: rgba(255,255,255,0.06); }
.btn.ghost:hover { background: rgba(255,255,255,0.12); }
.btn.danger { background: rgba(239,68,68,0.1); color: #f87171; border-color: rgba(239,68,68,0.2); }
.btn.danger:hover { background: rgba(239,68,68,0.2); color: #fca5a5; }

.actionForm { 
  padding: 24px; border-top: 1px solid rgba(255,255,255,0.06); 
  background: rgba(0,0,0,0.2); display: grid; gap: 24px; 
  animation: fadeIn 0.2s;
}
.seg { display: flex; background: rgba(0,0,0,0.3); padding: 4px; border-radius: 12px; width: fit-content; border: 1px solid rgba(255,255,255,0.1); }
.segBtn { 
  height: 36px; padding: 0 20px; border-radius: 8px; border: none; background: transparent; 
  color: #a1a1aa; font-size: 13px; font-weight: 600; cursor: pointer; transition: all 0.2s; 
}
.segBtn:hover { color: #fff; }
.segBtn.on { background: rgba(255,255,255,0.1); color: #fff; }

.field .label { font-size: 12px; font-weight: 600; color: #a1a1aa; margin-bottom: 8px; text-transform: uppercase; letter-spacing: 0.05em; }
.field textarea, .field input { 
  width: 100%; border-radius: 12px; border: 1px solid rgba(255,255,255,0.1); 
  background: rgba(0,0,0,0.3); color: #fff; padding: 14px; font-size: 14px; 
  transition: all 0.2s;
}
.field textarea:focus, .field input:focus { border-color: var(--primary); box-shadow: 0 0 0 4px var(--primary-glow); outline: none; }

.preview { background: rgba(0,0,0,0.3); padding: 16px; border-radius: 12px; border: 1px solid rgba(255,255,255,0.06); }
.preview .label { font-size: 11px; color: #71717a; text-transform: uppercase; margin-bottom: 8px; }
.msg { font-family: 'gg sans', 'Inter', sans-serif; font-size: 14px; color: #dcddde; line-height: 1.5; }

.loadingBox { display:flex; flex-direction:column; align-items:center; gap:16px; padding:60px 0; color:#71717a; }
.spinner { width:32px; height:32px; border:3px solid rgba(255,255,255,0.1); border-top-color:#fff; border-radius:50%; animation: spin 1s linear infinite; }

.logsToolbar { display: flex; gap: 12px; margin-bottom: 20px; }
.logsSearch { flex: 1; height: 44px; border-radius: 12px; border: 1px solid rgba(255,255,255,0.1); background: rgba(255,255,255,0.03); color: #fff; padding: 0 16px; }
.logsSelect { height: 44px; border-radius: 12px; border: 1px solid rgba(255,255,255,0.1); background: rgba(255,255,255,0.03); color: #fff; padding: 0 16px; }
.logsTable { display: grid; gap: 4px; }
.logsTable .row { grid-template-columns: 90px 180px 160px 1fr 180px; padding: 14px 20px; border-radius: 12px; border: none; background: transparent; border-bottom: 1px solid rgba(255,255,255,0.04); align-items:center; }
.logsTable .row:hover { background: rgba(255,255,255,0.04); }

.configPanel { max-width: 800px; margin: 0 auto; }
.cfgGrid { display: grid; gap: 16px; margin-top: 24px; }
.cfgItem { 
  display: flex; justify-content: space-between; align-items: center; 
  padding: 24px; background: var(--card-bg); border: 1px solid var(--card-border); 
  border-radius: 16px; 
}
.cfgLabel { font-size: 16px; font-weight: 600; text-transform: capitalize; }
.cfgActions { display: flex; gap: 8px; }

  .miniBtn {
    padding: 6px 12px; border-radius: 8px; font-size: 12px; font-weight: 600; cursor: pointer; border: none; transition: all 0.2s;
  }
  .miniBtn.ghost { background: rgba(255,255,255,0.05); color: #ccc; border: 1px solid rgba(255,255,255,0.1); }
  .miniBtn.ghost:hover { background: rgba(255,255,255,0.1); color: #fff; transform: translateY(-1px); }
  
  .configGrid {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(400px, 1fr));
    gap: 24px;
    margin-top: 32px;
  }
  
  .configCard {
    background: var(--card-bg);
    border: 1px solid var(--card-border);
    border-radius: 20px;
    padding: 32px;
    backdrop-filter: blur(12px);
  }
  
  .cfgTitle {
    font-size: 18px;
    font-weight: 700;
    color: #fff;
    margin-bottom: 8px;
  }
  
  .cfgDesc {
    font-size: 14px;
    color: var(--text-muted);
    margin-bottom: 24px;
    line-height: 1.5;
  }

  .switch {
    position: relative;
    display: inline-block;
    width: 44px;
    height: 24px;
  }
  .switch input { opacity: 0; width: 0; height: 0; }
  .slider {
    position: absolute; cursor: pointer;
    top: 0; left: 0; right: 0; bottom: 0;
    background-color: rgba(255,255,255,0.1); 
    transition: .3s;
    border-radius: 34px;
    border: 1px solid rgba(255,255,255,0.1);
  }
  .slider:before {
    position: absolute; content: "";
    height: 18px; width: 18px; left: 2px; bottom: 2px;
    background-color: #a1a1aa; 
    transition: .3s cubic-bezier(0.2, 0.8, 0.2, 1);
    border-radius: 50%;
  }
  input:checked + .slider { background-color: rgba(99, 102, 241, 0.2); border-color: rgba(99, 102, 241, 0.4); }
  input:checked + .slider:before { transform: translateX(20px); background-color: #fff; box-shadow: 0 0 10px rgba(99, 102, 241, 0.5); }
  
  .sectionHead {
    display: flex; justify-content: space-between; align-items: center; margin-bottom: 24px;
  }
`
