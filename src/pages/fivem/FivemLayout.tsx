import { NavLink, Outlet, useLocation } from "react-router-dom"
import Header from "../../components/header"
import { 
  LayoutDashboard, 
  Users, 
  ScrollText, 
  Coins, 
  Ban, 
  Server, 
  Settings,
  ChevronRight
} from "lucide-react"

export default function FivemLayout() {
  const location = useLocation()
  
  return (
    <>
      <style>{styles}</style>
      <div className="page">
        <div className="bg-orb" />
        <Header />
        <main className="content">
          <div className="container adminLayout">
            <aside className="sidebar">
              <div className="sbHeader">
                <div className="sbIconBox">
                  <Server size={20} />
                </div>
                <div className="sbInfo">
                  <div className="sbTitle">FiveM Panel</div>
                  <div className="sbSub">Manager Adgang</div>
                </div>
              </div>
              
              <nav className="sbNav">
                <div className="sbLabel">Oversigt</div>
                <NavLink to="/fivem" end className={({ isActive }) => `sbLink ${isActive ? "active" : ""}`}>
                  <LayoutDashboard size={18} />
                  <span>Dashboard</span>
                  <ChevronRight size={14} className="activeArrow" />
                </NavLink>

                <div className="sbLabel">Management</div>
                <NavLink to="/fivem/players" className={({ isActive }) => `sbLink ${isActive ? "active" : ""}`}>
                  <Users size={18} />
                  <span>Spillere</span>
                  <ChevronRight size={14} className="activeArrow" />
                </NavLink>
                <NavLink to="/fivem/economy" className={({ isActive }) => `sbLink ${isActive ? "active" : ""}`}>
                  <Coins size={18} />
                  <span>Økonomi</span>
                  <ChevronRight size={14} className="activeArrow" />
                </NavLink>
                <NavLink to="/fivem/banned" className={({ isActive }) => `sbLink ${isActive ? "active" : ""}`}>
                  <Ban size={18} />
                  <span>Bans</span>
                  <ChevronRight size={14} className="activeArrow" />
                </NavLink>

                <div className="sbLabel">System</div>
                <NavLink to="/fivem/logs" className={({ isActive }) => `sbLink ${isActive ? "active" : ""}`}>
                  <ScrollText size={18} />
                  <span>Server Logs</span>
                  <ChevronRight size={14} className="activeArrow" />
                </NavLink>
              </nav>
            </aside>
            
            <section className="mainPanel">
              <Outlet />
            </section>
          </div>
        </main>
      </div>
    </>
  )
}

const styles = `
:root {
  --bg: #050507;
  --card-bg: rgba(20, 20, 24, 0.4);
  --card-border: rgba(255, 255, 255, 0.06);
  --primary: #6366f1;
  --primary-glow: rgba(99, 102, 241, 0.2);
  --text-main: #ffffff;
  --text-muted: #94a3b8;
}

.page {
  min-height: 100vh;
  background: var(--bg);
  color: var(--text-main);
  position: relative;
  overflow-x: hidden;
}

.bg-orb {
  position: fixed;
  top: -20vh;
  left: 50%;
  transform: translateX(-50%);
  width: 80vw;
  height: 60vh;
  background: radial-gradient(circle, rgba(99, 102, 241, 0.08) 0%, rgba(0,0,0,0) 70%);
  pointer-events: none;
  z-index: 0;
  filter: blur(80px);
}

.content {
  padding: 120px 24px 40px;
  position: relative;
  z-index: 1;
}

.container {
  max-width: 1400px;
  margin: 0 auto;
}

.adminLayout {
  display: grid;
  grid-template-columns: 280px 1fr;
  gap: 32px;
}

/* Sidebar */
.sidebar {
  position: sticky;
  top: 120px;
  height: fit-content;
  background: var(--card-bg);
  border: 1px solid var(--card-border);
  border-radius: 24px;
  padding: 24px;
  backdrop-filter: blur(20px);
  z-index: 10;
}

.sbHeader {
  display: flex;
  align-items: center;
  gap: 16px;
  margin-bottom: 32px;
  padding-bottom: 24px;
  border-bottom: 1px solid var(--card-border);
}

.sbIconBox {
  width: 40px; height: 40px;
  background: linear-gradient(135deg, rgba(255,255,255,0.1), rgba(255,255,255,0.02));
  border: 1px solid var(--card-border);
  border-radius: 12px;
  display: flex; align-items: center; justify-content: center;
  color: #fff;
}

.sbTitle { font-weight: 700; font-size: 15px; color: #fff; }
.sbSub { font-size: 12px; color: var(--text-muted); }

.sbNav { display: flex; flex-direction: column; gap: 4px; }

.sbLabel {
  font-size: 11px; font-weight: 700; color: rgba(255,255,255,0.3);
  text-transform: uppercase; letter-spacing: 0.05em;
  margin: 16px 0 8px 12px;
}
.sbLabel:first-child { margin-top: 0; }

.sbLink {
  display: flex; align-items: center; gap: 12px;
  padding: 12px 16px;
  border-radius: 14px;
  color: var(--text-muted);
  text-decoration: none;
  font-size: 14px; font-weight: 500;
  transition: all 0.2s cubic-bezier(0.2, 0.8, 0.2, 1);
  border: 1px solid transparent;
  position: relative;
}

.sbLink:hover {
  background: rgba(255,255,255,0.03);
  color: #fff;
}

.sbLink.active {
  background: rgba(99, 102, 241, 0.1);
  color: #fff;
  border-color: rgba(99, 102, 241, 0.2);
}

.activeArrow {
  margin-left: auto;
  opacity: 0;
  transition: opacity 0.2s;
}

.sbLink.active .activeArrow {
  opacity: 0.5;
}

/* Main Panel */
.mainPanel {
  min-height: 500px;
  animation: fadeIn 0.4s ease-out;
}

@keyframes fadeIn { from { opacity: 0; transform: translateY(10px); } to { opacity: 1; transform: translateY(0); } }

@media (max-width: 1024px) {
  .adminLayout { grid-template-columns: 1fr; }
  .sidebar { position: static; margin-bottom: 24px; }
}
`
