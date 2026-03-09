import logo from "../assets/logo.png"
import { NavLink } from "react-router-dom"

export default function Footer() {
  return (
    <>
      <style>{styles}</style>

      <footer className="footer">
        <div className="footerTop">
          <div className="footerBrand">
            <img src={logo} alt="Invert Logo" className="footerLogo" />
          </div>

          <nav className="footerNav">
            <NavLink to="/rules">Regler</NavLink>
            <NavLink to="https://discord.gg/kpeBh8Xbpf">Support</NavLink>
          </nav>
        </div>

        <div className="footerDivider" />

        <div className="footerBottom">
          <span>© 2026 Projekt Invert.</span>
          <span className="footerTagline">Powered by passion for roleplay</span>
        </div>
      </footer>
    </>
  )
}

const styles = `
.footer{
  padding: 42px 28px 26px;
  color: rgba(255,255,255,0.75);
  background-color: #000;
  border-top: 1px solid rgba(255,255,255,0.08);
}

.footerTop{
  max-width: 1200px;
  margin: 0 auto;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 24px;
}

.footerBrand{
  display: flex;
  align-items: center;
  gap: 12px;
}

.footerLogo{
  height: 62px;
  width: auto;
  filter:
    brightness(1.3)
    contrast(1.2)
    drop-shadow(0 0 10px rgba(255,255,255,0.80))
    drop-shadow(0 0 24px rgba(255,255,255,0.35))
    drop-shadow(0 0 48px rgba(255,255,255,0.18));
  object-fit: contain;
}

.footerNav{
  display: flex;
  gap: 28px;
}

.footerNav a{
  font-size: 14px;
  text-decoration: none;
  color: rgba(255,255,255,0.65);
  transition: color .18s ease;
}

.footerNav a:hover{
  color: rgba(255,255,255,0.9);
}

.footerDivider{
  max-width: 1200px;
  height: 1px;
  margin: 26px auto 20px;
  background: linear-gradient(
    90deg,
    rgba(255,255,255,0),
    rgba(255,255,255,0.12),
    rgba(255,255,255,0)
  );
}

.footerBottom{
  max-width: 1200px;
  margin: 0 auto;
  display: flex;
  justify-content: space-between;
  align-items: center;
  font-size: 13px;
  color: rgba(255,255,255,0.45);
}

.footerTagline{
  color: rgba(255,255,255,0.55);
  font-weight: 300;
}

@media (max-width: 800px){
  .footerTop{
    flex-direction: column;
    gap: 18px;
  }

  .footerNav{
    flex-wrap: wrap;
    justify-content: center;
    gap: 18px;
  }

  .footerBottom{
    flex-direction: column;
    gap: 10px;
    text-align: center;
  }
}
`
