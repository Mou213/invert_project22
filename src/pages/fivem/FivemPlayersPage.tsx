import { useEffect, useMemo, useState } from "react"
import { Search, User, Trash2, Ban, Shield, Gift, MessageCircle } from "lucide-react"

export default function FivemPlayersPage() {
  const [players, setPlayers] = useState<any[]>([])
  const [q, setQ] = useState("")
  const [loading, setLoading] = useState(true)
  const [selected, setSelected] = useState<any>(null)
  const [actionLoading, setActionLoading] = useState(false)
  const [actionResult, setActionResult] = useState<string | null>(null)

  // Action states
  const [actionType, setActionType] = useState<"kick" | "ban" | "dm" | "give" | null>(null)
  const [reason, setReason] = useState("")
  const [item, setItem] = useState("")
  const [amount, setAmount] = useState(1)

  const API_BASE = useMemo(() => {
    const raw = import.meta.env.VITE_API_BASE_URL || ""
    return raw.replace(/\/$/, "")
  }, [])

  const loadPlayers = async () => {
    try {
      const res = await fetch(`${API_BASE}/api/fivem/players`, { credentials: "include" })
      const data = await res.json().catch(() => null)
      if (data?.players) setPlayers(data.players)
    } catch {}
    setLoading(false)
  }

  useEffect(() => {
    loadPlayers()
    const interval = setInterval(loadPlayers, 10000)
    return () => clearInterval(interval)
  }, [API_BASE])

  const doAction = async () => {
    if (!selected || !actionType) return
    setActionLoading(true)
    setActionResult(null)

    let endpoint = ""
    let body: any = { playerId: selected.id, reason }

    if (actionType === "kick") endpoint = "/api/fivem/kick"
    if (actionType === "ban") endpoint = "/api/fivem/ban"
    if (actionType === "dm") endpoint = "/api/fivem/support"
    if (actionType === "give") {
      endpoint = "/api/fivem/give"
      body = { playerId: selected.id, item, amount }
    }

    try {
      const res = await fetch(`${API_BASE}${endpoint}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify(body)
      })
      const data = await res.json()
      if (data.ok) {
        setActionResult("Handling udført!")
        setTimeout(() => {
          setActionType(null)
          setActionResult(null)
          setReason("")
        }, 2000)
      } else {
        setActionResult("Fejl: " + (data.error || "Ukendt fejl"))
      }
    } catch {
      setActionResult("Kunne ikke forbinde til serveren")
    }
    setActionLoading(false)
  }

  const filtered = players.filter(p => 
    p.name.toLowerCase().includes(q.toLowerCase()) || 
    String(p.id).includes(q)
  )

  if (loading) return <div className="state"><div className="spinner"></div>Henter spillere...</div>

  return (
    <div className="playersContainer">
      <div className="pageHeader">
        <h2 className="pageTitle">Ingame Spillere ({players.length})</h2>
        <div className="searchBox">
          <Search size={16} />
          <input 
            placeholder="Søg efter navn eller ID..." 
            value={q} 
            onChange={e => setQ(e.target.value)} 
          />
        </div>
      </div>

      <div className="playersGrid">
        {filtered.map(p => (
          <div key={p.id} className="playerCard" onClick={() => setSelected(p)}>
            <div className="pcHeader">
              <div className="pcAvatar">
                <User size={20} />
              </div>
              <div className="pcInfo">
                <div className="pcName">{p.name}</div>
                <div className="pcId">ID: {p.id} • Ping: {p.ping}ms</div>
              </div>
              <div className="pcBadge">Online</div>
            </div>
            <div className="pcActions">
              <button className="pcBtn" onClick={(e) => { e.stopPropagation(); setSelected(p); setActionType("dm"); }}>
                <MessageCircle size={14} /> Besked
              </button>
              <button className="pcBtn danger" onClick={(e) => { e.stopPropagation(); setSelected(p); setActionType("kick"); }}>
                <Trash2 size={14} /> Kick
              </button>
            </div>
          </div>
        ))}
        {filtered.length === 0 && <div className="emptyState">Ingen spillere fundet</div>}
      </div>

      {selected && actionType && (
        <div className="modalOverlay" onClick={() => setActionType(null)}>
          <div className="modal" onClick={e => e.stopPropagation()}>
            <div className="modalHeader">
              <h3>{actionType === 'dm' ? 'Send Besked' : actionType === 'kick' ? 'Kick Spiller' : actionType === 'ban' ? 'Ban Spiller' : 'Giv Item'}</h3>
              <div className="modalSub">{selected.name} (ID: {selected.id})</div>
            </div>
            
            <div className="modalBody">
              {actionType === 'give' ? (
                <>
                  <div className="field">
                    <label>Item Navn</label>
                    <input value={item} onChange={e => setItem(e.target.value)} placeholder="bread" autoFocus />
                  </div>
                  <div className="field">
                    <label>Antal</label>
                    <input type="number" value={amount} onChange={e => setAmount(Number(e.target.value))} />
                  </div>
                </>
              ) : (
                <div className="field">
                  <label>{actionType === 'dm' ? 'Besked' : 'Begrundelse'}</label>
                  <input value={reason} onChange={e => setReason(e.target.value)} placeholder="..." autoFocus />
                </div>
              )}
              
              {actionResult && <div className={`resultMsg ${actionResult.startsWith('Fejl') ? 'error' : 'success'}`}>{actionResult}</div>}
            </div>

            <div className="modalFooter">
              <button className="btn ghost" onClick={() => setActionType(null)}>Annuller</button>
              <button className={`btn ${actionType === 'kick' || actionType === 'ban' ? 'danger' : 'primary'}`} onClick={doAction} disabled={actionLoading}>
                {actionLoading ? 'Sender...' : 'Udfør'}
              </button>
            </div>
          </div>
        </div>
      )}

      <style>{`
        .playersContainer { animation: fadeIn 0.4s ease-out; }
        
        .pageHeader {
          display: flex; justify-content: space-between; align-items: center;
          margin-bottom: 24px;
        }
        .pageTitle { font-size: 20px; font-weight: 700; color: #fff; margin: 0; }
        
        .searchBox {
          display: flex; align-items: center; gap: 12px;
          background: rgba(255,255,255,0.05);
          border: 1px solid rgba(255,255,255,0.1);
          padding: 10px 16px; border-radius: 12px;
          width: 300px; color: var(--text-muted);
          transition: all 0.2s;
        }
        .searchBox:focus-within { background: rgba(255,255,255,0.08); border-color: rgba(99, 102, 241, 0.5); color: #fff; }
        .searchBox input { background: transparent; border: none; outline: none; color: #fff; width: 100%; font-size: 14px; }
        
        .playersGrid {
          display: grid; grid-template-columns: repeat(auto-fill, minmax(280px, 1fr));
          gap: 16px;
        }
        
        .playerCard {
          background: rgba(255,255,255,0.03);
          border: 1px solid rgba(255,255,255,0.06);
          border-radius: 16px;
          padding: 16px;
          transition: all 0.2s;
          cursor: pointer;
        }
        .playerCard:hover {
          background: rgba(255,255,255,0.05);
          transform: translateY(-2px);
          border-color: rgba(255,255,255,0.1);
        }
        
        .pcHeader { display: flex; align-items: center; gap: 12px; margin-bottom: 16px; }
        .pcAvatar {
          width: 40px; height: 40px; border-radius: 12px;
          background: rgba(255,255,255,0.05); color: var(--text-muted);
          display: flex; align-items: center; justify-content: center;
        }
        .pcInfo { flex: 1; }
        .pcName { font-weight: 600; color: #fff; font-size: 14px; }
        .pcId { font-size: 12px; color: var(--text-muted); }
        .pcBadge {
          font-size: 10px; font-weight: 700; color: #4ade80;
          background: rgba(74, 222, 128, 0.1); padding: 2px 8px; border-radius: 6px;
          text-transform: uppercase;
        }
        
        .pcActions { display: flex; gap: 8px; }
        .pcBtn {
          flex: 1; display: flex; align-items: center; justify-content: center; gap: 6px;
          padding: 8px; border-radius: 8px;
          font-size: 12px; font-weight: 600;
          background: rgba(255,255,255,0.05); color: var(--text-muted);
          border: none; cursor: pointer; transition: all 0.2s;
        }
        .pcBtn:hover { background: rgba(255,255,255,0.1); color: #fff; }
        .pcBtn.danger:hover { background: rgba(239, 68, 68, 0.2); color: #fca5a5; }
        
        .emptyState { grid-column: 1 / -1; text-align: center; padding: 40px; color: var(--text-muted); font-style: italic; }
        
        /* Modal */
        .modalOverlay {
          position: fixed; inset: 0; z-index: 999;
          background: rgba(0,0,0,0.6); backdrop-filter: blur(4px);
          display: flex; align-items: center; justify-content: center;
          animation: fadeIn 0.2s ease-out;
        }
        .modal {
          width: 400px; background: #18181b; 
          border: 1px solid rgba(255,255,255,0.1); border-radius: 20px;
          box-shadow: 0 20px 40px rgba(0,0,0,0.5);
          overflow: hidden; animation: slideUp 0.3s cubic-bezier(0.2, 0.8, 0.2, 1);
        }
        .modalHeader { padding: 20px; border-bottom: 1px solid rgba(255,255,255,0.06); background: rgba(255,255,255,0.02); }
        .modalHeader h3 { margin: 0; font-size: 16px; color: #fff; }
        .modalSub { font-size: 13px; color: var(--text-muted); margin-top: 4px; }
        
        .modalBody { padding: 24px; display: flex; flex-direction: column; gap: 16px; }
        .field { display: flex; flex-direction: column; gap: 8px; }
        .field label { font-size: 12px; font-weight: 600; color: var(--text-muted); text-transform: uppercase; }
        .field input {
          background: rgba(0,0,0,0.3); border: 1px solid rgba(255,255,255,0.1);
          padding: 10px 12px; border-radius: 8px; color: #fff; outline: none;
        }
        .field input:focus { border-color: var(--primary); }
        
        .resultMsg { font-size: 13px; padding: 8px 12px; border-radius: 6px; }
        .resultMsg.success { background: rgba(74, 222, 128, 0.1); color: #4ade80; }
        .resultMsg.error { background: rgba(239, 68, 68, 0.1); color: #ef4444; }
        
        .modalFooter {
          padding: 16px 24px; border-top: 1px solid rgba(255,255,255,0.06);
          display: flex; justify-content: flex-end; gap: 12px;
          background: rgba(255,255,255,0.02);
        }
        
        .btn { padding: 8px 16px; border-radius: 8px; font-size: 13px; font-weight: 600; cursor: pointer; border: none; }
        .btn.ghost { background: transparent; color: var(--text-muted); }
        .btn.ghost:hover { color: #fff; background: rgba(255,255,255,0.05); }
        .btn.primary { background: var(--primary); color: #fff; }
        .btn.primary:hover { background: #4f46e5; }
        .btn.danger { background: #ef4444; color: #fff; }
        .btn.danger:hover { background: #dc2626; }
        
        @keyframes slideUp { from { transform: translateY(20px); opacity: 0; } to { transform: translateY(0); opacity: 1; } }
      `}</style>
    </div>
  )
}
