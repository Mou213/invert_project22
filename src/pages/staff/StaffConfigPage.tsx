import { useEffect, useMemo, useState } from "react"
import { Unlock, Lock, Save, RefreshCw, CheckCircle } from "lucide-react"
import { FORMS } from "../applicationformpage"

const FORM_DESCRIPTIONS: Record<string, string> = {
  allowlist: "Generel adgang til serveren for nye spillere",
  staff: "Ansøgning til at blive en del af staff-teamet",
  contentcreator: "Ansøg om Content Creator rolle og fordele",
  police: "Bliv en del af politikorpset (LSPD)",
  ambulance: "Bliv en del af ambulancetjenesten (EMS)",
  gang: "Registrér og godkend en ny bande",
  firma: "Ansøg om tilladelse til at drive virksomhed",
}

export default function StaffConfigPage() {
  const [appConfig, setAppConfig] = useState<Record<string, boolean>>({})
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState<string | null>(null)
  const [savedAll, setSavedAll] = useState(false)

  const API_BASE = useMemo(() => {
    const raw = import.meta.env.VITE_API_BASE_URL || ""
    return raw.replace(/\/$/, "")
  }, [])

  useEffect(() => {
    fetch(`${API_BASE}/api/admin/config/apps`, { credentials: "include" })
      .then(r => r.json())
      .then(d => { if (d?.config) setAppConfig(d.config); setLoading(false) })
      .catch(() => setLoading(false))
  }, [API_BASE])

  const saveConfig = async (config: Record<string, boolean>) => {
    await fetch(`${API_BASE}/api/admin/config/apps`, {
      method: "POST",
      credentials: "include",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ config }),
    })
  }

  const toggleApp = async (key: string, enabled: boolean) => {
    const newConfig = { ...appConfig, [key]: enabled }
    setAppConfig(newConfig)
    setSaving(key)
    try { await saveConfig(newConfig) } catch {}
    setSaving(null)
  }

  const setAll = async (value: boolean) => {
    const newConfig: Record<string, boolean> = {}
    Object.keys(FORMS).forEach(k => { newConfig[k] = value })
    setAppConfig(newConfig)
    setSavedAll(true)
    try { await saveConfig(newConfig) } catch {}
    setTimeout(() => setSavedAll(false), 2000)
  }

  const openCount = Object.values(appConfig).filter(Boolean).length
  const totalCount = Object.keys(FORMS).length

  return (
    <div className="sc-wrap">
      <div className="sc-topbar">
        <div>
          <h2 className="sc-title">Konfiguration</h2>
          <p className="sc-sub">Administrer hvilke ansøgningstyper der er åbne for brugere</p>
        </div>
        <div className="sc-actions">
          <button className="sc-btn outline" onClick={() => setAll(false)}>
            <Lock size={14} /> Luk alle
          </button>
          <button className="sc-btn primary" onClick={() => setAll(true)}>
            <Unlock size={14} /> Åbn alle
          </button>
          {savedAll && <span className="sc-saved"><CheckCircle size={14} /> Gemt</span>}
        </div>
      </div>

      <div className="sc-summary">
        <div className="sc-sum-stat">
          <span className="sc-sum-val" style={{ color: "#4ade80" }}>{openCount}</span>
          <span className="sc-sum-label">Åbne</span>
        </div>
        <div className="sc-sum-divider" />
        <div className="sc-sum-stat">
          <span className="sc-sum-val" style={{ color: "#f87171" }}>{totalCount - openCount}</span>
          <span className="sc-sum-label">Lukkede</span>
        </div>
        <div className="sc-sum-divider" />
        <div className="sc-sum-stat">
          <span className="sc-sum-val">{totalCount}</span>
          <span className="sc-sum-label">Total typer</span>
        </div>
        <div className="sc-progress-bar">
          <div className="sc-progress-fill" style={{ width: `${totalCount > 0 ? (openCount / totalCount) * 100 : 0}%` }} />
        </div>
      </div>

      {loading ? (
        <div className="sc-loading"><div className="sc-spinner" /></div>
      ) : (
        <div className="sc-grid">
          {Object.keys(FORMS).map(key => {
            const isOpen = appConfig[key] !== false
            const isSaving = saving === key
            return (
              <div key={key} className={`sc-card ${isOpen ? "open" : "closed"}`}>
                <div className="sc-card-top">
                  <div className={`sc-status-pill ${isOpen ? "open" : "closed"}`}>
                    {isOpen ? <Unlock size={11} /> : <Lock size={11} />}
                    {isOpen ? "Åben" : "Lukket"}
                  </div>
                  <label className="sc-toggle">
                    <input
                      type="checkbox"
                      checked={isOpen}
                      onChange={e => toggleApp(key, e.target.checked)}
                    />
                    <span className="sc-toggle-track">
                      <span className="sc-toggle-thumb" />
                    </span>
                  </label>
                </div>
                <div className="sc-card-body">
                  <div className="sc-card-name">{FORMS[key].title}</div>
                  <div className="sc-card-desc">{FORM_DESCRIPTIONS[key] || "Ingen beskrivelse"}</div>
                </div>
                <div className="sc-card-footer">
                  <span className="sc-card-key">{key}</span>
                  {isSaving && <span className="sc-saving"><RefreshCw size={12} /> Gemmer...</span>}
                </div>
              </div>
            )
          })}
        </div>
      )}

      <style>{`
        .sc-wrap { animation: scFade 0.4s ease-out; }
        @keyframes scFade { from { opacity: 0; transform: translateY(12px); } to { opacity: 1; transform: translateY(0); } }

        .sc-topbar {
          display: flex; justify-content: space-between; align-items: flex-start;
          gap: 16px; margin-bottom: 24px; flex-wrap: wrap;
        }
        .sc-title {
          font-size: 26px; font-weight: 800; margin: 0 0 4px; letter-spacing: -0.03em;
          background: linear-gradient(135deg, #fff 0%, #94a3b8 100%);
          -webkit-background-clip: text; -webkit-text-fill-color: transparent;
        }
        .sc-sub { font-size: 13px; color: var(--text-muted); margin: 0; }

        .sc-actions { display: flex; align-items: center; gap: 10px; flex-wrap: wrap; }
        .sc-btn {
          display: flex; align-items: center; gap: 8px;
          padding: 9px 18px; border-radius: 11px; font-size: 13px; font-weight: 600;
          cursor: pointer; border: 1px solid; transition: all 0.2s;
        }
        .sc-btn.primary {
          background: rgba(99,102,241,0.15); border-color: rgba(99,102,241,0.3); color: #a5b4fc;
        }
        .sc-btn.primary:hover { background: rgba(99,102,241,0.25); transform: translateY(-1px); }
        .sc-btn.outline {
          background: rgba(255,255,255,0.04); border-color: rgba(255,255,255,0.1); color: var(--text-muted);
        }
        .sc-btn.outline:hover { background: rgba(255,255,255,0.08); color: #fff; }
        .sc-saved { display: flex; align-items: center; gap: 6px; font-size: 13px; font-weight: 600; color: #4ade80; }

        /* Summary */
        .sc-summary {
          display: flex; align-items: center; gap: 0;
          background: rgba(255,255,255,0.025); border: 1px solid rgba(255,255,255,0.06);
          border-radius: 16px; padding: 16px 24px; margin-bottom: 24px;
          flex-wrap: wrap; gap: 0;
        }
        .sc-sum-stat { display: flex; flex-direction: column; align-items: center; gap: 2px; padding: 0 24px; }
        .sc-sum-val { font-size: 28px; font-weight: 800; letter-spacing: -0.04em; }
        .sc-sum-label { font-size: 11px; color: var(--text-muted); font-weight: 600; text-transform: uppercase; letter-spacing: 0.06em; }
        .sc-sum-divider { width: 1px; height: 40px; background: rgba(255,255,255,0.07); }
        .sc-progress-bar {
          flex: 1; height: 6px; background: rgba(255,255,255,0.06); border-radius: 4px;
          overflow: hidden; margin-left: 24px; min-width: 80px;
        }
        .sc-progress-fill {
          height: 100%; background: linear-gradient(90deg, #6366f1, #4ade80);
          border-radius: 4px; transition: width 0.5s cubic-bezier(0.2,0.8,0.2,1);
        }

        /* Grid */
        .sc-grid {
          display: grid;
          grid-template-columns: repeat(auto-fill, minmax(280px, 1fr));
          gap: 16px;
        }

        .sc-card {
          background: rgba(255,255,255,0.025); border: 1px solid rgba(255,255,255,0.06);
          border-radius: 18px; padding: 20px; transition: all 0.25s; position: relative; overflow: hidden;
        }
        .sc-card:hover { background: rgba(255,255,255,0.04); transform: translateY(-2px); }
        .sc-card.open { border-left: 3px solid rgba(74,222,128,0.5); }
        .sc-card.closed { border-left: 3px solid rgba(248,113,113,0.3); opacity: 0.75; }
        .sc-card.closed:hover { opacity: 0.95; }

        .sc-card-top { display: flex; justify-content: space-between; align-items: center; margin-bottom: 16px; }

        .sc-status-pill {
          display: flex; align-items: center; gap: 5px;
          font-size: 11px; font-weight: 700; text-transform: uppercase; letter-spacing: 0.06em;
          padding: 4px 10px; border-radius: 20px;
        }
        .sc-status-pill.open { background: rgba(74,222,128,0.1); color: #4ade80; border: 1px solid rgba(74,222,128,0.2); }
        .sc-status-pill.closed { background: rgba(248,113,113,0.1); color: #f87171; border: 1px solid rgba(248,113,113,0.2); }

        /* Toggle */
        .sc-toggle { position: relative; display: inline-block; cursor: pointer; }
        .sc-toggle input { opacity: 0; width: 0; height: 0; position: absolute; }
        .sc-toggle-track {
          display: block; width: 46px; height: 26px; background: rgba(255,255,255,0.1);
          border-radius: 13px; transition: background 0.3s; position: relative;
          border: 1px solid rgba(255,255,255,0.1);
        }
        .sc-toggle input:checked ~ .sc-toggle-track { background: #6366f1; border-color: #6366f1; }
        .sc-toggle-thumb {
          position: absolute; top: 3px; left: 3px;
          width: 18px; height: 18px; border-radius: 50%; background: #fff;
          transition: transform 0.3s cubic-bezier(0.2,0.8,0.2,1);
          box-shadow: 0 2px 6px rgba(0,0,0,0.3);
        }
        .sc-toggle input:checked ~ .sc-toggle-track .sc-toggle-thumb { transform: translateX(20px); }

        .sc-card-body { margin-bottom: 14px; }
        .sc-card-name { font-size: 16px; font-weight: 700; color: #fff; margin-bottom: 6px; }
        .sc-card-desc { font-size: 13px; color: var(--text-muted); line-height: 1.5; }

        .sc-card-footer { display: flex; justify-content: space-between; align-items: center; }
        .sc-card-key {
          font-family: monospace; font-size: 11px; color: rgba(255,255,255,0.25);
          background: rgba(255,255,255,0.04); padding: 3px 8px; border-radius: 6px;
        }
        .sc-saving { display: flex; align-items: center; gap: 5px; font-size: 11px; color: #818cf8; }

        .sc-loading { display: flex; justify-content: center; padding: 80px; }
        .sc-spinner {
          width: 32px; height: 32px; border-radius: 50%;
          border: 2px solid rgba(255,255,255,0.1); border-top-color: #818cf8;
          animation: scSpin 0.8s linear infinite;
        }
        @keyframes scSpin { to { transform: rotate(360deg); } }
      `}</style>
    </div>
  )
}
