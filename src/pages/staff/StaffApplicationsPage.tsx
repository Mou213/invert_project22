import { useEffect, useMemo, useState } from "react"
import {
  Search, CheckCircle, XCircle, Clock, MessageCircle,
  User, Calendar, FileText, ChevronDown, RefreshCw,
  Filter, SlidersHorizontal, Hash
} from "lucide-react"
import { FORMS } from "../applicationformpage"

type StatusTab = "all" | "pending" | "in_review" | "approved" | "rejected"

export default function StaffApplicationsPage() {
  const [apps, setApps] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [selected, setSelected] = useState<any>(null)
  const [detailTab, setDetailTab] = useState<"info" | "answers" | "action">("info")
  const [statusTab, setStatusTab] = useState<StatusTab>("pending")
  const [typeFilter, setTypeFilter] = useState("all")
  const [q, setQ] = useState("")
  const [actionLoading, setActionLoading] = useState(false)
  const [note, setNote] = useState("")
  const [interviewAt, setInterviewAt] = useState("")
  const [toast, setToast] = useState<{ msg: string; ok: boolean } | null>(null)

  const API_BASE = useMemo(() => {
    const raw = import.meta.env.VITE_API_BASE_URL || ""
    return raw.replace(/\/$/, "")
  }, [])

  const fetchApps = () => {
    setLoading(true)
    fetch(`${API_BASE}/api/admin/applications`, { credentials: "include" })
      .then(r => r.json())
      .then(d => { if (d?.items) setApps(d.items); setLoading(false) })
      .catch(() => setLoading(false))
  }

  useEffect(() => { fetchApps() }, [API_BASE])
  useEffect(() => { setNote(""); setInterviewAt(""); setDetailTab("info") }, [selected?.id])

  const showToast = (msg: string, ok: boolean) => {
    setToast({ msg, ok })
    setTimeout(() => setToast(null), 3000)
  }

  const updateStatus = async (id: number, status: string) => {
    setActionLoading(true)
    try {
      const action = status === "approved" ? "approve" : status === "rejected" ? "reject" : status === "in_review" ? "interview" : status
      const res = await fetch(`${API_BASE}/api/admin/applications/${id}/action`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ action, note, interviewAt: status === "in_review" ? interviewAt : "" }),
      })
      if (res.ok) {
        setApps(prev => prev.map(a => a.id === id ? { ...a, status } : a))
        if (selected?.id === id) setSelected((s: any) => ({ ...s, status }))
        setNote(""); setInterviewAt("")
        showToast("Status opdateret!", true)
      } else {
        showToast("Fejl ved opdatering", false)
      }
    } catch { showToast("Netværksfejl", false) }
    setActionLoading(false)
  }

  const counts: Record<string, number> = useMemo(() => ({
    all: apps.length,
    pending: apps.filter(a => a.status === "pending").length,
    in_review: apps.filter(a => a.status === "in_review").length,
    approved: apps.filter(a => a.status === "approved").length,
    rejected: apps.filter(a => a.status === "rejected").length,
  }), [apps])

  const filtered = apps.filter(a => {
    if (statusTab !== "all" && a.status !== statusTab) return false
    if (typeFilter !== "all" && a.type !== typeFilter) return false
    if (q) {
      const t = q.toLowerCase()
      return a.username?.toLowerCase().includes(t) || String(a.id).includes(t) || a.type.toLowerCase().includes(t)
    }
    return true
  })

  const STATUS_CONFIG: Record<string, { label: string; color: string; bg: string; icon: any }> = {
    approved: { label: "Godkendt", color: "#4ade80", bg: "rgba(74,222,128,0.1)", icon: CheckCircle },
    rejected: { label: "Afvist", color: "#f87171", bg: "rgba(248,113,113,0.1)", icon: XCircle },
    in_review: { label: "Samtale", color: "#60a5fa", bg: "rgba(96,165,250,0.1)", icon: MessageCircle },
    pending: { label: "Afventer", color: "#facc15", bg: "rgba(250,204,21,0.1)", icon: Clock },
  }

  const StatusBadge = ({ status }: { status: string }) => {
    const cfg = STATUS_CONFIG[status] || STATUS_CONFIG.pending
    const Icon = cfg.icon
    return (
      <span className="sa-badge" style={{ color: cfg.color, background: cfg.bg, border: `1px solid ${cfg.color}30` }}>
        <Icon size={11} /> {cfg.label}
      </span>
    )
  }

  const tabs: { key: StatusTab; label: string }[] = [
    { key: "pending", label: "Afventer" },
    { key: "in_review", label: "Samtale" },
    { key: "approved", label: "Godkendt" },
    { key: "rejected", label: "Afvist" },
    { key: "all", label: "Alle" },
  ]

  return (
    <div className="sa-wrap">
      {toast && (
        <div className={`sa-toast ${toast.ok ? "ok" : "err"}`}>{toast.msg}</div>
      )}

      <div className="sa-topbar">
        <div className="sa-title-block">
          <h2 className="sa-title">Ansøgninger</h2>
          <p className="sa-sub">Behandl og administrer indkomne ansøgninger</p>
        </div>
        <div className="sa-toolbar">
          <div className="sa-search">
            <Search size={15} />
            <input placeholder="Søg navn, type, ID..." value={q} onChange={e => setQ(e.target.value)} />
          </div>
          <div className="sa-select-wrap">
            <Filter size={14} />
            <select value={typeFilter} onChange={e => setTypeFilter(e.target.value)}>
              <option value="all">Alle typer</option>
              {Object.keys(FORMS).map(k => <option key={k} value={k}>{FORMS[k].title}</option>)}
            </select>
            <ChevronDown size={13} />
          </div>
          <button className="sa-refresh-btn" onClick={fetchApps} title="Genindlæs">
            <RefreshCw size={15} />
          </button>
        </div>
      </div>

      <div className="sa-tabs">
        {tabs.map(t => (
          <button
            key={t.key}
            className={`sa-tab ${statusTab === t.key ? "active" : ""}`}
            onClick={() => setStatusTab(t.key)}
          >
            {t.label}
            <span className="sa-tab-count">{counts[t.key]}</span>
          </button>
        ))}
      </div>

      <div className="sa-body">
        <div className="sa-list-col">
          {loading ? (
            <div className="sa-state"><div className="sa-spinner" /></div>
          ) : filtered.length === 0 ? (
            <div className="sa-state"><FileText size={36} /><span>Ingen ansøgninger</span></div>
          ) : (
            filtered.map(app => {
              const cfg = STATUS_CONFIG[app.status] || STATUS_CONFIG.pending
              return (
                <div
                  key={app.id}
                  className={`sa-item ${selected?.id === app.id ? "active" : ""}`}
                  onClick={() => setSelected(app)}
                >
                  <div className="sa-item-accent" style={{ background: cfg.color }} />
                  <div className="sa-item-body">
                    <div className="sa-item-row">
                      <span className="sa-item-type">{FORMS[app.type]?.title || app.type}</span>
                      <StatusBadge status={app.status} />
                    </div>
                    <div className="sa-item-user"><User size={12} /> {app.username}</div>
                    <div className="sa-item-meta">
                      <span><Hash size={11} />{app.id}</span>
                      <span><Calendar size={11} />{new Date(app.created_at).toLocaleDateString("da-DK")}</span>
                    </div>
                  </div>
                </div>
              )
            })
          )}
        </div>

        <div className={`sa-detail ${selected ? "has-item" : ""}`}>
          {!selected ? (
            <div className="sa-empty-state">
              <div className="sa-empty-icon"><FileText size={32} /></div>
              <h3>Vælg en ansøgning</h3>
              <p>Klik på en ansøgning i listen for at se detaljer og tage handling.</p>
            </div>
          ) : (
            <>
              <div className="sa-detail-header">
                <div className="sa-dh-main">
                  <div className="sa-dh-type">{FORMS[selected.type]?.title || selected.type}</div>
                  <StatusBadge status={selected.status} />
                </div>
                <div className="sa-dh-meta">
                  <span><User size={13} /> {selected.username}</span>
                  <span><Hash size={13} /> {selected.id}</span>
                  <span><Calendar size={13} /> {new Date(selected.created_at).toLocaleString("da-DK")}</span>
                </div>
              </div>

              <div className="sa-detail-tabs">
                {(["info", "answers", "action"] as const).map(t => (
                  <button key={t} className={`sa-dtab ${detailTab === t ? "active" : ""}`} onClick={() => setDetailTab(t)}>
                    {t === "info" ? "Oversigt" : t === "answers" ? "Svar" : "Handling"}
                  </button>
                ))}
              </div>

              <div className="sa-detail-body">
                {detailTab === "info" && (
                  <div className="sa-info-grid">
                    <div className="sa-info-card">
                      <div className="sa-info-label">Ansøger</div>
                      <div className="sa-info-val">{selected.username}</div>
                    </div>
                    <div className="sa-info-card">
                      <div className="sa-info-label">Type</div>
                      <div className="sa-info-val">{FORMS[selected.type]?.title || selected.type}</div>
                    </div>
                    <div className="sa-info-card">
                      <div className="sa-info-label">Status</div>
                      <div className="sa-info-val"><StatusBadge status={selected.status} /></div>
                    </div>
                    <div className="sa-info-card">
                      <div className="sa-info-label">Indsendt</div>
                      <div className="sa-info-val">{new Date(selected.created_at).toLocaleString("da-DK")}</div>
                    </div>
                    {selected.discord_id && (
                      <div className="sa-info-card">
                        <div className="sa-info-label">Discord ID</div>
                        <div className="sa-info-val mono">{selected.discord_id}</div>
                      </div>
                    )}
                    <div className="sa-info-card">
                      <div className="sa-info-label">Ansøgnings ID</div>
                      <div className="sa-info-val mono">#{selected.id}</div>
                    </div>
                  </div>
                )}

                {detailTab === "answers" && (
                  <div className="sa-answers">
                    {selected.answers && typeof selected.answers === "object" ? (
                      Object.entries(selected.answers as Record<string, any>).map(([k, v]) => {
                        const formDef = FORMS[selected.type]
                        const field = formDef?.fields.find((f: any) => f.key === k)
                        return (
                          <div key={k} className="sa-answer-card">
                            <div className="sa-answer-q">{field ? field.label : k}</div>
                            <div className="sa-answer-a">{String(v)}</div>
                          </div>
                        )
                      })
                    ) : (
                      <pre className="sa-raw">{JSON.stringify(selected.answers, null, 2)}</pre>
                    )}
                  </div>
                )}

                {detailTab === "action" && (
                  <div className="sa-action-form">
                    <div className="sa-field">
                      <label>Note til ansøger <span className="sa-opt">(valgfri)</span></label>
                      <textarea
                        value={note}
                        onChange={e => setNote(e.target.value)}
                        placeholder="Skriv en besked til ansøgeren via Discord DM..."
                        rows={3}
                      />
                    </div>
                    <div className="sa-field">
                      <label>Samtale tidspunkt <span className="sa-opt">(ved indkaldelse)</span></label>
                      <input type="datetime-local" value={interviewAt} onChange={e => setInterviewAt(e.target.value)} />
                    </div>

                    <div className="sa-action-btns">
                      <button
                        className="sa-action-btn approve"
                        disabled={actionLoading || selected.status === "approved"}
                        onClick={() => updateStatus(selected.id, "approved")}
                      >
                        <CheckCircle size={17} />
                        Godkend Ansøgning
                      </button>
                      <button
                        className="sa-action-btn interview"
                        disabled={actionLoading || selected.status === "in_review"}
                        onClick={() => updateStatus(selected.id, "in_review")}
                      >
                        <MessageCircle size={17} />
                        Indkald til Samtale
                      </button>
                      <button
                        className="sa-action-btn reject"
                        disabled={actionLoading || selected.status === "rejected"}
                        onClick={() => updateStatus(selected.id, "rejected")}
                      >
                        <XCircle size={17} />
                        Afvis Ansøgning
                      </button>
                    </div>

                    {actionLoading && (
                      <div className="sa-action-loading">
                        <div className="sa-spinner small" /> Behandler...
                      </div>
                    )}
                  </div>
                )}
              </div>
            </>
          )}
        </div>
      </div>

      <style>{`
        .sa-wrap { display: flex; flex-direction: column; gap: 20px; animation: saFade 0.4s ease-out; }
        @keyframes saFade { from { opacity: 0; transform: translateY(12px); } to { opacity: 1; transform: translateY(0); } }

        .sa-toast {
          position: fixed; top: 80px; right: 24px; z-index: 9999;
          padding: 12px 20px; border-radius: 12px; font-size: 13px; font-weight: 600;
          animation: saToast 0.3s ease-out;
          box-shadow: 0 8px 24px rgba(0,0,0,0.3);
        }
        .sa-toast.ok { background: rgba(74,222,128,0.15); border: 1px solid rgba(74,222,128,0.3); color: #4ade80; }
        .sa-toast.err { background: rgba(248,113,113,0.15); border: 1px solid rgba(248,113,113,0.3); color: #f87171; }
        @keyframes saToast { from { opacity: 0; transform: translateY(-8px); } to { opacity: 1; transform: translateY(0); } }

        .sa-topbar {
          display: flex; justify-content: space-between; align-items: flex-start;
          gap: 16px; flex-wrap: wrap;
        }
        .sa-title { font-size: 26px; font-weight: 800; margin: 0 0 4px; letter-spacing: -0.03em;
          background: linear-gradient(135deg, #fff 0%, #94a3b8 100%);
          -webkit-background-clip: text; -webkit-text-fill-color: transparent;
        }
        .sa-sub { font-size: 13px; color: var(--text-muted); margin: 0; }

        .sa-toolbar { display: flex; align-items: center; gap: 10px; flex-wrap: wrap; }

        .sa-search {
          display: flex; align-items: center; gap: 10px;
          background: rgba(255,255,255,0.05); border: 1px solid rgba(255,255,255,0.1);
          border-radius: 12px; padding: 0 14px; height: 38px; color: var(--text-muted);
          width: 220px;
        }
        .sa-search input { background: none; border: none; outline: none; color: #fff; font-size: 13px; width: 100%; }

        .sa-select-wrap {
          display: flex; align-items: center; gap: 8px;
          background: rgba(255,255,255,0.05); border: 1px solid rgba(255,255,255,0.1);
          border-radius: 12px; padding: 0 12px; height: 38px; color: var(--text-muted);
          position: relative;
        }
        .sa-select-wrap select {
          background: none; border: none; outline: none; color: #fff; font-size: 13px;
          cursor: pointer; appearance: none; padding-right: 4px;
        }

        .sa-refresh-btn {
          width: 38px; height: 38px; border-radius: 10px; border: 1px solid rgba(255,255,255,0.1);
          background: rgba(255,255,255,0.05); color: var(--text-muted); cursor: pointer;
          display: flex; align-items: center; justify-content: center; transition: all 0.2s;
        }
        .sa-refresh-btn:hover { background: rgba(255,255,255,0.1); color: #fff; }

        /* Status tabs */
        .sa-tabs {
          display: flex; gap: 4px;
          background: rgba(255,255,255,0.03); border: 1px solid rgba(255,255,255,0.06);
          border-radius: 14px; padding: 5px;
        }
        .sa-tab {
          flex: 1; display: flex; align-items: center; justify-content: center; gap: 7px;
          padding: 8px 12px; border-radius: 10px; border: none; background: none; cursor: pointer;
          font-size: 13px; font-weight: 600; color: var(--text-muted); transition: all 0.2s;
        }
        .sa-tab:hover { color: rgba(255,255,255,0.7); background: rgba(255,255,255,0.04); }
        .sa-tab.active { background: rgba(99,102,241,0.12); color: #c7d2fe; border: 1px solid rgba(99,102,241,0.2); }
        .sa-tab-count {
          font-size: 11px; background: rgba(255,255,255,0.08); padding: 2px 6px; border-radius: 20px;
        }
        .sa-tab.active .sa-tab-count { background: rgba(99,102,241,0.2); }

        /* Body */
        .sa-body {
          display: grid; grid-template-columns: 320px 1fr; gap: 18px;
          min-height: 560px;
        }

        /* List */
        .sa-list-col {
          background: rgba(255,255,255,0.025); border: 1px solid rgba(255,255,255,0.06);
          border-radius: 18px; overflow-y: auto; max-height: 680px;
          display: flex; flex-direction: column; gap: 4px; padding: 10px;
        }
        .sa-item {
          display: flex; border-radius: 13px; overflow: hidden; cursor: pointer;
          border: 1px solid transparent; transition: all 0.2s; background: rgba(255,255,255,0.02);
        }
        .sa-item:hover { background: rgba(255,255,255,0.05); border-color: rgba(255,255,255,0.08); }
        .sa-item.active { background: rgba(99,102,241,0.08); border-color: rgba(99,102,241,0.25); }
        .sa-item-accent { width: 3px; flex-shrink: 0; }
        .sa-item-body { flex: 1; padding: 12px 14px; min-width: 0; }
        .sa-item-row { display: flex; justify-content: space-between; align-items: center; gap: 8px; margin-bottom: 6px; }
        .sa-item-type { font-weight: 700; font-size: 13px; color: #fff; }
        .sa-item-user { font-size: 12px; color: var(--text-muted); display: flex; align-items: center; gap: 5px; margin-bottom: 7px; }
        .sa-item-meta { display: flex; gap: 12px; }
        .sa-item-meta span { font-size: 11px; color: rgba(255,255,255,0.3); display: flex; align-items: center; gap: 4px; }

        .sa-badge {
          display: inline-flex; align-items: center; gap: 5px;
          font-size: 11px; font-weight: 700; padding: 3px 9px; border-radius: 20px;
          text-transform: uppercase; letter-spacing: 0.04em; flex-shrink: 0;
        }

        /* Detail */
        .sa-detail {
          background: rgba(255,255,255,0.025); border: 1px solid rgba(255,255,255,0.06);
          border-radius: 18px; overflow: hidden; display: flex; flex-direction: column;
        }

        .sa-empty-state {
          flex: 1; display: flex; flex-direction: column; align-items: center; justify-content: center;
          color: var(--text-muted); text-align: center; gap: 14px; padding: 40px;
        }
        .sa-empty-icon {
          width: 64px; height: 64px; border-radius: 20px; border: 1px solid rgba(255,255,255,0.08);
          background: rgba(255,255,255,0.03); display: flex; align-items: center; justify-content: center;
          color: rgba(255,255,255,0.2);
        }
        .sa-empty-state h3 { color: #fff; margin: 0; font-size: 17px; font-weight: 700; }
        .sa-empty-state p { margin: 0; font-size: 13px; max-width: 280px; line-height: 1.6; }

        .sa-detail-header {
          padding: 22px 26px; border-bottom: 1px solid rgba(255,255,255,0.06);
          background: rgba(255,255,255,0.02);
        }
        .sa-dh-main { display: flex; align-items: center; gap: 12px; margin-bottom: 12px; }
        .sa-dh-type { font-size: 22px; font-weight: 800; color: #fff; letter-spacing: -0.02em; }
        .sa-dh-meta { display: flex; gap: 16px; flex-wrap: wrap; }
        .sa-dh-meta span { display: flex; align-items: center; gap: 6px; font-size: 12.5px; color: var(--text-muted); }

        .sa-detail-tabs {
          display: flex; gap: 0; padding: 0 18px;
          border-bottom: 1px solid rgba(255,255,255,0.06);
          background: rgba(0,0,0,0.15);
        }
        .sa-dtab {
          padding: 12px 18px; background: none; border: none; cursor: pointer;
          font-size: 13px; font-weight: 600; color: var(--text-muted); transition: all 0.2s;
          border-bottom: 2px solid transparent; margin-bottom: -1px;
        }
        .sa-dtab:hover { color: rgba(255,255,255,0.7); }
        .sa-dtab.active { color: #c7d2fe; border-bottom-color: #6366f1; }

        .sa-detail-body { flex: 1; overflow-y: auto; padding: 24px 26px; }

        /* Info tab */
        .sa-info-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(200px, 1fr)); gap: 14px; }
        .sa-info-card {
          background: rgba(255,255,255,0.03); border: 1px solid rgba(255,255,255,0.06);
          border-radius: 14px; padding: 16px;
        }
        .sa-info-label { font-size: 11px; font-weight: 700; color: var(--text-muted); text-transform: uppercase; letter-spacing: 0.06em; margin-bottom: 8px; }
        .sa-info-val { font-size: 14px; color: #fff; font-weight: 600; }
        .sa-info-val.mono { font-family: monospace; font-size: 13px; }

        /* Answers tab */
        .sa-answers { display: flex; flex-direction: column; gap: 14px; }
        .sa-answer-card {
          background: rgba(255,255,255,0.03); border: 1px solid rgba(255,255,255,0.06);
          border-radius: 14px; padding: 16px 18px;
        }
        .sa-answer-q { font-size: 11px; font-weight: 700; color: var(--text-muted); text-transform: uppercase; letter-spacing: 0.06em; margin-bottom: 8px; }
        .sa-answer-a { color: #fff; font-size: 14px; line-height: 1.6; white-space: pre-wrap; }
        .sa-raw { font-family: monospace; font-size: 12px; color: var(--text-muted); background: rgba(0,0,0,0.3); padding: 16px; border-radius: 12px; overflow-x: auto; }

        /* Action tab */
        .sa-action-form { display: flex; flex-direction: column; gap: 20px; }
        .sa-field { display: flex; flex-direction: column; gap: 8px; }
        .sa-field label { font-size: 12px; font-weight: 700; color: var(--text-muted); text-transform: uppercase; letter-spacing: 0.06em; }
        .sa-opt { font-weight: 400; text-transform: none; letter-spacing: 0; }
        .sa-field input, .sa-field textarea {
          background: rgba(0,0,0,0.3); border: 1px solid rgba(255,255,255,0.1);
          border-radius: 12px; color: #fff; padding: 12px 14px; font-family: inherit; font-size: 13.5px;
          outline: none; resize: vertical; transition: all 0.2s;
        }
        .sa-field input:focus, .sa-field textarea:focus {
          border-color: rgba(99,102,241,0.5); box-shadow: 0 0 0 3px rgba(99,102,241,0.1);
        }

        .sa-action-btns { display: flex; flex-direction: column; gap: 10px; }
        .sa-action-btn {
          display: flex; align-items: center; justify-content: center; gap: 10px;
          padding: 15px; border-radius: 14px; border: 1px solid; cursor: pointer;
          font-size: 14px; font-weight: 700; transition: all 0.25s; width: 100%;
        }
        .sa-action-btn:disabled { opacity: 0.4; cursor: not-allowed; filter: grayscale(0.6); }
        .sa-action-btn.approve {
          background: rgba(74,222,128,0.08); border-color: rgba(74,222,128,0.2); color: #4ade80;
        }
        .sa-action-btn.approve:hover:not(:disabled) {
          background: rgba(74,222,128,0.16); transform: translateY(-2px); box-shadow: 0 8px 20px -4px rgba(74,222,128,0.2);
        }
        .sa-action-btn.interview {
          background: rgba(96,165,250,0.08); border-color: rgba(96,165,250,0.2); color: #60a5fa;
        }
        .sa-action-btn.interview:hover:not(:disabled) {
          background: rgba(96,165,250,0.16); transform: translateY(-2px); box-shadow: 0 8px 20px -4px rgba(96,165,250,0.2);
        }
        .sa-action-btn.reject {
          background: rgba(248,113,113,0.08); border-color: rgba(248,113,113,0.2); color: #f87171;
        }
        .sa-action-btn.reject:hover:not(:disabled) {
          background: rgba(248,113,113,0.16); transform: translateY(-2px); box-shadow: 0 8px 20px -4px rgba(248,113,113,0.2);
        }

        .sa-action-loading { display: flex; align-items: center; gap: 10px; color: var(--text-muted); font-size: 13px; }

        .sa-state {
          flex: 1; display: flex; flex-direction: column; align-items: center; justify-content: center;
          gap: 16px; color: var(--text-muted); font-size: 13px; min-height: 300px;
        }
        .sa-spinner {
          width: 28px; height: 28px; border-radius: 50%;
          border: 2px solid rgba(255,255,255,0.1); border-top-color: #818cf8;
          animation: saSpin 0.8s linear infinite;
        }
        .sa-spinner.small { width: 18px; height: 18px; }
        @keyframes saSpin { to { transform: rotate(360deg); } }

        @media (max-width: 900px) {
          .sa-body { grid-template-columns: 1fr; }
        }
      `}</style>
    </div>
  )
}
