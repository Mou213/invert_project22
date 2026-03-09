import { useEffect, useMemo, useState } from "react"
import Header from "../components/header"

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

export default function AdminApplicationsPage() {
  const [items, setItems] = useState<Item[]>([])
  const [error, setError] = useState<string | null>(null)

  const [selectedId, setSelectedId] = useState<number | null>(null)
  const [detail, setDetail] = useState<DetailItem | null>(null)
  const [detailError, setDetailError] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)
  const [actionType, setActionType] = useState<"approve" | "reject" | "interview" | "">("")
  const [note, setNote] = useState("")
  const [interviewAt, setInterviewAt] = useState("")
  const [q, setQ] = useState("")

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

  useEffect(() => {
    const id = setTimeout(() => { loadList() }, 0)
    return () => clearTimeout(id)
  }, [API_BASE])

  async function openRow(it: Item) {
    setSelectedId(it.id)
    await loadDetail(it.id)
    setActionType("")
    setNote("")
    setInterviewAt("")
  }

  async function doAction(action: "approve" | "reject" | "interview") {
    if (!selectedId) return
    setBusy(true)
    try {
      const res = await fetch(`${API_BASE}/api/admin/applications/${selectedId}/action`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ action, note, interviewAt }),
      })

      const data = await res.json().catch(() => null)

      if (!res.ok) {
        const msg =
          data?.details
            ? `${data.error || "fejl"}\n${data.details}`
            : data?.error || "Kunne ikke udføre handlingen"
        setDetailError(msg)
        setBusy(false)
        return
      }

      const nextStatus = data?.status
      setItems((prev) => prev.map((x) => (x.id === selectedId ? { ...x, status: nextStatus } : x)))
      setDetail((prev) => (prev ? { ...prev, status: nextStatus } : prev))
      setBusy(false)
      setActionType("")
      setNote("")
      setInterviewAt("")
    } catch {
      setDetailError("Kunne ikke udføre handlingen")
      setBusy(false)
    }
  }

  const prettyAnswers = useMemo(() => {
    if (!detail) return ""
    try {
      return JSON.stringify(detail.answers ?? {}, null, 2)
    } catch {
      return String(detail.answers ?? "")
    }
  }, [detail])

  const isWhitelist = (t?: string) => {
    const s = String(t || "").toLowerCase()
    return s === "allowlist" || s === "whitelist"
  }

  const filtered = useMemo(() => {
    const qq = q.trim().toLowerCase()
    if (!qq) return items
    return items.filter((it) => {
      const id = String(it.id)
      return (
        id.includes(qq) ||
        String(it.type).toLowerCase().includes(qq) ||
        String(it.username).toLowerCase().includes(qq) ||
        String(it.user_id).toLowerCase().includes(qq)
      )
    })
  }, [items, q])

  const byStatus = useMemo(() => {
    const g = {
      Afventer: filtered.filter((x) => x.status === "Afventer"),
      in_review: filtered.filter((x) => x.status === "in_review"),
      approved: filtered.filter((x) => x.status === "Godkendt"),
      rejected: filtered.filter((x) => x.status === "Afvist"),
    }
    return g
  }, [filtered])

  return (
    <>
      <style>{styles}</style>
      <div className="page">
        <Header />
        <main className="content">
          <div className="workbench">
            <aside className="sidebar">
              <div className="sideTop">
                <h1 className="title">Ansøgninger</h1>
                <p className="sub">Seneste indsendelser</p>
                {error && <div className="error">{error}</div>}
                <div className="searchBar">
                  <input
                    className="searchInput"
                    placeholder="Søg ID, type, bruger eller Discord ID"
                    value={q}
                    onChange={(e) => setQ(e.target.value)}
                  />
                </div>
              </div>
              <div className="kanban">
                <div className="col">
                  <div className="colHead">Afventer</div>
                  <div className="colList">
                    {byStatus.Afventer.map((it) => (
                      <button
                        key={it.id}
                        type="button"
                        onClick={() => openRow(it)}
                        className={`card ${selectedId === it.id ? "active" : ""}`}
                        aria-current={selectedId === it.id ? "true" : "false"}
                      >
                        <div className="cardTop">
                          <div className="mono">#{it.id}</div>
                          <div className="statusChip pending">pending</div>
                        </div>
                        <div className="pill">{it.type}</div>
                        <div className="cardFoot">
                          <div className="userName">{it.username}</div>
                          <div className="muted">{new Date(it.created_at).toLocaleString()}</div>
                        </div>
                      </button>
                    ))}
                  </div>
                </div>
                <div className="col">
                  <div className="colHead">Samtale</div>
                  <div className="colList">
                    {byStatus.in_review.map((it) => (
                      <button
                        key={it.id}
                        type="button"
                        onClick={() => openRow(it)}
                        className={`card ${selectedId === it.id ? "active" : ""}`}
                        aria-current={selectedId === it.id ? "true" : "false"}
                      >
                        <div className="cardTop">
                          <div className="mono">#{it.id}</div>
                          <div className="statusChip interview">samtale</div>
                        </div>
                        <div className="pill">{it.type}</div>
                        <div className="cardFoot">
                          <div className="userName">{it.username}</div>
                          <div className="muted">{new Date(it.created_at).toLocaleString()}</div>
                        </div>
                      </button>
                    ))}
                  </div>
                </div>
                <div className="col">
                  <div className="colHead">Godkendt</div>
                  <div className="colList">
                    {byStatus.approved.map((it) => (
                      <button
                        key={it.id}
                        type="button"
                        onClick={() => openRow(it)}
                        className={`card ${selectedId === it.id ? "active" : ""}`}
                        aria-current={selectedId === it.id ? "true" : "false"}
                      >
                        <div className="cardTop">
                          <div className="mono">#{it.id}</div>
                          <div className="statusChip approved">godkendt</div>
                        </div>
                        <div className="pill">{it.type}</div>
                        <div className="cardFoot">
                          <div className="userName">{it.username}</div>
                          <div className="muted">{new Date(it.created_at).toLocaleString()}</div>
                        </div>
                      </button>
                    ))}
                  </div>
                </div>
                <div className="col">
                  <div className="colHead">Afvist</div>
                  <div className="colList">
                    {byStatus.rejected.map((it) => (
                      <button
                        key={it.id}
                        type="button"
                        onClick={() => openRow(it)}
                        className={`card ${selectedId === it.id ? "active" : ""}`}
                        aria-current={selectedId === it.id ? "true" : "false"}
                      >
                        <div className="cardTop">
                          <div className="mono">#{it.id}</div>
                          <div className="statusChip rejected">afvist</div>
                        </div>
                        <div className="pill">{it.type}</div>
                        <div className="cardFoot">
                          <div className="userName">{it.username}</div>
                          <div className="muted">{new Date(it.created_at).toLocaleString()}</div>
                        </div>
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            </aside>
            <section className="panel">
              {!selectedId ? (
                <div className="panelEmpty">Vælg en ansøgning fra listen for at se detaljer og svare.</div>
              ) : detailError ? (
                <div className="error">{detailError}</div>
              ) : !detail ? (
                <div className="panelLoading">Indlæser ansøgning...</div>
              ) : (
                <div className="panelBody">
                  <div className="panelHeader">
                    <div>
                      <div className="panelTitle">#{detail.id} • {detail.type}</div>
                      <div className="panelSub">{detail.username} • {new Date(detail.created_at).toLocaleString()}</div>
                    </div>
                    <div className={`statusPill ${detail.status}`}>{detail.status}</div>
                  </div>
                  <div className="infoGrid">
                    <div className="infoCard">
                      <div className="infoLabel">Status</div>
                      <div className={`statusBadge ${detail.status}`}>{detail.status}</div>
                    </div>
                    <div className="infoCard">
                      <div className="infoLabel">Oprettet</div>
                      <div className="infoValue">{new Date(detail.created_at).toLocaleString()}</div>
                    </div>
                    <div className="infoCard">
                      <div className="infoLabel">Bruger</div>
                      <div className="infoValue">{detail.username}</div>
                      <div className="infoHint">{detail.user_id}</div>
                    </div>
                    <div className="infoCard">
                      <div className="infoLabel">Type</div>
                      <div className="infoValue">{detail.type}</div>
                    </div>
                  </div>

                  <div className="answersGlass">
                    <div className="answersHead">Svar / data</div>
                    <pre className="answersPre">{prettyAnswers}</pre>
                  </div>

                  <div className="historyBox">
                    <div className="historyHead">Historik</div>
                    <div className="historyItem">
                      <div className="dot" />
                      <div className="historyContent">
                        <div className="historyTitle">Create</div>
                        <div className="historyMeta">{new Date(detail.created_at).toLocaleString()} • {detail.username}</div>
                      </div>
                    </div>
                  </div>

                  {(actionType === "interview" || actionType === "reject") && (
                    <div className="fieldsGlass">
                      {actionType === "interview" && (
                        <>
                          <label className="field">
                            <div className="label">Tidspunkt</div>
                            <input className="input" type="datetime-local" value={interviewAt} onChange={(e) => setInterviewAt(e.target.value)} />
                          </label>
                          <label className="field">
                            <div className="label">Note (valgfri)</div>
                            <textarea className="area" rows={3} value={note} onChange={(e) => setNote(e.target.value)} placeholder="Detaljer, fx sted eller emner" />
                          </label>
                        </>
                      )}
                      {actionType === "reject" && (
                        <label className="field">
                          <div className="label">Begrundelse</div>
                          <textarea className="area" rows={3} value={note} onChange={(e) => setNote(e.target.value)} placeholder="Kort begrundelse for afvisning" />
                        </label>
                      )}
                      <div className="fieldsActions">
                        <button className="btn" type="button" disabled={busy} onClick={() => doAction(actionType)}>Bekræft</button>
                        <button className="btn ghost" type="button" onClick={() => { setActionType(""); setNote(""); setInterviewAt(""); }}>Annuller</button>
                      </div>
                    </div>
                  )}

                  <div className="bottomBar">
                    <div className="spacer" />
                    <div className="barActions">
                      <button className="btn danger" type="button" onClick={() => setActionType("reject")}>Afvis</button>
                      <button className="btn primary" type="button" disabled={busy} onClick={() => doAction("approve")}>Godkend</button>
                      <button className="btn ghost" type="button" disabled={!isWhitelist(detail.type)} aria-disabled={!isWhitelist(detail.type)} onClick={() => setActionType("interview")}>Indkald</button>
                    </div>
                  </div>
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
.page {
  min-height: 100vh;
  width: 100%;
  background: radial-gradient(circle at 50% 0%, rgba(255,255,255,0.10), rgba(0,0,0,0) 55%), #000;
  color: white;
  position: relative;
}
.workbench {
  width: min(1200px, calc(100% - 48px));
  margin: 0 auto;
  display: grid;
  grid-template-columns: 480px 1fr;
  gap: 16px;
}

.title { margin: 0 0 8px; font-size: 36px; font-weight: 600; }
.sub { margin: 0 0 18px; color: rgba(255,255,255,0.65); }

.searchBar { margin: 0 0 12px; }
.searchInput{
  width: 100%;
  height: 40px;
  border-radius: 12px;
  border: 1px solid rgba(255,255,255,0.18);
  background: rgba(255,255,255,0.06);
  color: rgba(255,255,255,0.95);
  padding: 0 12px;
}

.kanban{
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 12px;
}
.col{
  border: 1px solid rgba(255,255,255,0.10);
  border-radius: 14px;
  background: rgba(255,255,255,0.06);
  backdrop-filter: blur(10px);
  display:flex;
  flex-direction: column;
  min-height: 220px;
  box-shadow: 0 0 16px rgba(255,255,255,0.10);
}
.colHead{
  padding: 10px 12px;
  border-bottom: 1px solid rgba(255,255,255,0.08);
  font-size: 12px;
  letter-spacing: .06em;
  text-transform: uppercase;
  color: rgba(255,255,255,0.70);
}
.colList{ padding: 10px; display:flex; flex-direction: column; gap: 10px; }
.card{
  border-radius: 12px;
  border: 1px solid rgba(255,255,255,0.12);
  background: rgba(255,255,255,0.06);
  color: inherit;
  text-align: left;
  padding: 10px;
  display:flex;
  flex-direction: column;
  gap: 8px;
  cursor: pointer;
  box-shadow: 0 0 12px rgba(255,255,255,0.08);
}
.card:hover{ background: rgba(255,255,255,0.07); border-color: rgba(255,255,255,0.20); }
.card.active{ background: rgba(255,255,255,0.12); border-color: rgba(255,255,255,0.28); }
.cardTop{
  display:flex;
  align-items: center;
  justify-content: space-between;
}
.statusChip{
  height: 26px;
  padding: 0 10px;
  border-radius: 999px;
  border: 1px solid rgba(255,255,255,0.14);
  background: rgba(255,255,255,0.06);
  color: rgba(255,255,255,0.85);
  font-size: 12px;
  display:flex;
  align-items: center;
}
.statusChip.approved{ border-color: rgba(255,255,255,0.22); background: rgba(255,255,255,0.10); color: rgba(255,255,255,0.95); }
.statusChip.rejected{ border-color: rgba(255,77,79,0.25); background: rgba(255,77,79,0.10); color: rgba(255,77,79,0.95); }
.statusChip.interview{ border-color: rgba(255,255,255,0.22); background: rgba(255,255,255,0.10); color: rgba(191,219,254,0.95); }
.cardFoot{
  display:flex;
  align-items: center;
  justify-content: space-between;
}

.thead, .row {
  display: grid;
  grid-template-columns: 110px 160px 1fr 240px 140px;
  gap: 12px;
  padding: 12px 14px;
  align-items: center;
}

.thead {
  font-size: 12px;
  letter-spacing: .06em;
  text-transform: uppercase;
  color: rgba(255,255,255,0.65);
  border-bottom: 1px solid rgba(255,255,255,0.08);
}

.row {
  border-bottom: 1px solid rgba(255,255,255,0.06);
}

.row:last-child { border-bottom: 0; }

.rowBtn {
  width: 100%;
  background: transparent;
  border: 0;
  color: inherit;
  text-align: left;
  cursor: pointer;
}
.rowBtn:hover { background: rgba(255,255,255,0.03); }
.rowBtn.selected { background: rgba(255,255,255,0.06); }

.mono { font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace; }
.muted { color: rgba(255,255,255,0.55); font-size: 13px; }

.userCell { display:flex; flex-direction: column; gap: 2px; }
.userName { font-size: 14px; color: rgba(255,255,255,0.92); }
.userId { font-size: 12px; color: rgba(255,255,255,0.45); font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace; }

.pill {
  display:inline-flex;
  padding: 6px 10px;
  line-height: 1;
  border-radius: 999px;
  border: 1px solid rgba(255,255,255,0.22);
  background: rgba(255,255,255,0.08);
  color: rgba(255,255,255,0.95);
  width: fit-content;
  font-size: 12px;
}

.statusPill{
  display:inline-flex;
  justify-content: center;
  padding: 6px 10px;
  border-radius: 999px;
  border: 1px solid rgba(255,255,255,0.10);
  background: rgba(255,255,255,0.04);
  color: rgba(255,255,255,0.75);
  font-size: 12px;
  width: fit-content;
}
.statusPill.approved { border-color: rgba(255,255,255,0.25); background: rgba(255,255,255,0.10); color: rgba(255,255,255,0.95); }
.statusPill.rejected { border-color: rgba(255,77,79,0.25); background: rgba(255,77,79,0.10); color: rgba(255,77,79,0.95); }
.statusPill.interview { border-color: rgba(255,255,255,0.25); background: rgba(255,255,255,0.10); color: rgba(191,219,254,0.95); }

.error {
  margin-bottom: 14px;
  padding: 10px 12px;
  border-radius: 12px;
  border: 1px solid rgba(255,77,79,0.25);
  background: rgba(255,77,79,0.10);
}

.panel {
  border: 1px solid rgba(255,255,255,0.10);
  border-radius: 14px;
  background: rgba(255,255,255,0.06);
  backdrop-filter: blur(10px);
  min-height: 480px;
  overflow: hidden;
  display: flex;
  box-shadow: 0 0 18px rgba(255,255,255,0.10);
}
.panelEmpty, .panelLoading {
  padding: 18px;
  color: rgba(255,255,255,0.70);
}
.panelBody {
  display: flex;
  flex-direction: column;
  flex: 1;
}
.panelHeader {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  padding: 14px;
  border-bottom: 1px solid rgba(255,255,255,0.08);
}
.panelTitle { font-size: 18px; font-weight: 600; color: rgba(255,255,255,0.92); }
.panelSub { margin-top: 2px; font-size: 12px; color: rgba(255,255,255,0.55); }

.metaGrid{
  display:grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 10px;
  padding: 14px;
}

.metaCard{
  border: 1px solid rgba(255,255,255,0.08);
  background: rgba(0,0,0,0.18);
  border-radius: 14px;
  padding: 12px;
}

.metaLabel{ font-size: 11px; letter-spacing: .08em; text-transform: uppercase; color: rgba(255,255,255,0.55); }
.metaValue{ margin-top: 6px; font-size: 14px; color: rgba(255,255,255,0.90); }
.metaHint{ margin-top: 2px; font-size: 12px; color: rgba(255,255,255,0.45); font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace; }

.answersWrap{
  margin: 14px;
  border: 1px solid rgba(255,255,255,0.08);
  background: rgba(0,0,0,0.18);
  border-radius: 14px;
  overflow: hidden;
  flex: 1;
  display:flex;
  flex-direction: column;
}

.answersHead{
  padding: 12px;
  border-bottom: 1px solid rgba(255,255,255,0.08);
  font-size: 12px;
  font-weight: 600;
  letter-spacing: .06em;
  text-transform: uppercase;
  color: rgba(255,255,255,0.70);
}

.answersPre{
  margin: 0;
  padding: 12px;
  overflow: auto;
  font-size: 12px;
  line-height: 1.55;
  color: rgba(255,255,255,0.78);
  font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
}

.actionWrap{
  margin: 0 14px 14px;
  border: 1px solid rgba(255,255,255,0.08);
  background: rgba(0,0,0,0.18);
  border-radius: 14px;
  overflow: hidden;
}
.actionHead{
  padding: 12px;
  border-bottom: 1px solid rgba(255,255,255,0.08);
  font-size: 12px;
  font-weight: 600;
  letter-spacing: .06em;
  text-transform: uppercase;
  color: rgba(255,255,255,0.70);
}
.seg{
  display:flex;
  gap: 6px;
  padding: 12px;
}
.segBtn{
  height: 34px;
  padding: 0 12px;
  border-radius: 10px;
  border: 1px solid rgba(255,255,255,0.18);
  background: rgba(255,255,255,0.08);
  color: rgba(255,255,255,0.92);
  cursor: pointer;
}
.segBtn.active{ background: rgba(255,255,255,0.16); border-color: rgba(255,255,255,0.30); }
.segBtn[aria-disabled="true"]{ opacity: .6; cursor: not-allowed; }
.fields{ padding: 0 12px 12px; display:flex; flex-direction: column; gap: 10px; }
.field{ display:flex; flex-direction: column; gap: 6px; }
.label{ font-size: 12px; color: rgba(255,255,255,0.70); }
.input, .area{
  width: 100%;
  border-radius: 12px;
  border: 1px solid rgba(255,255,255,0.18);
  background: rgba(255,255,255,0.06);
  color: rgba(255,255,255,0.95);
  padding: 10px 12px;
}
.area{ min-height: 80px; }
.actionFooter{
  display:flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  border-top: 1px solid rgba(255,255,255,0.08);
  padding: 12px;
}
.preview{ font-size: 13px; color: rgba(255,255,255,0.80); }
.actionBtns{ display:flex; gap: 10px; }

.btn{
  height: 40px;
  padding: 0 14px;
  border-radius: 12px;
  border: 1px solid rgba(255,255,255,0.28);
  background: rgba(255,255,255,0.12);
  color: rgba(255,255,255,0.95);
  cursor: pointer;
}
.btn:hover{ background: rgba(255,255,255,0.16); border-color: rgba(255,255,255,0.40); }
.btn:disabled{ opacity: 0.6; cursor: not-allowed; }

.btn.danger{
  border-color: rgba(255,77,79,0.25);
  background: rgba(255,77,79,0.10);
  color: rgba(255,77,79,0.95);
}
.btn.danger:hover{ background: rgba(255,77,79,0.14); border-color: rgba(255,77,79,0.35); }

.btn.ghost{
  border-color: rgba(255,255,255,0.10);
  background: rgba(255,255,255,0.04);
  color: rgba(255,255,255,0.80);
}
.btn.ghost:hover{ background: rgba(255,255,255,0.06); }

.iconBtn{
  width: 38px;
  height: 38px;
  border-radius: 12px;
  border: 1px solid rgba(255,255,255,0.10);
  background: rgba(255,255,255,0.04);
  color: rgba(255,255,255,0.75);
  cursor: pointer;
}
.iconBtn:hover{ background: rgba(255,255,255,0.06); }

.infoGrid{
  display:grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 10px;
  padding: 14px;
}
.infoCard{
  border: 1px solid rgba(255,255,255,0.10);
  background: linear-gradient(180deg, rgba(255,255,255,0.06), rgba(255,255,255,0.03));
  border-radius: 14px;
  padding: 12px;
}
.infoLabel{ font-size: 12px; color: rgba(191,219,254,0.9); letter-spacing: .06em; text-transform: uppercase; }
.infoValue{ margin-top: 6px; font-size: 14px; color: rgba(255,255,255,0.92); }
.infoHint{ margin-top: 2px; font-size: 12px; color: rgba(255,255,255,0.45); font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace; }
.statusBadge{
  display:inline-flex;
  height: 28px;
  padding: 0 12px;
  border-radius: 999px;
  border: 1px solid rgba(255,255,255,0.14);
  align-items: center;
  color: rgba(255,255,255,0.85);
  background: rgba(255,255,255,0.06);
  width: fit-content;
  margin-top: 6px;
  font-size: 12px;
}
.statusBadge.approved{ border-color: rgba(255,255,255,0.22); background: rgba(255,255,255,0.10); color: rgba(255,255,255,0.95); }
.statusBadge.rejected{ border-color: rgba(255,77,79,0.25); background: rgba(255,77,79,0.10); color: rgba(255,77,79,0.95); }
.statusBadge.interview{ border-color: rgba(255,255,255,0.22); background: rgba(255,255,255,0.10); color: rgba(191,219,254,0.95); }
.statusBadge.pending{ border-color: rgba(255,255,255,0.14); background: rgba(255,255,255,0.06); }

.answersGlass{
  margin: 14px;
  border: 1px solid rgba(255,255,255,0.10);
  background: radial-gradient(1200px 400px at 80% 120%, rgba(255,255,255,0.06), rgba(255,255,255,0.02)), rgba(0,0,0,0.18);
  border-radius: 16px;
  overflow: hidden;
  flex: 1;
  display:flex;
  flex-direction: column;
  box-shadow: 0 0 18px rgba(255,255,255,0.10);
}

.historyBox{
  margin: 14px;
  border: 1px solid rgba(255,255,255,0.10);
  background: linear-gradient(180deg, rgba(255,255,255,0.06), rgba(255,255,255,0.03));
  border-radius: 16px;
  padding: 12px;
  box-shadow: 0 0 16px rgba(255,255,255,0.10);
}
.historyHead{
  font-size: 12px;
  font-weight: 600;
  letter-spacing: .06em;
  text-transform: uppercase;
  color: rgba(255,255,255,0.70);
  margin-bottom: 10px;
}
.historyItem{ display:flex; gap: 10px; align-items: flex-start; }
.dot{
  width: 10px; height: 10px; border-radius: 999px;
  background: rgba(119,200,255,0.9);
  margin-top: 4px;
}
.historyTitle{ font-size: 13px; color: rgba(255,255,255,0.92); }
.historyMeta{ font-size: 12px; color: rgba(255,255,255,0.65); }

.fieldsGlass{
  margin: 14px;
  border: 1px solid rgba(255,255,255,0.10);
  background: linear-gradient(180deg, rgba(255,255,255,0.06), rgba(255,255,255,0.03));
  border-radius: 16px;
  padding: 12px;
  box-shadow: 0 0 16px rgba(255,255,255,0.10);
}
.fieldsActions{ display:flex; gap: 10px; margin-top: 10px; }

.bottomBar{
  display:flex;
  align-items: center;
  justify-content: space-between;
  padding: 12px 14px;
}
.barActions{ display:flex; gap: 10px; }
.spacer{ flex: 1; }

.btn.primary{ border-color: rgba(119,200,255,0.25); background: rgba(119,200,255,0.20); color: rgba(235,245,255,0.98); }
.btn.primary:hover{ background: rgba(119,200,255,0.26); border-color: rgba(119,200,255,0.40); }

.hint{
  margin-left: auto;
  font-size: 12px;
  color: rgba(255,255,255,0.55);
}

@media (max-width: 1100px) {
  .workbench { grid-template-columns: 1fr; }
  .kanban { grid-template-columns: 1fr; }
}
`
