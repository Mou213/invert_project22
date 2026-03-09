import { AlertTriangle, Clock, Activity, CheckCircle, AlertCircle, RefreshCw, Shield } from "lucide-react"
import { useEffect, useState } from "react"
import { useLocation } from "react-router-dom"

type Incident = {
  active: boolean
  title: string
  message: string
  type: "investigating" | "identified" | "monitoring" | "resolved"
  pages?: Record<string, boolean>
  updated_at: string
  activated_by?: string
  activated_by_avatar?: string
}

export default function SystemIncident() {
  const [incident, setIncident] = useState<Incident | null>(null)
  const location = useLocation()
  
  const isAdminRoute = location.pathname.startsWith("/admin") || location.pathname.startsWith("/fivem")

  useEffect(() => {
    const base = (import.meta.env.VITE_API_BASE_URL || "").replace(/\/$/, "")
    fetch(`${base}/api/system/incident`)
      .then(res => res.json())
      .then(data => setIncident(data.status))
      .catch(() => {})
  }, [location.pathname])

  if (!incident) return null
  if (isAdminRoute) return null

  const isGlobal = incident.active
  
  let isPageSpecific = false
  if (incident.pages) {
    const path = location.pathname
    if (incident.pages[path]) isPageSpecific = true
    else {
      Object.entries(incident.pages).forEach(([key, active]) => {
        if (!active) return
        if (key === '/') return
        if (path.startsWith(key)) isPageSpecific = true
      })
    }
  }

  if (!isGlobal && !isPageSpecific) return null

  const date = new Date(incident.updated_at).toLocaleString('da-DK', {
    day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit'
  })

  const typeColor =
    incident.type === 'resolved' ? '#4ade80' :
    incident.type === 'monitoring' ? '#60a5fa' :
    incident.type === 'identified' ? '#facc15' : '#ef4444'

  const typeLabel =
    incident.type === 'investigating' ? 'UNDERSØGER' :
    incident.type === 'identified' ? 'IDENTIFICERET' :
    incident.type === 'monitoring' ? 'OVERVÅGER' : 'LØST'

  return (
    <div className="inc-overlay">
      <div className="inc-card">
        <div className="inc-icon-wrap" style={{ borderColor: `${typeColor}30` }}>
          <div className="inc-icon-glow" style={{ color: typeColor }} />
          {incident.type === 'resolved'
            ? <CheckCircle size={40} style={{ color: '#4ade80' }} />
            : incident.type === 'monitoring'
            ? <RefreshCw size={40} style={{ color: '#60a5fa' }} />
            : <AlertTriangle size={40} style={{ color: typeColor }} />
          }
        </div>
        
        <h1 className="inc-title">{incident.title}</h1>
        
        <div className="inc-tags">
          <span className={`inc-tag type ${incident.type}`}>{typeLabel}</span>
          <span className="inc-tag impact">KRITISK PÅVIRKNING</span>
        </div>

        <div className="inc-sections">
          <div className="inc-section">
            <div className="inc-section-label">TIDSPUNKT</div>
            <div className="inc-section-row">
              <span className="inc-green">OPRETTET</span>
              <span className="inc-ts">{date}</span>
            </div>
          </div>

          <div className="inc-section">
            <div className="inc-section-label">OPDATERINGER</div>
            <div className="inc-update">
              <div className="inc-update-dot" style={{ background: typeColor, boxShadow: `0 0 10px ${typeColor}` }} />
              <div className="inc-update-body">
                <div className="inc-update-meta">
                  <span className="inc-update-ts">{date}</span>
                  <span className="inc-update-badge" style={{
                    background: `${typeColor}20`,
                    color: typeColor,
                    border: `1px solid ${typeColor}40`
                  }}>
                    {incident.type === 'investigating' ? 'Undersøger' :
                     incident.type === 'identified' ? 'Identificeret' :
                     incident.type === 'monitoring' ? 'Overvåger' : 'Løst'}
                  </span>
                </div>
                <p className="inc-update-msg">{incident.message}</p>
              </div>
            </div>
          </div>
        </div>

        <div className="inc-footer">
          Invert Status · Hændelse #{Math.floor(Date.now() / 100000).toString().slice(-4)}
        </div>
      </div>

      <style>{`
        .inc-overlay {
          position: fixed; inset: 0; z-index: 9999;
          background: #050505;
          display: flex; align-items: center; justify-content: center;
          padding: 20px;
          animation: incFade 0.3s ease-out;
        }
        @keyframes incFade { from { opacity: 0; } to { opacity: 1; } }

        .inc-card {
          width: 100%; max-width: 620px;
          display: flex; flex-direction: column; align-items: center;
          text-align: center;
        }

        .inc-icon-wrap {
          position: relative; width: 80px; height: 80px;
          display: flex; align-items: center; justify-content: center;
          background: rgba(255,255,255,0.04);
          border-radius: 24px; margin-bottom: 28px;
          border: 1px solid;
        }
        .inc-icon-glow {
          position: absolute; inset: 0; border-radius: 24px;
          box-shadow: 0 0 40px currentColor;
          opacity: 0.25;
          animation: incPulse 2s infinite;
        }
        @keyframes incPulse { 0%,100%{opacity:0.2} 50%{opacity:0.5} }

        .inc-title {
          font-size: 30px; font-weight: 800; color: #fff; margin: 0 0 20px;
          letter-spacing: -0.02em;
        }

        .inc-tags {
          display: flex; gap: 10px; margin-bottom: 36px; flex-wrap: wrap; justify-content: center;
        }
        .inc-tag {
          font-size: 11px; font-weight: 700; padding: 5px 12px; border-radius: 99px;
          letter-spacing: 0.06em;
        }
        .inc-tag.type.investigating { background: #ef4444; color: #fff; box-shadow: 0 4px 12px rgba(239,68,68,0.3); }
        .inc-tag.type.identified { background: #facc15; color: #000; box-shadow: 0 4px 12px rgba(250,204,21,0.3); }
        .inc-tag.type.monitoring { background: #60a5fa; color: #fff; box-shadow: 0 4px 12px rgba(96,165,250,0.3); }
        .inc-tag.type.resolved { background: #4ade80; color: #000; box-shadow: 0 4px 12px rgba(74,222,128,0.3); }
        .inc-tag.impact { background: rgba(255,255,255,0.05); color: #fff; border: 1px solid rgba(255,255,255,0.1); }

        .inc-sections {
          width: 100%; display: flex; flex-direction: column; gap: 12px;
        }

        .inc-section {
          width: 100%; text-align: left;
          background: rgba(255,255,255,0.02);
          border: 1px solid rgba(255,255,255,0.06);
          border-radius: 16px; padding: 20px 24px;
        }
        .inc-section-label {
          font-size: 10px; font-weight: 700; color: rgba(255,255,255,0.3);
          text-transform: uppercase; letter-spacing: 0.1em;
          margin-bottom: 14px; border-bottom: 1px solid rgba(255,255,255,0.05);
          padding-bottom: 10px;
        }

        .inc-section-row { display: flex; flex-direction: column; gap: 4px; }
        .inc-green { font-size: 12px; font-weight: 700; color: #4ade80; text-transform: uppercase; letter-spacing: 0.06em; }
        .inc-ts { font-size: 15px; color: #fff; font-weight: 400; }

        /* Staff row */
        .inc-staff-row {
          display: flex; align-items: center; gap: 14px;
        }
        .inc-staff-avatar {
          width: 44px; height: 44px; border-radius: 50%;
          border: 2px solid rgba(99,102,241,0.4); object-fit: cover; flex-shrink: 0;
        }
        .inc-staff-avatar-placeholder {
          width: 44px; height: 44px; border-radius: 50%; flex-shrink: 0;
          background: linear-gradient(135deg, rgba(99,102,241,0.3), rgba(99,102,241,0.1));
          border: 2px solid rgba(99,102,241,0.3);
          display: flex; align-items: center; justify-content: center; color: #818cf8;
        }
        .inc-staff-info { display: flex; flex-direction: column; gap: 3px; }
        .inc-staff-name {
          font-size: 16px; font-weight: 700; color: #fff;
        }
        .inc-staff-role {
          font-size: 12px; font-weight: 600; color: #818cf8;
          display: flex; align-items: center; gap: 4px;
        }

        /* Update */
        .inc-update { display: flex; gap: 14px; align-items: flex-start; }
        .inc-update-dot {
          width: 12px; height: 12px; border-radius: 50%;
          margin-top: 5px; flex-shrink: 0;
        }
        .inc-update-body { flex: 1; }
        .inc-update-meta {
          display: flex; align-items: center; gap: 10px; margin-bottom: 8px; flex-wrap: wrap;
        }
        .inc-update-ts { font-size: 13px; color: rgba(255,255,255,0.4); }
        .inc-update-badge {
          font-size: 11px; font-weight: 700; padding: 2px 8px; border-radius: 6px; text-transform: uppercase; letter-spacing: 0.05em;
        }
        .inc-update-msg { font-size: 15px; line-height: 1.6; color: rgba(255,255,255,0.85); margin: 0; }

        .inc-footer {
          margin-top: 28px; font-size: 12px; color: rgba(255,255,255,0.2);
        }
      `}</style>
    </div>
  )
}
