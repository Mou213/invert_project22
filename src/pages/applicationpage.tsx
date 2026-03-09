import { useEffect, useMemo, useState } from "react"
import { useNavigate } from "react-router-dom"
import Header from "../components/header"
import Footer from "../components/footer"

type AppCard = {
  slug: string
  title: string
  desc: string
  status: "Åben" | "Lukket"
  requirements: string[]
  eta: string
  actionText: string
}

const cards: AppCard[] = [
  {
    slug: "allowlist",
    title: "Whitelist Ansøgning",
    desc: "Få adgang til serveren og start din roleplay rejse.",
    status: "Åben",
    requirements: ["Minimum 18 år gammel", "Discord påkrævet", "Grundlæggende forståelse af roleplay"],
    eta: "Estimeret behandlingstid: 1-2 dage",
    actionText: "Start Ansøgning",
  },
  {
    slug: "staff",
    title: "Staff Ansøgning",
    desc: "Ansøg om at blive en del af Invert staff teamet.",
    status: "Lukket",
    requirements: ["Minimum 18 år gammel", "Aktiv medlem af serveren", "God forståelse af serverens regler"],
    eta: "Estimeret behandlingstid: 5-7 dage",
    actionText: "Start Ansøgning",
  },
  {
    slug: "contentcreator",
    title: "Content Creator Ansøgning",
    desc: "Ansøg om at blive Content Creator på Invert.",
    status: "Lukket",
    requirements: ["Minimum 18 år gammel", "Aktiv medlem af serveren", "Minimum 250 følgere på Twitch (hvis Twitch)"],
    eta: "Estimeret behandlingstid: 2-5 dage",
    actionText: "Start Ansøgning",
  },
  {
    slug: "police",
    title: "Politi Ansøgning",
    desc: "Ansøg om at blive en del af Invert politi.",
    status: "Åben",
    requirements: ["Minimum 18 år gammel", "Aktiv medlem af serveren", "God forståelse af roleplay"],
    eta: "Estimeret behandlingstid: 2-5 dage",
    actionText: "Start Ansøgning",
  },
  {
    slug: "ambulance",
    title: "Ambulance Ansøgning",
    desc: "Ansøg om at blive en del af Invert ambulanceberedskabet.",
    status: "Åben",
    requirements: ["Minimum 18 år gammel", "Aktiv medlem af serveren", "God forståelse af roleplay"],
    eta: "Estimeret behandlingstid: 2-5 dage",
    actionText: "Start Ansøgning",
  },
  {
    slug: "gang",
    title: "Bande Ansøgning",
    desc: "Ansøg om at oprette en bande på Invert.",
    status: "Åben",
    requirements: ["Godkendt allowlist ansøgning", "EUP samt MLO klar", "Docs dokument med medlemsliste, adfærdsregler, bande fremgang og mentalitet"],
    eta: "Estimeret behandlingstid: 2-5 dage",
    actionText: "Start Ansøgning",
  },
  {
    slug: "firma",
    title: "Firma Ansøgning",
    desc: "Ansøg om at oprette et firma på Invert.",
    status: "Åben",
    requirements: ["Godkendt allowlist ansøgning", "EUP samt MLO klar", "Docs dokument med adfærdsregler, firma fremgang og mentalitet"],
    eta: "Estimeret behandlingstid: 2-5 dage",
    actionText: "Start Ansøgning",
  },
]

type MeResponse = {
  user: null | {
    id: string
    username: string
    avatarUrl?: string | null
    isWhitelisted?: boolean
    steamId?: string | null
    steamLinked?: boolean
    isSuperAdmin?: boolean
    canReviewSlugs?: string[]
    canManageSlugs?: string[]
  }
}

type OpenConfig = Record<string, boolean>

function getTheme(slug: string) {
  const s = slug.toLowerCase()
  if (s === "police") return "blue"
  if (s === "ambulance") return "red"
  if (s === "staff") return "gold"
  if (s === "contentcreator") return "purple"
  if (s === "gang") return "orange"
  if (s === "firma") return "cyan"
  if (s === "allowlist") return "green"
  return "default"
}

function getIconPath(slug: string) {
  const s = slug.toLowerCase()
  if (s === "police") return "M12 1L3 5v6c0 5.55 3.84 10.74 9 12 5.16-1.26 9-6.45 9-12V5l-9-4zm0 10.99h7c-.53 4.12-3.28 7.79-7 8.94V12H5V6.3l7-3.11v8.8z"
  if (s === "ambulance") return "M19 3H5c-1.1 0-1.99.9-1.99 2L3 19c0 1.1.9 2 2 2h14c1.1 0 2-.9 2-2V5c0-1.1-.9-2-2-2zm-1 11h-4v4h-4v-4H6v-4h4V6h4v4h4v4z"
  if (s === "staff") return "M12 12c2.21 0 4-1.79 4-4s-1.79-4-4-4-4 1.79-4 4 1.79 4 4 4zm0 2c-2.67 0-8 1.34-8 4v2h16v-2c0-2.66-5.33-4-8-4z"
  if (s === "gang") return "M16 11c1.66 0 2.99-1.34 2.99-3S17.66 5 16 5c-1.66 0-3 1.34-3 3s1.34 3 3 3zm-8 0c1.66 0 2.99-1.34 2.99-3S9.66 5 8 5C6.34 5 5 6.34 5 8s1.34 3 3 3zm0 2c-2.33 0-7 1.17-7 3.5V19h14v-2.5c0-2.33-4.67-3.5-7-3.5zm8 0c-.29 0-.62.02-.97.05 1.16.84 1.97 1.97 1.97 3.45V19h6v-2.5c0-2.33-4.67-3.5-7-3.5z"
  if (s === "firma") return "M12 7V3H2v18h20V7H12zM6 19H4v-2h2v2zm0-4H4v-2h2v2zm0-4H4V9h2v2zm0-4H4V5h2v2zm4 12H8v-2h2v2zm0-4H8v-2h2v2zm0-4H8V9h2v2zm0-4H8V5h2v2zm10 12h-8v-2h2v-2h-2v-2h2v-2h-2V9h8v10zm-2-8h-2v2h2v-2zm0 4h-2v2h2v-2z"
  if (s === "contentcreator") return "M17 10.5V7c0-.55-.45-1-1-1H4c-.55 0-1 .45-1 1v10c0 .55.45 1 1 1h12c.55 0 1-.45 1-1v-3.5l4 4v-11l-4 4z"
  if (s === "allowlist") return "M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-2 15l-5-5 1.41-1.41L10 14.17l7.59-7.59L19 8l-9 9z"
  return "M14 2H6c-1.1 0-1.99.9-1.99 2L4 20c0 1.1.89 2 1.99 2H18c1.1 0 2-.9 2-2V8l-6-6zm2 16H8v-2h8v2zm0-4H8v-2h8v2zm-3-5V3.5L18.5 9H13z"
}

export default function ApplicationPage() {
  const navigate = useNavigate()
  const [activeTypes, setActiveTypes] = useState<string[]>([])
  const [me, setMe] = useState<MeResponse["user"]>(null)
  const [loading, setLoading] = useState(true)

  const [openCfg, setOpenCfg] = useState<OpenConfig>({})
  const [toggleBusy, setToggleBusy] = useState<string | null>(null)

  const API_BASE = useMemo(() => {
    const raw = import.meta.env.VITE_API_BASE_URL
    return raw.replace(/\/$/, "")
  }, [])

  const requiresWhitelist = (slug: string) => slug !== "allowlist"

  async function loadMeAndStatus() {
    const [meRes, statusRes] = await Promise.all([
      fetch(`${API_BASE}/api/me`, { credentials: "include" }),
      fetch(`${API_BASE}/api/my-application-status`, { credentials: "include" }),
    ])

    const meJson = meRes.ok ? await meRes.json().catch(() => null) : null
    const stJson = statusRes.ok ? await statusRes.json().catch(() => null) : null

    setMe(meJson?.user ?? null)
    setActiveTypes(Array.isArray(stJson?.activeTypes) ? stJson.activeTypes : [])
    return meJson?.user ?? null
  }

  async function loadOpenConfig() {
    try {
      const r = await fetch(`${API_BASE}/api/applications/open-config`, { credentials: "include" })
      const data = await r.json().catch(() => null)
      if (!r.ok) {
        return
      }
      setOpenCfg(data?.open || {})
    } catch {}
  }

  async function toggleOpen(slug: string, next: boolean) {
    setToggleBusy(slug)
    try {
      const r = await fetch(`${API_BASE}/api/applications/open-config/${slug}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ open: next }),
      })
      const data = await r.json().catch(() => null)
      if (!r.ok) {
        setToggleBusy(null)
        return
      }
      setOpenCfg((prev) => ({ ...prev, [slug]: !!data?.open }))
      setToggleBusy(null)
    } catch {
      setToggleBusy(null)
    }
  }

  useEffect(() => {
    let cancelled = false

    ;(async () => {
      try {
        await loadMeAndStatus()
        if (cancelled) return
        await loadOpenConfig()
        if (cancelled) return
        setLoading(false)
      } catch {
        if (!cancelled) setLoading(false)
      }
    })()

    return () => {
      cancelled = true
    }
  }, [API_BASE])

  const getIsOpen = (slug: string, fallback: boolean) => {
    if (Object.prototype.hasOwnProperty.call(openCfg, slug)) return !!openCfg[slug]
    return fallback
  }

  const canManageSlug = (slug: string) => {
    const list = me?.canManageSlugs || []
    return list.includes(slug)
  }

  return (
    <>
      <style>{styles}</style>

      <div className="page">
        <Header />

        <main className="content">
          <div className="container">
            <div className="hero">
              <h1 className="heroTitle">
                Vælg den type <span>ansøgning</span> du vil indgive
              </h1>

              <p className="heroSub">Her kan du se alle tilgængelige ansøgningstyper og starte din ansøgning. Vælg kategorien der matcher dine ambitioner.</p>
            </div>

            {me?.steamId ? (
            <section className="grid">
              {cards.map((c, index) => {
                const alreadyApplied = activeTypes.includes(c.slug)
                const needsWL = requiresWhitelist(c.slug)
                const needsSteam = true

                const isWhitelisted = !!me?.isWhitelisted
                const hasSteam = !!me?.steamId
                const blockedByWhitelistGate = needsWL && !isWhitelisted
                const blockedBySteamGate = needsSteam && !hasSteam
                const alreadyHasWhitelist = c.slug === "allowlist" && isWhitelisted

                const isOpen = getIsOpen(c.slug, c.status === "Åben")
                const blockedByClosed = !isOpen

                const disabled =
                  loading ||
                  alreadyApplied ||
                  blockedByWhitelistGate ||
                  blockedBySteamGate ||
                  alreadyHasWhitelist ||
                  blockedByClosed

                const label = alreadyApplied
                  ? "Du har allerede en aktiv ansøgning"
                  : alreadyHasWhitelist
                  ? "Du har allerede allowlist"
                  : blockedByWhitelistGate
                  ? "Du skal først have allowlist"
                  : blockedBySteamGate
                  ? "Du skal først forbinde Steam"
                  : blockedByClosed
                  ? "Ansøgningerne er lukket"
                  : c.actionText

                const adminToggleVisible = canManageSlug(c.slug)
                const adminToggleValue = isOpen
                const theme = getTheme(c.slug)

                return (
                  <article 
                    key={c.slug} 
                    className={`card ${theme} ${disabled ? "disabled" : ""}`}
                    style={{ animationDelay: `${index * 100}ms` }}
                  >
                    <div className="cardContent">
                      <div className="cardHeader">
                        <div className="iconWrap">
                          <svg viewBox="0 0 24 24" fill="currentColor">
                            <path d={getIconPath(c.slug)} />
                          </svg>
                        </div>
                        <div className={`statusBadge ${isOpen ? "open" : "closed"}`}>
                          <span className="dot" />
                          {isOpen ? "Åben" : "Lukket"}
                        </div>
                      </div>

                      <div className="cardBody">
                        <h3 className="cardTitle">{c.title}</h3>
                        <p className="cardDesc">{c.desc}</p>
                      </div>

                      <div className="reqBox">
                        <div className="reqTitle">KRAV & INFO</div>
                        <ul className="reqList">
                          {c.requirements.map((r, i) => (
                            <li key={i}>{r}</li>
                          ))}
                        </ul>
                        <div className="etaRow">
                          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="12" cy="12" r="10"/><path d="M12 6v6l4 2"/></svg>
                          <span>{c.eta}</span>
                        </div>
                      </div>

                      <div className="cardActions">
                        {adminToggleVisible && (
                          <button
                            type="button"
                            className={`adminBtn ${adminToggleValue ? "on" : "off"}`}
                            disabled={toggleBusy === c.slug}
                            onClick={(e) => {
                              e.stopPropagation()
                              toggleOpen(c.slug, !adminToggleValue)
                            }}
                          >
                            {adminToggleValue ? "Luk Ansøgning (Admin)" : "Åbn Ansøgning (Admin)"}
                          </button>
                        )}
                        
                        <button
                          className="ctaBtn"
                          type="button"
                          disabled={disabled}
                          onClick={() => navigate(`/a/${c.slug}`)}
                        >
                          {label}
                          {!disabled && (
                            <svg className="arrow" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                              <path d="M5 12h14M12 5l7 7-7 7" />
                            </svg>
                          )}
                        </button>
                      </div>
                    </div>
                    
                    <div className="glow" aria-hidden="true" />
                  </article>
                )
              })}
            </section>
            ) : null}

            {!me?.steamId && (
              <div className="steamConnect">
                <div className="steamContent">
                  <h2>Forbind din Steam konto</h2>
                  <p>For at kunne ansøge på Invert skal vi bekræfte din identitet via Steam.</p>
                  <button
                    className="steamBtn"
                    type="button"
                    onClick={() => {
                      const after = `${API_BASE}/auth/steam?redirect=${encodeURIComponent(location.origin + "/ansogninger")}`
                      const url = me ? after : `${API_BASE}/auth/discord?redirect=${encodeURIComponent(after)}`
                      window.location.href = url
                    }}
                  >
                    <svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 0C5.373 0 0 5.373 0 12c0 3.084 1.168 5.895 3.084 8.086l4.244-6.287C6.72 12.82 6.5 11.45 6.5 10c0-3.038 2.462-5.5 5.5-5.5s5.5 2.462 5.5 5.5-2.462 5.5-5.5 5.5c-.328 0-.648-.028-.962-.08l-2.094 3.102c.96.307 1.986.478 3.056.478 6.627 0 12-5.373 12-12S18.627 0 12 0z"/></svg>
                    Log ind med Steam
                  </button>
                </div>
              </div>
            )}
          </div>
        </main>

        <div className="bgGlow" aria-hidden="true" />

        <Footer />
      </div>
    </>
  )
}

const styles = `
@keyframes pageEnter {
  from { opacity: 0; transform: translateY(20px); }
  to { opacity: 1; transform: translateY(0); }
}
@keyframes cardEnter {
  from { opacity: 0; transform: translateY(30px) scale(0.95); }
  to { opacity: 1; transform: translateY(0) scale(1); }
}
@keyframes float {
  0%, 100% { transform: translateY(0px); }
  50% { transform: translateY(-20px); }
}
@keyframes rotateGlow {
  0% { transform: rotate(0deg); }
  100% { transform: rotate(360deg); }
}
@keyframes shimmer {
  0% { transform: translateX(-100%); }
  100% { transform: translateX(100%); }
}
@keyframes pulse {
  0%, 100% { opacity: 1; transform: scale(1); }
  50% { opacity: 0.6; transform: scale(1.3); }
}
@keyframes gradientFlow {
  0% { background-position: 0% 50%; }
  50% { background-position: 100% 50%; }
  100% { background-position: 0% 50%; }
}

html, body {
  margin: 0; padding: 0; width: 100%; height: 100%;
  overflow-x: hidden;
  background: #030304;
}

.page {
  min-height: 100vh;
  width: 100%;
  color: white;
  animation: pageEnter 0.6s cubic-bezier(0.2, 0.8, 0.2, 1);
  position: relative;
  overflow: hidden;
  background: #030304;
}

.content { padding-top: 140px; padding-bottom: 100px; position: relative; z-index: 10; }
.container { width: min(1280px, calc(100% - 48px)); margin: 0 auto; }

.hero { 
  text-align: center; 
  margin-bottom: 80px; 
  position: relative;
  animation: pageEnter 0.8s cubic-bezier(0.2, 0.8, 0.2, 1);
}
.heroTitle {
  margin: 0 0 24px;
  font-size: clamp(40px, 6vw, 72px);
  font-weight: 900;
  letter-spacing: -0.04em;
  line-height: 1;
  background: linear-gradient(180deg, #fff 0%, rgba(255,255,255,0.8) 100%);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  text-shadow: 0 0 80px rgba(99, 102, 241, 0.3);
}
.heroTitle span {
  background: linear-gradient(135deg, #c7d2fe 0%, #a5b4fc 30%, #6366f1 100%);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  display: inline-block;
  position: relative;
}
.heroTitle span::after {
  content: "";
  position: absolute;
  bottom: -8px;
  left: 0;
  right: 0;
  height: 3px;
  background: linear-gradient(90deg, transparent, #6366f1, transparent);
  border-radius: 2px;
  animation: shimmer 2s infinite;
}
.heroSub {
  margin: 0 auto;
  max-width: 680px;
  font-size: 18px;
  color: rgba(255,255,255,0.55);
  line-height: 1.7;
  font-weight: 400;
}

.grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(380px, 1fr));
  gap: 32px;
}

.card {
  background: rgba(15, 15, 20, 0.8);
  border: 1.5px solid rgba(255, 255, 255, 0.08);
  border-radius: 28px;
  position: relative;
  overflow: hidden;
  transition: all 0.5s cubic-bezier(0.2, 0.8, 0.2, 1);
  display: flex;
  flex-direction: column;
  animation: cardEnter 0.7s cubic-bezier(0.2, 0.8, 0.2, 1) backwards;
  backdrop-filter: blur(20px);
  box-shadow: 
    0 0 0 1px rgba(255, 255, 255, 0.03),
    0 20px 40px -15px rgba(0, 0, 0, 0.5);
}
.card::before {
  content: "";
  position: absolute;
  top: -50%;
  left: -50%;
  width: 200%;
  height: 200%;
  background: conic-gradient(from 0deg, transparent 0deg, rgba(99, 102, 241, 0.15) 60deg, transparent 120deg);
  animation: rotateGlow 6s linear infinite;
  opacity: 0;
  transition: opacity 0.5s;
}
.card:hover::before { opacity: 1; }

.card:hover {
  transform: translateY(-16px) scale(1.02);
  border-color: rgba(255, 255, 255, 0.15);
  box-shadow: 
    0 0 0 1px rgba(255, 255, 255, 0.08),
    0 30px 60px -15px rgba(0, 0, 0, 0.7),
    0 0 60px -10px rgba(99, 102, 241, 0.3);
}

.cardContent {
  padding: 28px;
  height: 100%;
  display: flex;
  flex-direction: column;
  position: relative;
  z-index: 2;
  gap: 20px;
}

/* Themes */
.card.blue .iconWrap { color: #60a5fa; background: rgba(96, 165, 250, 0.1); border-color: rgba(96, 165, 250, 0.2); }
.card.blue:hover .glow { background: radial-gradient(circle at top right, rgba(96, 165, 250, 0.2), transparent 70%); }

.card.red .iconWrap { color: #f87171; background: rgba(248, 113, 113, 0.1); border-color: rgba(248, 113, 113, 0.2); }
.card.red:hover .glow { background: radial-gradient(circle at top right, rgba(248, 113, 113, 0.2), transparent 70%); }

.card.gold .iconWrap { color: #fbbf24; background: rgba(251, 191, 36, 0.1); border-color: rgba(251, 191, 36, 0.2); }
.card.gold:hover .glow { background: radial-gradient(circle at top right, rgba(251, 191, 36, 0.2), transparent 70%); }

.card.green .iconWrap { color: #4ade80; background: rgba(74, 222, 128, 0.1); border-color: rgba(74, 222, 128, 0.2); }
.card.green:hover .glow { background: radial-gradient(circle at top right, rgba(74, 222, 128, 0.2), transparent 70%); }

.card.purple .iconWrap { color: #a78bfa; background: rgba(167, 139, 250, 0.1); border-color: rgba(167, 139, 250, 0.2); }
.card.purple:hover .glow { background: radial-gradient(circle at top right, rgba(167, 139, 250, 0.2), transparent 70%); }

.card.orange .iconWrap { color: #fb923c; background: rgba(251, 146, 60, 0.1); border-color: rgba(251, 146, 60, 0.2); }
.card.orange:hover .glow { background: radial-gradient(circle at top right, rgba(251, 146, 60, 0.2), transparent 70%); }

.card.cyan .iconWrap { color: #22d3ee; background: rgba(34, 211, 238, 0.1); border-color: rgba(34, 211, 238, 0.2); }
.card.cyan:hover .glow { background: radial-gradient(circle at top right, rgba(34, 211, 238, 0.2), transparent 70%); }

.card.default .iconWrap { color: #94a3b8; background: rgba(148, 163, 184, 0.1); border-color: rgba(148, 163, 184, 0.2); }

.cardHeader {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
}

.iconWrap {
  width: 52px; height: 52px;
  border-radius: 16px;
  display: flex; align-items: center; justify-content: center;
  border: 1px solid transparent;
  transition: all 0.4s cubic-bezier(0.2, 0.8, 0.2, 1);
  position: relative;
}
.iconWrap::before {
  content: "";
  position: absolute;
  inset: -4px;
  border-radius: 18px;
  background: inherit;
  filter: blur(12px);
  opacity: 0;
  transition: opacity 0.4s;
}
.card:hover .iconWrap { 
  transform: scale(1.15) rotate(-10deg); 
}
.card:hover .iconWrap::before { opacity: 0.8; }
.iconWrap svg { width: 26px; height: 26px; }

.statusBadge {
  padding: 6px 12px;
  border-radius: 20px;
  font-size: 12px;
  font-weight: 600;
  display: flex; align-items: center; gap: 6px;
  text-transform: uppercase;
  letter-spacing: 0.05em;
  position: relative;
  overflow: hidden;
}
.statusBadge::before {
  content: "";
  position: absolute;
  top: 0;
  left: -100%;
  width: 100%;
  height: 100%;
  background: linear-gradient(90deg, transparent, rgba(255, 255, 255, 0.3), transparent);
  animation: shimmer 3s infinite;
}
.statusBadge .dot { 
  width: 6px; height: 6px; border-radius: 50%; background: currentColor;
  animation: pulse 2s infinite;
}
.statusBadge.open { background: rgba(74, 222, 128, 0.1); color: #4ade80; border: 1px solid rgba(74, 222, 128, 0.2); }
.statusBadge.closed { background: rgba(248, 113, 113, 0.1); color: #f87171; border: 1px solid rgba(248, 113, 113, 0.2); }

@keyframes shimmer {
  0% { transform: translateX(-100%); }
  100% { transform: translateX(100%); }
}
@keyframes pulse {
  0%, 100% { opacity: 1; transform: scale(1); }
  50% { opacity: 0.5; transform: scale(1.2); }
}

.cardBody { flex: 1; }
.cardTitle { margin: 0 0 8px; font-size: 22px; font-weight: 700; color: #fff; }
.cardDesc { margin: 0; font-size: 15px; color: rgba(255,255,255,0.6); line-height: 1.5; }

.reqBox {
  background: rgba(0,0,0,0.2);
  border-radius: 16px;
  padding: 16px;
  border: 1px solid rgba(255,255,255,0.05);
  transition: all 0.3s ease;
  position: relative;
  overflow: hidden;
}
.reqBox::before {
  content: "";
  position: absolute;
  top: 0;
  left: -100%;
  width: 100%;
  height: 100%;
  background: linear-gradient(90deg, transparent, rgba(99, 102, 241, 0.05), transparent);
  transition: left 0.5s;
}
.card:hover .reqBox::before { left: 100%; }
.card:hover .reqBox {
  background: rgba(0,0,0,0.3);
  border-color: rgba(99, 102, 241, 0.1);
}
.reqTitle { font-size: 11px; font-weight: 700; color: rgba(255,255,255,0.4); text-transform: uppercase; letter-spacing: 0.05em; margin-bottom: 12px; }
.reqList { list-style: none; padding: 0; margin: 0; display: flex; flex-direction: column; gap: 8px; }
.reqList li {
  position: relative; padding-left: 14px; font-size: 13px; color: rgba(255,255,255,0.8);
}
.reqList li::before {
  content: ""; position: absolute; left: 0; top: 7px;
  width: 4px; height: 4px; border-radius: 50%; background: rgba(255,255,255,0.3);
}

.etaRow {
  margin-top: 14px; padding-top: 14px; border-top: 1px dashed rgba(255,255,255,0.1);
  display: flex; align-items: center; gap: 8px;
  font-size: 12px; color: rgba(255,255,255,0.5);
}
.etaRow svg { width: 14px; height: 14px; }

.cardActions { margin-top: auto; display: flex; flex-direction: column; gap: 10px; }

.ctaBtn {
  width: 100%; height: 48px;
  border-radius: 12px;
  border: none;
  background: linear-gradient(135deg, #fff 0%, #e0e7ff 100%);
  background-size: 200% 200%;
  color: #000;
  font-weight: 600;
  font-size: 15px;
  cursor: pointer;
  display: flex; align-items: center; justify-content: center; gap: 8px;
  transition: all 0.3s cubic-bezier(0.2, 0.8, 0.2, 1);
  position: relative;
  overflow: hidden;
}
.ctaBtn::before {
  content: "";
  position: absolute;
  top: 50%;
  left: 50%;
  width: 0;
  height: 0;
  border-radius: 50%;
  background: rgba(99, 102, 241, 0.2);
  transform: translate(-50%, -50%);
  transition: width 0.6s, height 0.6s;
}
.ctaBtn:not(:disabled):hover::before {
  width: 300px;
  height: 300px;
}
.ctaBtn:not(:disabled):hover { 
  background-position: 100% 50%;
  transform: translateY(-2px) scale(1.02); 
  box-shadow: 0 8px 20px rgba(99, 102, 241, 0.3);
}
.ctaBtn:not(:disabled):active { transform: translateY(0) scale(0.98); }
.ctaBtn .arrow { width: 18px; height: 18px; transition: transform 0.3s; position: relative; z-index: 1; }
.ctaBtn:hover .arrow { transform: translateX(4px); }

.ctaBtn:disabled {
  background: rgba(255,255,255,0.1);
  color: rgba(255,255,255,0.4);
  cursor: not-allowed;
}

.adminBtn {
  width: 100%; padding: 8px;
  border-radius: 8px;
  background: transparent;
  border: 1px solid rgba(255,255,255,0.1);
  color: rgba(255,255,255,0.6);
  font-size: 12px;
  cursor: pointer;
  transition: all 0.2s;
}
.adminBtn:hover { background: rgba(255,255,255,0.05); color: #fff; }

.glow {
  position: absolute;
  top: 0; left: 0; right: 0; height: 100%;
  opacity: 0;
  transition: opacity 0.5s ease;
  pointer-events: none;
  z-index: 1;
}
.card:hover .glow { opacity: 1; }

.card.disabled { opacity: 0.6; filter: grayscale(0.8); pointer-events: none; }

.steamConnect {
  margin-top: 40px;
  display: flex; justify-content: center;
}
.steamContent {
  background: rgba(20, 20, 30, 0.8);
  border: 1px solid rgba(255,255,255,0.1);
  padding: 40px;
  border-radius: 24px;
  text-align: center;
  max-width: 480px;
  backdrop-filter: blur(10px);
}
.steamContent h2 { margin: 0 0 10px; font-size: 24px; }
.steamContent p { color: rgba(255,255,255,0.6); margin: 0 0 24px; }
.steamBtn {
  background: #171a21;
  color: #fff;
  border: 1px solid rgba(255,255,255,0.2);
  padding: 12px 24px;
  border-radius: 12px;
  font-size: 16px;
  font-weight: 600;
  display: flex; align-items: center; justify-content: center; gap: 10px;
  cursor: pointer;
  transition: all 0.2s;
  width: 100%;
}
.steamBtn:hover { background: #2a475e; border-color: #66c0f4; }
.steamBtn svg { width: 24px; height: 24px; }

.bgGlow {
  position: absolute;
  left: 50%;
  top: 0;
  transform: translateX(-50%);
  width: 100%;
  height: 800px;
  background: radial-gradient(circle at center top, rgba(99, 102, 241, 0.2), rgba(139, 92, 246, 0.1) 40%, rgba(0,0,0,0) 70%);
  pointer-events: none;
  z-index: 1;
  animation: float 8s ease-in-out infinite;
}

@keyframes float {
  0%, 100% { transform: translateX(-50%) translateY(0px); }
  50% { transform: translateX(-50%) translateY(-30px); }
}

@media (max-width: 640px) {
  .heroTitle { font-size: 32px; }
  .grid { grid-template-columns: 1fr; }
}
`
