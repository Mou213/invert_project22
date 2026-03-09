import { useState } from "react"
import { Ban, Search, UserX } from "lucide-react"

export default function FivemBansPage() {
  const [q, setQ] = useState("")
  
  // Mock bans for UI
  const bans = [
    { id: 1, name: "Cheater123", reason: "Modding", by: "Trill", date: "2024-03-01", expires: "Permanent" },
    { id: 2, name: "TrollFace", reason: "VDM", by: "Malte", date: "2024-03-05", expires: "2024-03-08" },
  ]

  return (
    <div className="pageContainer">
      <div className="pageHeader">
        <h2 className="pageTitle">Bannede Spillere</h2>
        <div className="searchBox">
          <Search size={16} />
          <input placeholder="Søg i bans..." value={q} onChange={e => setQ(e.target.value)} />
        </div>
      </div>
      
      <div className="banGrid">
        {bans.map(b => (
          <div key={b.id} className="banCard">
            <div className="banHeader">
              <div className="banIcon"><UserX size={20} /></div>
              <div className="banInfo">
                <div className="banName">{b.name}</div>
                <div className="banReason">{b.reason}</div>
              </div>
              <div className="banBadge">{b.expires}</div>
            </div>
            <div className="banMeta">
              <div>Banned af: <span className="highlight">{b.by}</span></div>
              <div>Dato: <span className="date">{b.date}</span></div>
            </div>
            <button className="revokeBtn">
              <Ban size={14} /> Revoke Ban
            </button>
          </div>
        ))}
      </div>

      <style>{`
        .pageContainer { animation: fadeIn 0.4s ease-out; }
        .pageHeader { display: flex; justify-content: space-between; align-items: center; margin-bottom: 24px; }
        .pageTitle { font-size: 20px; font-weight: 700; color: #fff; margin: 0; }
        
        .searchBox {
          display: flex; align-items: center; gap: 12px;
          background: rgba(255,255,255,0.05); border: 1px solid rgba(255,255,255,0.1);
          padding: 10px 16px; border-radius: 12px; width: 300px; color: var(--text-muted);
        }
        .searchBox input { background: transparent; border: none; outline: none; color: #fff; width: 100%; font-size: 14px; }
        
        .banGrid { display: grid; grid-template-columns: repeat(auto-fill, minmax(300px, 1fr)); gap: 16px; }
        .banCard {
          background: rgba(255,255,255,0.03); border: 1px solid rgba(255,255,255,0.06);
          border-radius: 16px; padding: 20px; transition: all 0.2s;
        }
        .banCard:hover { background: rgba(255,255,255,0.05); transform: translateY(-2px); border-color: rgba(239, 68, 68, 0.3); }
        
        .banHeader { display: flex; align-items: flex-start; gap: 12px; margin-bottom: 16px; }
        .banIcon {
          width: 40px; height: 40px; border-radius: 12px; background: rgba(239, 68, 68, 0.1); color: #ef4444;
          display: flex; align-items: center; justify-content: center;
        }
        .banInfo { flex: 1; }
        .banName { font-weight: 700; color: #fff; font-size: 15px; margin-bottom: 2px; }
        .banReason { font-size: 13px; color: var(--text-muted); line-height: 1.4; }
        .banBadge {
          font-size: 10px; font-weight: 700; background: rgba(255,255,255,0.1); padding: 4px 8px; border-radius: 6px;
          color: var(--text-muted); text-transform: uppercase;
        }
        
        .banMeta {
          display: flex; justify-content: space-between; font-size: 12px; color: var(--text-muted);
          padding-top: 16px; border-top: 1px solid rgba(255,255,255,0.06); margin-bottom: 16px;
        }
        .highlight { color: #fff; font-weight: 600; }
        
        .revokeBtn {
          width: 100%; padding: 10px; border-radius: 8px; border: 1px solid rgba(255,255,255,0.1);
          background: transparent; color: var(--text-muted); font-size: 13px; font-weight: 600;
          display: flex; align-items: center; justify-content: center; gap: 8px; cursor: pointer; transition: all 0.2s;
        }
        .revokeBtn:hover { background: rgba(34, 197, 94, 0.1); color: #4ade80; border-color: rgba(34, 197, 94, 0.3); }
      `}</style>
    </div>
  )
}
