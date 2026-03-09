import { useState } from "react"
import { Coins, Search, TrendingUp, TrendingDown } from "lucide-react"

export default function FivemEconomyPage() {
  const [q, setQ] = useState("")
  
  // Mock data for UI demo
  const richList = [
    { id: 1, name: "Trill", cash: 5000000, bank: 12000000, total: 17000000 },
    { id: 2, name: "Malte", cash: 25000, bank: 8000000, total: 8025000 },
    { id: 3, name: "Falken", cash: 100000, bank: 5000000, total: 5100000 },
    { id: 4, name: "Mikkel", cash: 500, bank: 12000, total: 12500 },
  ]

  return (
    <div className="pageContainer">
      <div className="pageHeader">
        <h2 className="pageTitle">Økonomi Overblik</h2>
        <div className="searchBox">
          <Search size={16} />
          <input placeholder="Søg efter spiller..." value={q} onChange={e => setQ(e.target.value)} />
        </div>
      </div>
      
      <div className="statsRow">
        <div className="statCard">
          <div className="statIcon gold"><Coins size={24} /></div>
          <div className="statInfo">
            <div className="statValue">$450M</div>
            <div className="statLabel">Total Server Økonomi</div>
          </div>
        </div>
        <div className="statCard">
          <div className="statIcon green"><TrendingUp size={24} /></div>
          <div className="statInfo">
            <div className="statValue">+$12M</div>
            <div className="statLabel">Indtjening (24t)</div>
          </div>
        </div>
        <div className="statCard">
          <div className="statIcon red"><TrendingDown size={24} /></div>
          <div className="statInfo">
            <div className="statValue">-$8M</div>
            <div className="statLabel">Forbrug (24t)</div>
          </div>
        </div>
      </div>

      <div className="tableCard">
        <div className="tableHeader">
          <div className="th">Spiller</div>
          <div className="th right">Kontanter</div>
          <div className="th right">Bank</div>
          <div className="th right">Total</div>
        </div>
        <div className="tableBody">
          {richList.map(p => (
            <div key={p.id} className="tr">
              <div className="td">
                <div className="pName">{p.name}</div>
                <div className="pId">ID: {p.id}</div>
              </div>
              <div className="td right cash">${p.cash.toLocaleString()}</div>
              <div className="td right bank">${p.bank.toLocaleString()}</div>
              <div className="td right total">${p.total.toLocaleString()}</div>
            </div>
          ))}
        </div>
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
        
        .statsRow { display: grid; grid-template-columns: repeat(auto-fit, minmax(200px, 1fr)); gap: 24px; margin-bottom: 32px; }
        .statCard {
          background: rgba(255,255,255,0.03); border: 1px solid rgba(255,255,255,0.06);
          border-radius: 16px; padding: 20px; display: flex; align-items: center; gap: 16px;
        }
        .statIcon { width: 48px; height: 48px; border-radius: 12px; display: flex; align-items: center; justify-content: center; font-size: 20px; }
        .statIcon.gold { background: rgba(234, 179, 8, 0.1); color: #facc15; }
        .statIcon.green { background: rgba(34, 197, 94, 0.1); color: #4ade80; }
        .statIcon.red { background: rgba(239, 68, 68, 0.1); color: #ef4444; }
        .statValue { font-size: 20px; font-weight: 700; color: #fff; line-height: 1; margin-bottom: 4px; }
        .statLabel { font-size: 12px; font-weight: 600; color: var(--text-muted); text-transform: uppercase; }

        .tableCard { background: rgba(255,255,255,0.03); border: 1px solid rgba(255,255,255,0.06); border-radius: 16px; overflow: hidden; }
        .tableHeader { display: grid; grid-template-columns: 1fr 150px 150px 150px; padding: 16px 24px; background: rgba(255,255,255,0.02); border-bottom: 1px solid rgba(255,255,255,0.06); }
        .th { font-size: 11px; font-weight: 700; color: var(--text-muted); text-transform: uppercase; }
        .th.right { text-align: right; }
        
        .tableBody { display: flex; flex-direction: column; }
        .tr { display: grid; grid-template-columns: 1fr 150px 150px 150px; padding: 16px 24px; border-bottom: 1px solid rgba(255,255,255,0.03); align-items: center; transition: all 0.2s; }
        .tr:hover { background: rgba(255,255,255,0.02); }
        .tr:last-child { border-bottom: none; }
        
        .pName { font-weight: 600; color: #fff; font-size: 14px; }
        .pId { font-size: 12px; color: var(--text-muted); }
        .td.right { text-align: right; font-family: monospace; font-size: 14px; }
        .td.cash { color: #4ade80; }
        .td.bank { color: #60a5fa; }
        .td.total { color: #fff; font-weight: 700; }
      `}</style>
    </div>
  )
}
