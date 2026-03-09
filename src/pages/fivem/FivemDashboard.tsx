import { useEffect, useMemo, useState } from "react"
import { useOutletContext } from "react-router-dom"
import { Activity, Server, Users, Clock, AlertTriangle, ShieldAlert } from "lucide-react"

type Me = {
  id: string
  username: string
  avatarUrl?: string | null
  roles?: string[]
  permissions?: string[]
  isAdmin?: boolean
  isManager?: boolean
} | null

export default function FivemDashboard() {
  const [me, setMe] = useState<Me>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [serverStatus, setServerStatus] = useState<any>(null)

  const API_BASE = useMemo(() => {
    const raw = import.meta.env.VITE_API_BASE_URL || ""
    return raw.replace(/\/$/, "")
  }, [])

  useEffect(() => {
    let active = true
    ;(async () => {
      try {
        const res = await fetch(`${API_BASE}/api/me`, { credentials: "include" })
        const data = await res.json().catch(() => null)
        if (!active) return
        if (!res.ok) {
          setError("Du er ikke logget ind")
          setLoading(false)
          return
        }
        setMe(data?.user || null)
        
        // Fetch server status
        const statusRes = await fetch(`${API_BASE}/api/server/status`)
        const statusData = await statusRes.json().catch(() => null)
        setServerStatus(statusData)
        
        setLoading(false)
      } catch {
        setError("Kunne ikke hente bruger")
        setLoading(false)
      }
    })()
    return () => { active = false }
  }, [API_BASE])

  if (loading) return <div className="state"><div className="spinner"></div>Indlæser dashboard...</div>
  if (error) return <div className="errorMsg">{error}</div>

  const isOnline = serverStatus?.status === 'online'

  return (
    <div className="dashContainer">
      <div className="dashHeader">
        <div>
          <h1 className="dashTitle">Velkommen tilbage, {me?.username}</h1>
          <p className="dashSub">Her er overblikket over din server lige nu.</p>
        </div>
        <div className={`statusBadge ${isOnline ? 'online' : 'offline'}`}>
          <div className="statusDot" />
          {isOnline ? 'Online' : 'Offline'}
        </div>
      </div>

      <div className="statsGrid">
        <div className="statCard">
          <div className="statIcon blue"><Users size={24} /></div>
          <div className="statInfo">
            <div className="statValue">{serverStatus?.playersOnline || 0} <span className="statMax">/ {serverStatus?.maxClients || 128}</span></div>
            <div className="statLabel">Spillere Online</div>
          </div>
        </div>
        <div className="statCard">
          <div className="statIcon purple"><Activity size={24} /></div>
          <div className="statInfo">
            <div className="statValue">Stabil</div>
            <div className="statLabel">Server Health</div>
          </div>
        </div>
        <div className="statCard">
          <div className="statIcon orange"><ShieldAlert size={24} /></div>
          <div className="statInfo">
            <div className="statValue">0</div>
            <div className="statLabel">Aktive Reports</div>
          </div>
        </div>
        <div className="statCard">
          <div className="statIcon green"><Clock size={24} /></div>
          <div className="statInfo">
            <div className="statValue">12t 45m</div>
            <div className="statLabel">Uptime</div>
          </div>
        </div>
      </div>

      <div className="quickActions">
        <h3 className="sectionTitle">Handlinger</h3>
        <div className="actionGrid">
          <button className="actionBtn">
            <Server size={20} />
            Genstart Server
          </button>
          <button className="actionBtn">
            <AlertTriangle size={20} />
            Send Announce
          </button>
          <button className="actionBtn">
            <Users size={20} />
            Kick Alle
          </button>
        </div>
      </div>
      
      <style>{`
        .dashContainer { animation: fadeIn 0.4s ease-out; }
        
        .dashHeader {
          display: flex; justify-content: space-between; align-items: center;
          margin-bottom: 32px;
        }
        .dashTitle { font-size: 28px; font-weight: 800; margin: 0 0 4px; letter-spacing: -0.02em; }
        .dashSub { font-size: 14px; color: var(--text-muted); }
        
        .statusBadge {
          display: flex; align-items: center; gap: 8px;
          padding: 8px 16px; border-radius: 99px;
          font-size: 13px; font-weight: 600;
          background: rgba(255,255,255,0.05);
          border: 1px solid rgba(255,255,255,0.1);
        }
        .statusBadge.online { color: #4ade80; background: rgba(74, 222, 128, 0.1); border-color: rgba(74, 222, 128, 0.2); }
        .statusBadge.offline { color: #ef4444; background: rgba(239, 68, 68, 0.1); border-color: rgba(239, 68, 68, 0.2); }
        .statusDot { width: 8px; height: 8px; border-radius: 50%; background: currentColor; box-shadow: 0 0 10px currentColor; }

        .statsGrid {
          display: grid; grid-template-columns: repeat(auto-fit, minmax(240px, 1fr));
          gap: 24px; margin-bottom: 40px;
        }
        .statCard {
          background: rgba(255,255,255,0.03);
          border: 1px solid rgba(255,255,255,0.06);
          border-radius: 20px;
          padding: 24px;
          display: flex; align-items: center; gap: 20px;
          transition: all 0.2s;
          min-width: 0;
        }
        .statCard:hover { transform: translateY(-4px); background: rgba(255,255,255,0.05); }
        
        .statIcon {
          width: 56px; height: 56px; border-radius: 16px;
          display: flex; align-items: center; justify-content: center;
          font-size: 24px;
        }
        .statIcon.blue { background: rgba(99, 102, 241, 0.1); color: #818cf8; }
        .statIcon.purple { background: rgba(168, 85, 247, 0.1); color: #c084fc; }
        .statIcon.orange { background: rgba(249, 115, 22, 0.1); color: #fb923c; }
        .statIcon.green { background: rgba(34, 197, 94, 0.1); color: #4ade80; }
        
        .statValue { font-size: 24px; font-weight: 800; color: #fff; line-height: 1; margin-bottom: 4px; }
        .statMax { font-size: 14px; font-weight: 500; color: var(--text-muted); }
        .statLabel { font-size: 13px; font-weight: 600; color: var(--text-muted); text-transform: uppercase; letter-spacing: 0.05em; }

        .sectionTitle { font-size: 18px; font-weight: 700; margin: 0 0 20px; color: #fff; }
        
        .actionGrid {
          display: grid; grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
          gap: 16px;
        }
        .actionBtn {
          display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 12px;
          padding: 24px; border-radius: 16px;
          background: rgba(255,255,255,0.03);
          border: 1px solid rgba(255,255,255,0.06);
          color: var(--text-muted); font-size: 14px; font-weight: 600;
          cursor: pointer; transition: all 0.2s;
        }
        .actionBtn:hover { background: rgba(255,255,255,0.06); color: #fff; border-color: rgba(255,255,255,0.1); }
        
        .state { display: flex; flex-direction: column; align-items: center; justify-content: center; height: 400px; color: var(--text-muted); gap: 16px; }
        .spinner { width: 24px; height: 24px; border: 2px solid rgba(255,255,255,0.1); border-top-color: #fff; border-radius: 50%; animation: spin 1s linear infinite; }
        @keyframes spin { to { transform: rotate(360deg); } }
      `}</style>
    </div>
  )
}
