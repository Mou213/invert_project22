import { useEffect, useMemo, useState } from "react"
import Header from "../components/header"
import Footer from "../components/footer"

type Me =
  | {
      id: string
      username: string
      avatarUrl?: string | null
    }
  | null

type MyApplication = {
  id: number
  type: string
  status: string
  created_at: string
  updated_at: string
}

function niceType(t: string) {
  const x = String(t || "").toLowerCase()
  if (x === "allowlist" || x === "whitelist") return "Whitelist"
  if (x === "staff") return "Staff"
  if (x === "police") return "Politi"
  if (x === "ambulance") return "Ambulance"
  if (x === "contentcreator") return "Content Creator"
  if (x === "gang") return "Bande"
  if (x === "firma") return "Firma"
  return t || "Ansøgning"
}

function niceStatus(s: string) {
  const x = String(s || "").toLowerCase()
  if (x === "pending") return "Afventer"
  if (x === "approved") return "Godkendt"
  if (x === "rejected") return "Afvist"
  if (x === "in_review" || x === "interview") return "Samtale"
  return s || "Ukendt"
}

function getStatusColor(s: string) {
  const x = String(s || "").toLowerCase()
  if (x === "approved") return "ok"
  if (x === "pending") return "pending"
  if (x === "rejected") return "danger"
  if (x === "in_review" || x === "interview") return "info"
  return "muted"
}

function getIconPath(t: string) {
  const x = String(t || "").toLowerCase()
  if (x === "police") return "M12 1L3 5v6c0 5.55 3.84 10.74 9 12 5.16-1.26 9-6.45 9-12V5l-9-4zm0 10.99h7c-.53 4.12-3.28 7.79-7 8.94V12H5V6.3l7-3.11v8.8z"
  if (x === "ambulance") return "M19 3H5c-1.1 0-1.99.9-1.99 2L3 19c0 1.1.9 2 2 2h14c1.1 0 2-.9 2-2V5c0-1.1-.9-2-2-2zm-1 11h-4v4h-4v-4H6v-4h4V6h4v4h4v4z"
  if (x === "staff") return "M12 12c2.21 0 4-1.79 4-4s-1.79-4-4-4-4 1.79-4 4 1.79 4 4 4zm0 2c-2.67 0-8 1.34-8 4v2h16v-2c0-2.66-5.33-4-8-4z"
  if (x === "gang" || x === "bande") return "M16 11c1.66 0 2.99-1.34 2.99-3S17.66 5 16 5c-1.66 0-3 1.34-3 3s1.34 3 3 3zm-8 0c1.66 0 2.99-1.34 2.99-3S9.66 5 8 5C6.34 5 5 6.34 5 8s1.34 3 3 3zm0 2c-2.33 0-7 1.17-7 3.5V19h14v-2.5c0-2.33-4.67-3.5-7-3.5zm8 0c-.29 0-.62.02-.97.05 1.16.84 1.97 1.97 1.97 3.45V19h6v-2.5c0-2.33-4.67-3.5-7-3.5z"
  if (x === "firma") return "M12 7V3H2v18h20V7H12zM6 19H4v-2h2v2zm0-4H4v-2h2v2zm0-4H4V9h2v2zm0-4H4V5h2v2zm4 12H8v-2h2v2zm0-4H8v-2h2v2zm0-4H8V9h2v2zm0-4H8V5h2v2zm10 12h-8v-2h2v-2h-2v-2h2v-2h-2V9h8v10zm-2-8h-2v2h2v-2zm0 4h-2v2h2v-2z"
  if (x === "contentcreator") return "M17 10.5V7c0-.55-.45-1-1-1H4c-.55 0-1 .45-1 1v10c0 .55.45 1 1 1h12c.55 0 1-.45 1-1v-3.5l4 4v-11l-4 4z"
  if (x === "allowlist" || x === "whitelist") return "M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-2 15l-5-5 1.41-1.41L10 14.17l7.59-7.59L19 8l-9 9z"
  // Default document icon
  return "M14 2H6c-1.1 0-1.99.9-1.99 2L4 20c0 1.1.89 2 1.99 2H18c1.1 0 2-.9 2-2V8l-6-6zm2 16H8v-2h8v2zm0-4H8v-2h8v2zm-3-5V3.5L18.5 9H13z"
}

function fmtDate(iso: string) {
  const d = new Date(iso)
  if (Number.isNaN(d.getTime())) return ""
  return new Intl.DateTimeFormat("da-DK", { day: "2-digit", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit" }).format(d)
}

export default function MyApplicationsPage() {
  const [me, setMe] = useState<Me>(null)
  const [apps, setApps] = useState<MyApplication[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [q, setQ] = useState("")
  const [status, setStatus] = useState("")
  const [type, setType] = useState("")

  const API_BASE = useMemo(() => {
    const raw = import.meta.env.VITE_API_BASE_URL
    return raw.replace(/\/$/, "")
  }, [])

  useEffect(() => {
    let cancelled = false
    ;(async () => {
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
      }
    })()
    return () => {
      cancelled = true
    }
  }, [API_BASE])

  useEffect(() => {
    let cancelled = false
    if (!me) return
    setLoading(true)
    setError(null)
    ;(async () => {
      try {
        const res = await fetch(`${API_BASE}/api/my-applications`, { credentials: "include" })
        const data = await res.json().catch(() => null)
        if (!res.ok) {
          if (!cancelled) {
            setError(data?.error || "Kunne ikke hente dine ansøgninger")
            setLoading(false)
          }
          return
        }
        const items = Array.isArray(data?.items) ? data.items : []
        if (!cancelled) {
          setApps(items)
          setLoading(false)
        }
      } catch {
        if (!cancelled) {
          setError("Fejl ved indlæsning")
          setLoading(false)
        }
      }
    })()
    return () => {
      cancelled = true
    }
  }, [API_BASE, me])

  const filtered = apps.filter((it) => {
    const text = `${it.type} ${it.status}`.toLowerCase()
    const matchesQ = q ? text.includes(q.toLowerCase()) : true
    const matchesStatus = status ? String(it.status).toLowerCase() === status.toLowerCase() : true
    const matchesType = type ? String(it.type).toLowerCase() === type.toLowerCase() : true
    return matchesQ && matchesStatus && matchesType
  })

  return (
    <>
      <style>{styles}</style>
      <div className="page">
        <Header />
        
        <main className="content">
          <div className="container">
            <div className="hero">
              <h1 className="heroTitle">Mine <span>Ansøgninger</span></h1>
              <p className="heroSub">Følg status på dine indsendte ansøgninger herunder.</p>
            </div>

            <div className="toolbar">
              <div className="searchBox">
                <svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M10 2a8 8 0 1 0 0 16 8 8 0 0 0 0-16zm8.7 18.3-4.3-4.3 1.4-1.4 4.3 4.3-1.4 1.4z"/></svg>
                <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Søg..." />
              </div>
              <div className="filters">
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

            {loading ? (
              <div className="loadingState">
                <div className="spinner"></div>
                <div>Indlæser dine ansøgninger...</div>
              </div>
            ) : error ? (
              <div className="errorBanner">{error}</div>
            ) : filtered.length === 0 ? (
              <div className="emptyState">
                <div className="emptyIcon">📂</div>
                <div className="emptyTitle">Ingen ansøgninger fundet</div>
                <div className="emptySub">Du har ikke oprettet nogen ansøgninger endnu, eller de matcher ikke din søgning.</div>
              </div>
            ) : (
              <div className="grid">
                {filtered.map((a) => {
                  const sColor = getStatusColor(a.status)
                  return (
                    <article className={`card ${sColor}`} key={a.id}>
                      <div className="cardHeader">
                        <div className="iconBox">
                          <svg viewBox="0 0 24 24" fill="currentColor">
                            <path d={getIconPath(a.type)} />
                          </svg>
                        </div>
                        <div className={`statusBadge ${sColor}`}>
                          {niceStatus(a.status)}
                        </div>
                      </div>
                      
                      <div className="cardBody">
                        <h3 className="cardTitle">{niceType(a.type)}</h3>
                        <div className="cardMeta">
                          <div className="metaRow">
                            <span className="metaLabel">Oprettet</span>
                            <span className="metaVal">{fmtDate(a.created_at)}</span>
                          </div>
                          <div className="metaRow">
                            <span className="metaLabel">Opdateret</span>
                            <span className="metaVal">{fmtDate(a.updated_at)}</span>
                          </div>
                        </div>
                      </div>

                      <div className="cardFooter">
                        <div className="idTag">#{a.id}</div>
                      </div>
                      
                      <div className="glow" aria-hidden="true" />
                    </article>
                  )
                })}
              </div>
            )}
          </div>
        </main>
        
        <div className="bgGlow" aria-hidden="true" />
        <Footer />
      </div>
    </>
  )
}

const styles = `
@keyframes pageEnter {
  from { opacity: 0; transform: translateY(12px); }
  to { opacity: 1; transform: translateY(0); }
}

.page {
  min-height: 100vh;
  color: #fff;
  background: #000;
  position: relative;
  overflow-x: hidden;
  animation: pageEnter 0.4s ease-out;
}

.content { padding-top: 120px; padding-bottom: 80px; position: relative; z-index: 2; }
.container { width: min(1100px, calc(100% - 48px)); margin: 0 auto; }

.hero { text-align: center; margin-bottom: 40px; }
.heroTitle { font-size: clamp(32px, 5vw, 48px); font-weight: 700; margin: 0 0 10px; letter-spacing: -0.02em; }
.heroTitle span { 
  background: linear-gradient(135deg, #fff 0%, #a5b4fc 100%);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
}
.heroSub { color: rgba(255,255,255,0.6); font-size: 16px; margin: 0 auto; max-width: 600px; }

.toolbar {
  display: flex;
  flex-wrap: wrap;
  gap: 16px;
  justify-content: space-between;
  margin-bottom: 32px;
  background: rgba(255,255,255,0.03);
  border: 1px solid rgba(255,255,255,0.08);
  padding: 16px;
  border-radius: 16px;
  backdrop-filter: blur(10px);
  position: relative;
  overflow: hidden;
}
.toolbar::before {
  content: "";
  position: absolute;
  top: 0;
  left: -100%;
  width: 100%;
  height: 100%;
  background: linear-gradient(90deg, transparent, rgba(99, 102, 241, 0.05), transparent);
  animation: shimmer 4s infinite;
}

@keyframes shimmer {
  0% { transform: translateX(-100%); }
  100% { transform: translateX(100%); }
}

.searchBox {
  flex: 1;
  min-width: 280px;
  display: flex;
  align-items: center;
  gap: 10px;
  background: rgba(0,0,0,0.2);
  border: 1px solid rgba(255,255,255,0.1);
  border-radius: 10px;
  padding: 0 12px;
  height: 42px;
  transition: all 0.3s cubic-bezier(0.2, 0.8, 0.2, 1);
  position: relative;
  z-index: 1;
}
.searchBox:focus-within { 
  border-color: rgba(99, 102, 241, 0.5); 
  box-shadow: 0 0 0 1px rgba(99, 102, 241, 0.3), 0 0 20px rgba(99, 102, 241, 0.2);
  transform: translateY(-1px);
}
.searchBox svg { width: 18px; height: 18px; color: rgba(255,255,255,0.5); transition: color 0.3s; }
.searchBox:focus-within svg { color: #6366f1; }
.searchBox input {
  background: transparent;
  border: none;
  outline: none;
  color: #fff;
  width: 100%;
  font-size: 14px;
}

.filters { display: flex; gap: 10px; flex-wrap: wrap; }
.filters select {
  height: 42px;
  padding: 0 32px 0 12px;
  border-radius: 10px;
  border: 1px solid rgba(255,255,255,0.1);
  background: rgba(0,0,0,0.2);
  color: rgba(255,255,255,0.9);
  font-size: 14px;
  cursor: pointer;
  appearance: none;
  background-image: url("data:image/svg+xml;charset=UTF-8,%3csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='white' stroke-width='2' stroke-linecap='round' stroke-linejoin='round'%3e%3cpolyline points='6 9 12 15 18 9'%3e%3c/polyline%3e%3c/svg%3e");
  background-repeat: no-repeat;
  background-position: right 8px center;
  background-size: 16px;
}
.filters select:hover { border-color: rgba(255,255,255,0.2); }

.grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(320px, 1fr));
  gap: 20px;
}

.card {
  background: linear-gradient(180deg, rgba(255,255,255,0.05) 0%, rgba(255,255,255,0.02) 100%);
  border: 1px solid rgba(255,255,255,0.08);
  border-radius: 20px;
  padding: 24px;
  position: relative;
  overflow: hidden;
  transition: all 0.4s cubic-bezier(0.2, 0.8, 0.2, 1);
  display: flex;
  flex-direction: column;
  gap: 20px;
}
.card::before {
  content: "";
  position: absolute;
  top: 0;
  left: -100%;
  width: 100%;
  height: 100%;
  background: linear-gradient(90deg, transparent, rgba(99, 102, 241, 0.1), transparent);
  transition: left 0.6s;
}
.card:hover::before { left: 100%; }
.card:hover {
  transform: translateY(-8px) scale(1.02);
  border-color: rgba(255,255,255,0.2);
  box-shadow: 0 25px 50px rgba(0,0,0,0.5), 0 0 30px rgba(99, 102, 241, 0.2);
}

.cardHeader { display: flex; justify-content: space-between; align-items: flex-start; }
.iconBox {
  width: 48px; height: 48px;
  border-radius: 14px;
  background: rgba(255,255,255,0.08);
  display: flex; align-items: center; justify-content: center;
  color: rgba(255,255,255,0.9);
  border: 1px solid rgba(255,255,255,0.05);
  transition: all 0.4s cubic-bezier(0.2, 0.8, 0.2, 1);
  position: relative;
}
.iconBox::before {
  content: "";
  position: absolute;
  inset: -4px;
  border-radius: 16px;
  background: inherit;
  filter: blur(10px);
  opacity: 0;
  transition: opacity 0.4s;
}
.card:hover .iconBox {
  transform: scale(1.15) rotate(-8deg);
  background: rgba(99, 102, 241, 0.15);
}
.card:hover .iconBox::before { opacity: 0.6; }
.iconBox svg { width: 24px; height: 24px; }

.statusBadge {
  padding: 6px 12px;
  border-radius: 99px;
  font-size: 12px;
  font-weight: 600;
  letter-spacing: 0.03em;
  text-transform: uppercase;
  border: 1px solid transparent;
  position: relative;
  overflow: hidden;
}
.statusBadge::before {
  content: "";
  position: absolute;
  top: 0;
  left: -100%;
  width: 100%;
  height: 100%;
  background: linear-gradient(90deg, transparent, rgba(255, 255, 255, 0.3), transparent);
  animation: shimmer 3s infinite;
}
.statusBadge.ok { background: rgba(74, 222, 128, 0.15); color: #4ade80; border-color: rgba(74, 222, 128, 0.2); }
.statusBadge.pending { background: rgba(251, 191, 36, 0.15); color: #fbbf24; border-color: rgba(251, 191, 36, 0.2); }
.statusBadge.info { background: rgba(96, 165, 250, 0.15); color: #60a5fa; border-color: rgba(96, 165, 250, 0.2); }
.statusBadge.danger { background: rgba(248, 113, 113, 0.15); color: #f87171; border-color: rgba(248, 113, 113, 0.2); }
.statusBadge.muted { background: rgba(255, 255, 255, 0.1); color: rgba(255, 255, 255, 0.6); }

@keyframes shimmer {
  0% { transform: translateX(-100%); }
  100% { transform: translateX(100%); }
}

.cardTitle { margin: 0; font-size: 20px; font-weight: 600; color: #fff; }

.cardMeta { display: grid; gap: 8px; }
.metaRow { display: flex; justify-content: space-between; font-size: 13px; border-bottom: 1px solid rgba(255,255,255,0.05); padding-bottom: 8px; }
.metaRow:last-child { border-bottom: none; padding-bottom: 0; }
.metaLabel { color: rgba(255,255,255,0.5); }
.metaVal { color: rgba(255,255,255,0.9); font-variant-numeric: tabular-nums; }

.cardFooter { margin-top: auto; padding-top: 10px; display: flex; justify-content: flex-end; }
.idTag {
  font-size: 11px;
  font-family: monospace;
  color: rgba(255,255,255,0.3);
  background: rgba(255,255,255,0.05);
  padding: 2px 6px;
  border-radius: 4px;
}

.glow {
  position: absolute;
  top: 0; left: 0; right: 0; height: 100px;
  background: radial-gradient(circle at top right, rgba(255,255,255,0.1), transparent 70%);
  opacity: 0;
  transition: opacity 0.3s;
  pointer-events: none;
}
.card:hover .glow { opacity: 1; }

.card.ok { border-top: 2px solid rgba(74, 222, 128, 0.5); }
.card.pending { border-top: 2px solid rgba(251, 191, 36, 0.5); }
.card.info { border-top: 2px solid rgba(96, 165, 250, 0.5); }
.card.danger { border-top: 2px solid rgba(248, 113, 113, 0.5); }

.loadingState { text-align: center; padding: 60px; color: rgba(255,255,255,0.5); }
.spinner {
  width: 40px; height: 40px; border: 3px solid rgba(255,255,255,0.1);
  border-top-color: #fff; border-radius: 50%;
  animation: spin 1s linear infinite;
  margin: 0 auto 16px;
}
@keyframes spin { to { transform: rotate(360deg); } }

.errorBanner {
  background: rgba(248, 113, 113, 0.1); border: 1px solid rgba(248, 113, 113, 0.3);
  color: #fca5a5; padding: 16px; border-radius: 12px; text-align: center;
}

.emptyState {
  text-align: center; padding: 60px 20px;
  background: rgba(255,255,255,0.02); border-radius: 20px;
  border: 1px dashed rgba(255,255,255,0.1);
}
.emptyIcon { font-size: 48px; margin-bottom: 16px; opacity: 0.5; }
.emptyTitle { font-size: 18px; font-weight: 600; margin-bottom: 8px; }
.emptySub { color: rgba(255,255,255,0.5); font-size: 14px; max-width: 400px; margin: 0 auto; }

.bgGlow {
  position: absolute;
  left: 50%;
  top: 100px;
  transform: translateX(-50%);
  width: min(900px, 90vw);
  height: 600px;
  background: radial-gradient(circle at center, rgba(100, 100, 255, 0.12), rgba(139, 92, 246, 0.08) 40%, rgba(0,0,0,0) 70%);
  filter: blur(80px);
  pointer-events: none;
  z-index: 1;
  animation: float 8s ease-in-out infinite;
}

@keyframes float {
  0%, 100% { transform: translateX(-50%) translateY(0px); }
  50% { transform: translateX(-50%) translateY(-30px); }
}
`
