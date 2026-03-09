import { useEffect, useMemo, useState } from "react"
import {
  Activity, AlertTriangle, CheckCircle, Clock, Info,
  Globe, Zap, ShieldAlert, Save, X, Circle
} from "lucide-react"

const PAGES = [
  { path: "/", label: "Forside", icon: "🏠" },
  { path: "/ansogninger", label: "Ansøgningsportal", icon: "📋" },
  { path: "/mine-ansogninger", label: "Mine Ansøgninger", icon: "📁" },
  { path: "/dashboard", label: "Bruger Dashboard", icon: "🖥️" },
  { path: "/fivem", label: "FiveM Panel", icon: "🎮" },
  { path: "/om", label: "Om Os", icon: "ℹ️" },
  { path: "/admin", label: "Admin Panel", icon: "⚠️", warn: true },
]

const INCIDENT_TYPES = [
  { value: "investigating", label: "Undersøger", color: "#f87171" },
  { value: "identified", label: "Identificeret", color: "#facc15" },
  { value: "monitoring", label: "Overvåger", color: "#60a5fa" },
  { value: "resolved", label: "Løst", color: "#4ade80" },
]

const PRESETS = [
  { icon: AlertTriangle, label: "Nedbrud", color: "#f87171", data: { title: "Service Ude af Drift", message: "Vi undersøger i øjeblikket problemer med hjemmesiden.", type: "investigating" } },
  { icon: Clock, label: "Vedligehold", color: "#60a5fa", data: { title: "Planlagt Vedligeholdelse", message: "Vi opdaterer systemet. Forventet nedetid: 30 min.", type: "monitoring" } },
  { icon: Activity, label: "Langsom", color: "#facc15", data: { title: "Performance Problemer", message: "Vi oplever langsomme svartider og arbejder på en løsning.", type: "identified" } },
  { icon: CheckCircle, label: "Løst", color: "#4ade80", data: { title: "Problemer Løst", message: "Alle systemer kører normalt igen.", type: "resolved" } },
]

export default function StaffStatusPage() {
  const [sysStatus, setSysStatus] = useState<any>(null)
  const [sysForm, setSysForm] = useState({
    title: "", message: "", type: "investigating",
    pages: {} as Record<string, boolean>
  })
  const [sysLoading, setSysLoading] = useState(false)
  const [saved, setSaved] = useState(false)

  const API_BASE = useMemo(() => {
    const raw = import.meta.env.VITE_API_BASE_URL || ""
    return raw.replace(/\/$/, "")
  }, [])

  useEffect(() => {
    fetch(`${API_BASE}/api/system/incident`)
      .then(r => r.json())
      .then(d => {
        if (d?.status) {
          setSysStatus(d.status)
          setSysForm({
            title: d.status.title || "Service Ude af Drift",
            message: d.status.message || "Vi undersøger i øjeblikket problemer med hjemmesiden.",
            type: d.status.type || "investigating",
            pages: d.status.pages || {},
          })
        }
      })
      .catch(() => {})
  }, [API_BASE])

  const updateSystemStatus = async (active: boolean, specificPage?: { path: string; val: boolean }) => {
    setSysLoading(true)
    let payload: any = { active, ...sysForm }
    if (specificPage) {
      payload.pages = { ...sysForm.pages, [specificPage.path]: specificPage.val }
      payload.active = sysStatus.active
    }
    try {
      const res = await fetch(`${API_BASE}/api/admin/system/incident`, {
        method: "POST",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      })
      const data = await res.json()
      if (data?.status) {
        setSysStatus(data.status)
        setSysForm(prev => ({ ...prev, pages: data.status.pages || prev.pages }))
        setSaved(true)
        setTimeout(() => setSaved(false), 2000)
      }
    } catch {}
    setSysLoading(false)
  }

  const applyPreset = (data: { title: string; message: string; type: string }) => {
    setSysForm(prev => ({ ...prev, ...data }))
  }

  const typeConfig = INCIDENT_TYPES.find(t => t.value === sysForm.type) || INCIDENT_TYPES[0]

  if (!sysStatus) {
    return <div className="ss-loading"><div className="ss-spinner" /><span>Indlæser status...</span></div>
  }

  const affectedPages = PAGES.filter(p => sysForm.pages[p.path])

  return (
    <div className="ss-wrap">
      <div className="ss-topbar">
        <div>
          <h2 className="ss-title">System Status & Incidents</h2>
          <p className="ss-sub">Administrer systemets driftsstatus og informer brugerne</p>
        </div>
        <button
          className={`ss-global-btn ${sysStatus.active ? "active" : "inactive"}`}
          onClick={() => updateSystemStatus(!sysStatus.active)}
          disabled={sysLoading}
        >
          {sysStatus.active ? (
            <><CheckCircle size={16} /> Deaktiver Incident</>
          ) : (
            <><ShieldAlert size={16} /> Aktivér Global Incident</>
          )}
        </button>
      </div>

      <div className="ss-status-bar">
        <div className={`ss-live-status ${sysStatus.active ? "incident" : "ok"}`}>
          <div className="ss-live-dot" />
          <span className="ss-live-label">{sysStatus.active ? "Aktiv Incident" : "Alle Systemer Operationelle"}</span>
          {sysStatus.active && <span className="ss-live-type" style={{ color: typeConfig.color }}>{typeConfig.label}</span>}
        </div>
        {sysStatus.active && sysStatus.activated_by && (
          <div className="ss-activated-by">
            {sysStatus.activated_by_avatar ? (
              <img src={sysStatus.activated_by_avatar} alt={sysStatus.activated_by} className="ss-activator-avatar" />
            ) : (
              <div className="ss-activator-avatar-placeholder">
                {sysStatus.activated_by === 'Automatisk System' ? '🤖' : '👤'}
              </div>
            )}
            <span className="ss-activator-text">
              Aktiveret af <strong>{sysStatus.activated_by}</strong>
            </span>
          </div>
        )}
        {affectedPages.length > 0 && (
          <div className="ss-affected">
            <span>{affectedPages.length} side{affectedPages.length !== 1 ? "r" : ""} påvirket:</span>
            {affectedPages.map(p => <span key={p.path} className="ss-page-chip">{p.icon} {p.label}</span>)}
          </div>
        )}
      </div>

      <div className="ss-grid">
        <div className="ss-card">
          <div className="ss-card-header">
            <div className="ss-card-title"><Info size={18} /> Incident Besked</div>
          </div>
          <div className="ss-card-body">
            <div className="ss-presets">
              {PRESETS.map((p, i) => (
                <button key={i} className="ss-preset" style={{ "--pc": p.color } as any} onClick={() => applyPreset(p.data)}>
                  <p.icon size={14} />
                  {p.label}
                </button>
              ))}
            </div>

            <div className="ss-fields">
              <div className="ss-field">
                <label>Titel</label>
                <input value={sysForm.title} onChange={e => setSysForm(p => ({ ...p, title: e.target.value }))} placeholder="Incident titel..." />
              </div>

              <div className="ss-field">
                <label>Type</label>
                <div className="ss-type-grid">
                  {INCIDENT_TYPES.map(t => (
                    <button
                      key={t.value}
                      className={`ss-type-btn ${sysForm.type === t.value ? "active" : ""}`}
                      style={{ "--tc": t.color } as any}
                      onClick={() => setSysForm(p => ({ ...p, type: t.value }))}
                    >
                      <Circle size={8} style={{ fill: t.color, color: t.color }} />
                      {t.label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="ss-field">
                <label>Besked til brugere</label>
                <textarea value={sysForm.message} onChange={e => setSysForm(p => ({ ...p, message: e.target.value }))} rows={4} placeholder="Beskriv hvad der foregår..." />
              </div>
            </div>

            <div className="ss-card-footer">
              <button
                className="ss-save-btn"
                onClick={() => updateSystemStatus(sysStatus.active)}
                disabled={sysLoading}
              >
                {sysLoading ? <div className="ss-spinner small" /> : <Save size={15} />}
                Gem Indstillinger
              </button>
              {saved && <span className="ss-saved-msg"><CheckCircle size={14} /> Gemt</span>}
            </div>
          </div>
        </div>

        <div className="ss-card">
          <div className="ss-card-header">
            <div className="ss-card-title"><Globe size={18} /> Side Kontrol</div>
          </div>
          <div className="ss-card-body">
            <p className="ss-hint">Aktivér vedligeholdelse for specifikke sider. Brugere vil se en advarsel på de valgte sider.</p>
            <div className="ss-page-list">
              {PAGES.map(p => (
                <div key={p.path} className={`ss-page-item ${sysForm.pages[p.path] ? "on" : ""} ${p.warn ? "warn" : ""}`}>
                  <div className="ss-page-icon">{p.icon}</div>
                  <div className="ss-page-info">
                    <div className="ss-page-label">{p.label}</div>
                    <div className="ss-page-path">{p.path}</div>
                  </div>
                  <label className="ss-toggle">
                    <input
                      type="checkbox"
                      checked={!!sysForm.pages[p.path]}
                      onChange={e => updateSystemStatus(sysStatus.active, { path: p.path, val: e.target.checked })}
                    />
                    <span className="ss-toggle-track">
                      <span className="ss-toggle-thumb" />
                    </span>
                  </label>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      <style>{`
        .ss-wrap { animation: ssFade 0.4s ease-out; }
        @keyframes ssFade { from { opacity: 0; transform: translateY(12px); } to { opacity: 1; transform: translateY(0); } }

        .ss-topbar {
          display: flex; justify-content: space-between; align-items: flex-start;
          gap: 16px; margin-bottom: 24px; flex-wrap: wrap;
        }
        .ss-title {
          font-size: 26px; font-weight: 800; margin: 0 0 4px; letter-spacing: -0.03em;
          background: linear-gradient(135deg, #fff 0%, #94a3b8 100%);
          -webkit-background-clip: text; -webkit-text-fill-color: transparent;
        }
        .ss-sub { font-size: 13px; color: var(--text-muted); margin: 0; }

        .ss-global-btn {
          display: flex; align-items: center; gap: 9px;
          padding: 11px 22px; border-radius: 13px; border: 1px solid; cursor: pointer;
          font-size: 14px; font-weight: 700; transition: all 0.2s;
        }
        .ss-global-btn.inactive {
          background: rgba(239,68,68,0.1); border-color: rgba(239,68,68,0.2); color: #f87171;
        }
        .ss-global-btn.inactive:hover { background: rgba(239,68,68,0.2); transform: translateY(-2px); box-shadow: 0 8px 20px rgba(239,68,68,0.15); }
        .ss-global-btn.active {
          background: rgba(74,222,128,0.1); border-color: rgba(74,222,128,0.2); color: #4ade80;
        }
        .ss-global-btn.active:hover { background: rgba(74,222,128,0.2); transform: translateY(-2px); }
        .ss-global-btn:disabled { opacity: 0.5; cursor: not-allowed; transform: none !important; }

        /* Status bar */
        .ss-status-bar {
          background: rgba(255,255,255,0.025); border: 1px solid rgba(255,255,255,0.06);
          border-radius: 14px; padding: 14px 20px; margin-bottom: 24px;
          display: flex; align-items: center; gap: 20px; flex-wrap: wrap;
        }
        .ss-live-status { display: flex; align-items: center; gap: 10px; }
        .ss-live-dot {
          width: 10px; height: 10px; border-radius: 50%; flex-shrink: 0;
        }
        .ss-live-status.ok .ss-live-dot { background: #4ade80; box-shadow: 0 0 8px rgba(74,222,128,0.6); }
        .ss-live-status.incident .ss-live-dot {
          background: #f87171; box-shadow: 0 0 8px rgba(248,113,113,0.6);
          animation: ssPulse 1.5s infinite;
        }
        @keyframes ssPulse { 0%,100%{opacity:1} 50%{opacity:0.4} }
        .ss-live-label { font-size: 14px; font-weight: 600; color: #fff; }
        .ss-live-type { font-size: 12px; font-weight: 700; padding: 2px 8px; border-radius: 20px; }
        
        .ss-activated-by {
          display: flex; align-items: center; gap: 10px;
          padding: 6px 12px; border-radius: 10px;
          background: rgba(99,102,241,0.1); border: 1px solid rgba(99,102,241,0.2);
        }
        .ss-activator-avatar {
          width: 28px; height: 28px; border-radius: 50%;
          border: 2px solid rgba(99,102,241,0.4); object-fit: cover;
        }
        .ss-activator-avatar-placeholder {
          width: 28px; height: 28px; border-radius: 50%;
          background: rgba(99,102,241,0.2); border: 2px solid rgba(99,102,241,0.3);
          display: flex; align-items: center; justify-content: center;
          font-size: 14px;
        }
        .ss-activator-text {
          font-size: 12px; color: rgba(255,255,255,0.7);
        }
        .ss-activator-text strong {
          color: #a5b4fc; font-weight: 700;
        }
        
        .ss-affected { display: flex; align-items: center; gap: 8px; flex-wrap: wrap; }
        .ss-affected span:first-child { font-size: 12px; color: var(--text-muted); }
        .ss-page-chip {
          font-size: 11px; font-weight: 600; background: rgba(248,113,113,0.1);
          border: 1px solid rgba(248,113,113,0.2); color: #fca5a5;
          padding: 3px 9px; border-radius: 20px;
        }

        /* Grid */
        .ss-grid { display: grid; grid-template-columns: 1.5fr 1fr; gap: 20px; }

        .ss-card {
          background: rgba(255,255,255,0.025); border: 1px solid rgba(255,255,255,0.06);
          border-radius: 20px; overflow: hidden; backdrop-filter: blur(16px);
        }
        .ss-card-header {
          padding: 18px 22px; border-bottom: 1px solid rgba(255,255,255,0.05);
          background: rgba(255,255,255,0.02);
        }
        .ss-card-title { font-size: 14px; font-weight: 700; color: #fff; display: flex; align-items: center; gap: 9px; }
        .ss-card-body { padding: 20px 22px; }

        /* Presets */
        .ss-presets { display: flex; gap: 8px; flex-wrap: wrap; margin-bottom: 20px; }
        .ss-preset {
          display: flex; align-items: center; gap: 7px;
          padding: 7px 13px; border-radius: 10px; border: 1px solid rgba(255,255,255,0.1);
          background: rgba(255,255,255,0.04); color: var(--text-muted);
          font-size: 12px; font-weight: 600; cursor: pointer; transition: all 0.2s;
        }
        .ss-preset:hover { background: rgba(255,255,255,0.08); color: var(--pc); border-color: var(--pc, rgba(255,255,255,0.2)); transform: translateY(-2px); }

        .ss-fields { display: flex; flex-direction: column; gap: 16px; }
        .ss-field { display: flex; flex-direction: column; gap: 8px; }
        .ss-field label { font-size: 11px; font-weight: 700; color: var(--text-muted); text-transform: uppercase; letter-spacing: 0.07em; }
        .ss-field input, .ss-field textarea {
          background: rgba(0,0,0,0.3); border: 1px solid rgba(255,255,255,0.1);
          border-radius: 12px; color: #fff; padding: 11px 14px; font-family: inherit; font-size: 14px;
          outline: none; resize: vertical; transition: all 0.2s;
        }
        .ss-field input:focus, .ss-field textarea:focus {
          border-color: rgba(99,102,241,0.5); box-shadow: 0 0 0 3px rgba(99,102,241,0.1);
        }

        /* Type grid */
        .ss-type-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 8px; }
        .ss-type-btn {
          display: flex; align-items: center; gap: 8px; padding: 9px 14px;
          border-radius: 10px; border: 1px solid rgba(255,255,255,0.1);
          background: rgba(255,255,255,0.03); color: var(--text-muted);
          font-size: 13px; font-weight: 600; cursor: pointer; transition: all 0.2s;
        }
        .ss-type-btn:hover { background: rgba(255,255,255,0.06); color: var(--tc); }
        .ss-type-btn.active { background: rgba(255,255,255,0.06); color: var(--tc); border-color: var(--tc, rgba(255,255,255,0.2)); }

        .ss-card-footer { margin-top: 20px; display: flex; align-items: center; gap: 14px; }
        .ss-save-btn {
          display: flex; align-items: center; gap: 8px;
          padding: 10px 22px; border-radius: 11px; border: none; cursor: pointer;
          background: rgba(99,102,241,0.2); border: 1px solid rgba(99,102,241,0.3);
          color: #a5b4fc; font-size: 13px; font-weight: 700; transition: all 0.2s;
        }
        .ss-save-btn:hover:not(:disabled) { background: rgba(99,102,241,0.3); transform: translateY(-1px); }
        .ss-save-btn:disabled { opacity: 0.5; cursor: not-allowed; }
        .ss-saved-msg { display: flex; align-items: center; gap: 6px; font-size: 13px; font-weight: 600; color: #4ade80; }

        /* Hint */
        .ss-hint { font-size: 12.5px; color: var(--text-muted); margin: 0 0 16px; line-height: 1.5; }

        /* Page list */
        .ss-page-list { display: flex; flex-direction: column; gap: 8px; }
        .ss-page-item {
          display: flex; align-items: center; gap: 12px;
          padding: 12px 14px; border-radius: 13px; border: 1px solid rgba(255,255,255,0.05);
          background: rgba(255,255,255,0.025); transition: all 0.2s;
        }
        .ss-page-item:hover { background: rgba(255,255,255,0.04); }
        .ss-page-item.on { border-color: rgba(248,113,113,0.2); background: rgba(248,113,113,0.05); }
        .ss-page-item.warn.on { border-color: rgba(250,204,21,0.3); background: rgba(250,204,21,0.05); }
        .ss-page-icon { font-size: 18px; flex-shrink: 0; }
        .ss-page-info { flex: 1; min-width: 0; }
        .ss-page-label { font-size: 13px; font-weight: 600; color: #fff; }
        .ss-page-path { font-size: 11px; color: var(--text-muted); font-family: monospace; margin-top: 2px; }

        /* Toggle */
        .ss-toggle { position: relative; display: inline-block; cursor: pointer; }
        .ss-toggle input { opacity: 0; width: 0; height: 0; position: absolute; }
        .ss-toggle-track {
          display: block; width: 44px; height: 24px; background: rgba(255,255,255,0.1);
          border-radius: 12px; transition: background 0.3s; position: relative;
        }
        .ss-toggle input:checked ~ .ss-toggle-track { background: #ef4444; }
        .ss-toggle-thumb {
          position: absolute; top: 3px; left: 3px;
          width: 18px; height: 18px; border-radius: 50%; background: #fff;
          transition: transform 0.3s cubic-bezier(0.2,0.8,0.2,1);
          box-shadow: 0 2px 6px rgba(0,0,0,0.3);
        }
        .ss-toggle input:checked ~ .ss-toggle-track .ss-toggle-thumb { transform: translateX(20px); }

        .ss-loading {
          display: flex; flex-direction: column; align-items: center; justify-content: center;
          height: 400px; gap: 16px; color: var(--text-muted);
        }
        .ss-spinner {
          width: 32px; height: 32px; border-radius: 50%;
          border: 2px solid rgba(255,255,255,0.1); border-top-color: #818cf8;
          animation: ssSpin 0.8s linear infinite;
        }
        .ss-spinner.small { width: 16px; height: 16px; }
        @keyframes ssSpin { to { transform: rotate(360deg); } }

        @media (max-width: 900px) { .ss-grid { grid-template-columns: 1fr; } }
      `}</style>
    </div>
  )
}
