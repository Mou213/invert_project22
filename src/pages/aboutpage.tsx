import Header from "../components/header"
import { useEffect, useMemo, useState } from "react"

export default function AboutPage() {
  const API_BASE = useMemo(() => {
    const raw = import.meta.env.VITE_API_BASE_URL
    return raw.replace(/\/$/, "")
  }, [])

  const [teamMembers, setTeamMembers] = useState<any[]>([])

  useEffect(() => {
    const userIds = [
      "388992825368510474", // Trill
      "724972500181844100", // Malte
      "980753446833631313", // Falken
      "937776456271007854"  // Mikkel
    ]
    
    fetch(`${API_BASE}/api/discord/members?ids=${userIds.join(',')}`)
      .then(res => res.json())
      .then(data => setTeamMembers(data.items || []))
      .catch(() => {})
  }, [API_BASE])

  return (
    <>
      <style>{styles}</style>

      <div className="page">
        <div className="bg-orb" />
        <div className="bg-orb-2" />
        
        <Header />

        <main className="content">
          <div className="container">
            <div className="hero">
              <div className="crumb">
                <span className="dot" />
                FAQ & Support
              </div>

              <h1 className="title">
                Ofte Stillede <span className="accent">Spørgsmål</span>
              </h1>

              <p className="lead">
                Find svar på de mest almindelige spørgsmål om Invert. Kan du ikke finde hvad du leder efter? 
                Hop ind på vores Discord og stil dit spørgsmål der.
              </p>

              <div className="heroGrid">
                <div className="mini">
                  <div className="miniKicker">Hurtig Support</div>
                  <div className="miniText">Åbn en ticket i Discord og få hjælp fra vores support team.</div>
                </div>
                <div className="mini">
                  <div className="miniKicker">Detaljerede Guides</div>
                  <div className="miniText">Find svar på alt fra ansøgninger til server-regler.</div>
                </div>
                <div className="mini">
                  <div className="miniKicker">Community Hjælp</div>
                  <div className="miniText">Vores community er altid klar til at hjælpe nye spillere.</div>
                </div>
              </div>

              <div className="ctaRow">
                <a className="cta primary" href="https://discord.gg/kpeBh8Xbpf" target="_blank" rel="noreferrer">
                  Join Discord
                </a>
                <a className="cta ghost" href="/regler">
                  Læs regler
                </a>
              </div>
            </div>

            <section className="faqSection">
              <div className="faqIntro">
                <h2 className="h2">Generelle Spørgsmål</h2>
                <p className="muted">De spørgsmål vi får hele tiden. Læs dem igennem inden du spørger i Discord.</p>
              </div>

              <div className="faqGrid">
                <details className="qa glass" open>
                  <summary>Hvordan bliver man en del af Invert?</summary>
                  <div className="qaBody">
                    Send en ansøgning via ansøgningssiden. Skriv noget ordentligt, så kigger vi på den og vender tilbage.
                    Det er ikke sværere end det. Husk at læse reglerne først!
                  </div>
                </details>

                <details className="qa glass">
                  <summary>Hvor lang tid tager det at få svar?</summary>
                  <div className="qaBody">
                    Vi prøver at svare hurtigt, men vi har også liv uden for skærmen. Giv os lidt tid og du hører fra os.
                    Spar dig selv for at spørge i Discord efter 2 timer.
                  </div>
                </details>

                <details className="qa glass">
                  <summary>Hvad kigger I på i en ansøgning?</summary>
                  <div className="qaBody">
                    Vi kigger på om du virker seriøs, har læst reglerne og faktisk gider skrive noget. En ansøgning på
                    to linjer ryger direkte i papirkurven. Vis os at du har tænkt over det.
                  </div>
                </details>

                <details className="qa glass">
                  <summary>Hvor finder jeg reglerne?</summary>
                  <div className="qaBody">
                    Under "Regler" i menuen øverst. Læs dem ordentligt — det er dit eget ansvar at kende dem,
                    og "det vidste jeg ikke" holder ikke i en ban-sag.
                  </div>
                </details>

                <details className="qa glass">
                  <summary>Kan jeg spille på serveren uden whitelist?</summary>
                  <div className="qaBody">
                    Nej, Invert er en whitelist-server. Du skal først godkendes gennem ansøgningsprocessen før du kan
                    hoppe ind. Det sikrer kvaliteten af RP'en.
                  </div>
                </details>

                <details className="qa glass">
                  <summary>Hvad sker der hvis jeg bryder reglerne?</summary>
                  <div className="qaBody">
                    Afhængigt af hvor alvorligt det er, kan du få en advarsel, kick eller ban. Vi er fair, men vi
                    tolererer ikke folk der ødelægger oplevelsen for andre.
                  </div>
                </details>

                <details className="qa glass">
                  <summary>Hvordan rapporterer jeg en spiller?</summary>
                  <div className="qaBody">
                    Åbn en ticket i Discord under support-kategorien. Beskriv situationen, giv os navne og tidspunkt,
                    og vi kigger på det. Clips/screenshots hjælper også.
                  </div>
                </details>

                <details className="qa glass">
                  <summary>Kan jeg blive staff på serveren?</summary>
                  <div className="qaBody">
                    Vi rekrutterer staff når vi har brug for det. Vær aktiv i communityet, vis at du kender reglerne
                    og opfører dig ordentligt. Så holder vi øje med dig.
                  </div>
                </details>
              </div>
            </section>

            <section className="techSection">
              <div className="techHead">
                <h2 className="h2">Tekniske Spørgsmål</h2>
                <p className="muted">Problemer med at connecte eller andre tekniske issues? Her er svarene.</p>
              </div>

              <div className="faqGrid">
                <details className="qa glass">
                  <summary>Jeg kan ikke connecte til serveren?</summary>
                  <div className="qaBody">
                    Tjek først om du er whitelisted. Derefter sørg for at din FiveM er opdateret. Hvis det stadig ikke
                    virker, åbn en ticket i Discord med en beskrivelse af fejlen.
                  </div>
                </details>

                <details className="qa glass">
                  <summary>Serveren crasher hele tiden for mig?</summary>
                  <div className="qaBody">
                    Det er sandsynligvis dine mods eller cache. Prøv at slette din FiveM cache og fjern custom mods.
                    Hvis problemet fortsætter, kontakt support.
                  </div>
                </details>

                <details className="qa glass">
                  <summary>Hvordan linker jeg min Discord og Steam?</summary>
                  <div className="qaBody">
                    Log ind på hjemmesiden via Discord, gå til din dashboard og klik på "Link Steam". Du skal have
                    begge linket for at kunne sende ansøgninger.
                  </div>
                </details>

                <details className="qa glass">
                  <summary>Hvad er server IP'en?</summary>
                  <div className="qaBody">
                    Du finder serveren ved at søge efter "Invert" i FiveM server-browseren. Alternativt kan du finde
                    direkte connect info i vores Discord.
                  </div>
                </details>
              </div>
            </section>

            <section className="grid">
              <div className="card glass">
                <div className="cardHead">
                  <span className="iconBox" aria-hidden="true">
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                      <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
                    </svg>
                  </span>
                  <h2 className="h2">Vores mission</h2>
                </div>
                <p className="p">
                  Vi vil lave den server vi selv altid har manglet. Et sted hvor RPen faktisk betyder noget, folk er seriøse
                  og man ikke føler sig snydt første dag man hopper ind. Intet bullshit, bare god RP.
                </p>

                <div className="pillRow">
                  <span className="pill">Ingen pay-to-win</span>
                  <span className="pill">Seriøs RP</span>
                  <span className="pill">Stabil server</span>
                </div>
              </div>

              <div className="card glass">
                <div className="cardHead">
                  <span className="iconBox" aria-hidden="true">
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                      <circle cx="12" cy="12" r="10" />
                      <path d="M12 6v6l4 2" />
                    </svg>
                  </span>
                  <h2 className="h2">Vores værdier</h2>
                </div>

                <div className="bullets">
                  <div className="bullet">
                    <span className="bDot" />
                    <div>
                      <div className="bTitle">Fairness</div>
                      <div className="bText">Ingen favoritter. Reglerne gælder for alle — også dem der kender admin.</div>
                    </div>
                  </div>

                  <div className="bullet">
                    <span className="bDot" />
                    <div>
                      <div className="bTitle">Kvalitet</div>
                      <div className="bText">Vi gider ikke halvfærdige features. Hellere færre ting der virker end mange der crasher.</div>
                    </div>
                  </div>

                  <div className="bullet">
                    <span className="bDot" />
                    <div>
                      <div className="bTitle">Respekt</div>
                      <div className="bText">Du behøver ikke være bedste venner med alle, men opfør dig ordentligt. Det er ikke svært.</div>
                    </div>
                  </div>
                </div>
              </div>

              <div className="card glass wide">
                <div className="cardHead">
                  <span className="iconBox" aria-hidden="true">
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                      <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
                    </svg>
                  </span>
                  <h2 className="h2">Brug for mere hjælp?</h2>
                </div>

                <div className="twoCol">
                  <div className="col">
                    <div className="kicker">Discord Support</div>
                    <p className="p">
                      Åbn en ticket i vores Discord server. Beskriv dit problem tydeligt og vedhæft screenshots hvis
                      relevant. Vi svarer så hurtigt vi kan.
                    </p>
                  </div>
                  <div className="col">
                    <div className="kicker">Community Forum</div>
                    <p className="p">
                      Stil spørgsmål i vores community channels. Ofte har andre spillere oplevet det samme og kan
                      hjælpe dig hurtigere end staff.
                    </p>
                  </div>
                  <div className="col">
                    <div className="kicker">Guides & Tutorials</div>
                    <p className="p">
                      Tjek vores guide-sektion i Discord for detaljerede tutorials om alt fra character creation til
                      avancerede RP-scenarier.
                    </p>
                  </div>
                  <div className="col">
                    <div className="kicker">Bug Reports</div>
                    <p className="p">
                      Fundet en bug? Rapporter den i bug-report kanalen med så mange detaljer som muligt. Det hjælper
                      os med at fixe det hurtigere.
                    </p>
                  </div>
                </div>

                <div className="note">
                  <div className="noteTitle">Vigtigt</div>
                  <div className="noteText">
                    Læs altid <a className="link" href="/regler">reglerne</a> først før du stiller spørgsmål. Mange svar finder du der.
                    Brug søgefunktionen i Discord for at se om dit spørgsmål allerede er besvaret.
                  </div>
                </div>
              </div>
            </section>

            <section className="teamSection">
              <div className="teamHead">
                <h2 className="h2">Mød <span className="accent">Teamet</span></h2>
                <p className="muted">De mennesker der står bag Invert og sørger for at alt kører smooth.</p>
              </div>

              <div className="teamGrid">
                {teamMembers.length > 0 ? teamMembers.map((m, idx) => {
                  const allowedRoles = ["manager", "developer", "staff ansvarlig", "support ansvarlig", "support lead", "bande team", "cc ansvarlig"]
                  
                  const tags = (m.roles || [])
                    .filter((r: any) => allowedRoles.some(ar => r.name.toLowerCase().includes(ar)))
                    .map((r: any) => {
                      let cls = "staff"
                      const n = r.name.toLowerCase()
                      if (n.includes("developer")) cls = "dev"
                      else if (n.includes("manager")) cls = "manager"
                      else if (n.includes("cc")) cls = "cc"
                      else if (n.includes("bande")) cls = "bande"
                      else if (n.includes("support")) cls = "support"
                      
                      return { label: r.name, class: cls }
                    })
                    .sort((a: any, b: any) => (a.label.toLowerCase().includes("manager") ? -1 : 1))

                  if (!tags.find((t: any) => t.label.toLowerCase().includes("manager"))) {
                    tags.unshift({ label: "Manager", class: "manager" })
                  }

                  if (tags.length === 0) tags.push({ label: "Team Member", class: "staff" })

                  const primaryRole = "Manager"

                  return (
                    <div className="teamCard glass" key={m.id} style={{ "--delay": `${idx * 100}ms` } as any}>
                      <div className="tcHeader">
                        <div className="tcAvatar" style={{ backgroundImage: `url(${m.avatarUrl || 'https://cdn.discordapp.com/embed/avatars/0.png'})` }} />
                        <div className="tcInfo">
                          <div className="tcName">{m.username}</div>
                          <div className="tcRole">{primaryRole}</div>
                        </div>
                      </div>
                      <div className="tcBody">
                        <div className="tcSection">
                          <div className="tcLabel">Kompetencer</div>
                          <div className="tcTags">
                            {tags.map((t: any, i: number) => (
                              <span key={i} className={`tcTag ${t.class}`}>{t.label}</span>
                            ))}
                          </div>
                        </div>
                        <div className="tcSection">
                          <div className="tcLabel">Discord</div>
                          <div className="tcDiscord">
                            <div className="dcDot" />
                            <span>@{m.username.toLowerCase().replace(/\s+/g, '.')}</span>
                          </div>
                        </div>
                      </div>
                    </div>
                  )
                }) : (
                  <div style={{color:'rgba(255,255,255,0.5)', textAlign:'center', gridColumn:'1/-1'}}>Indlæser team...</div>
                )}
              </div>
            </section>

            <footer className="foot">
              <div className="footCard glass">
                <div className="footLeft">
                  <div className="footTitle">Klar til at hoppe ind?</div>
                  <div className="footText">Tjek hvilke ansøgninger der er åbne og send din — det koster ingenting at prøve.</div>
                </div>
                <a className="cta primary" href="/ansogninger">
                  Åbn ansøgninger
                </a>
              </div>
            </footer>
          </div>
        </main>
      </div>
    </>
  )
}

const styles = `
@keyframes pageEnter {
  from { opacity: 0; transform: translateY(12px); }
  to { opacity: 1; transform: translateY(0); }
}

:root {
  --bg: #030304;
  --card-bg: rgba(20, 20, 24, 0.6);
  --card-border: rgba(255, 255, 255, 0.08);
  --primary: #6366f1;
  --primary-glow: rgba(99, 102, 241, 0.2);
  --text-main: #ffffff;
  --text-muted: #a1a1aa;
}

.page {
  min-height: 100vh;
  position: relative;
  overflow-x: hidden;
  color: var(--text-main);
  background: var(--bg);
  animation: pageEnter 0.6s cubic-bezier(0.16, 1, 0.3, 1);
}

.bg-orb {
  position: fixed;
  top: -20vh;
  left: 50%;
  transform: translateX(-50%);
  width: 80vw;
  height: 60vh;
  background: radial-gradient(circle, rgba(99, 102, 241, 0.15) 0%, rgba(0,0,0,0) 70%);
  pointer-events: none;
  z-index: 0;
  filter: blur(60px);
}

.bg-orb-2 {
  position: fixed;
  bottom: -20vh;
  right: 10%;
  width: 50vw;
  height: 50vh;
  background: radial-gradient(circle, rgba(236, 72, 153, 0.08) 0%, rgba(0,0,0,0) 70%);
  pointer-events: none;
  z-index: 0;
  filter: blur(80px);
}

.content {
  position: relative;
  z-index: 1;
  padding: 110px 24px 80px;
}

.container {
  max-width: 1200px;
  margin: 0 auto;
}

.hero {
  max-width: 900px;
  margin-bottom: 40px;
}

.crumb {
  display: inline-flex;
  align-items: center;
  gap: 10px;
  padding: 6px 14px;
  border-radius: 999px;
  background: rgba(255,255,255,0.06);
  border: 1px solid rgba(255,255,255,0.12);
  color: rgba(255,255,255,0.90);
  font-size: 13px;
  margin-bottom: 24px;
}

.dot {
  width: 6px;
  height: 6px;
  border-radius: 999px;
  background: #ffffff;
  box-shadow: 0 0 10px rgba(255,255,255,0.5);
}

.title {
  font-size: 56px;
  line-height: 1.05;
  letter-spacing: -0.03em;
  margin: 0 0 24px;
  font-weight: 800;
  background: linear-gradient(135deg, #fff 30%, #94a3b8 100%);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  text-shadow: 0 0 40px rgba(255,255,255,0.1);
}

.accent {
  color: #a5b4fc;
  -webkit-text-fill-color: #a5b4fc;
}

.lead {
  margin: 0 0 32px;
  color: var(--text-muted);
  font-size: 18px;
  line-height: 1.6;
  max-width: 720px;
}

.heroGrid {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 16px;
  margin-bottom: 32px;
}

.mini {
  padding: 16px;
  border-radius: 16px;
  background: rgba(255,255,255,0.03);
  border: 1px solid rgba(255,255,255,0.06);
  backdrop-filter: blur(10px);
  transition: transform 0.2s, background 0.2s;
}

.mini:hover {
  background: rgba(255,255,255,0.05);
  transform: translateY(-2px);
}

.miniKicker {
  font-size: 11px;
  font-weight: 700;
  letter-spacing: 0.1em;
  text-transform: uppercase;
  color: #a5b4fc;
  margin-bottom: 8px;
}

.miniText {
  font-size: 13px;
  line-height: 1.5;
  color: rgba(255,255,255,0.7);
}

.ctaRow {
  display: flex;
  gap: 12px;
  flex-wrap: wrap;
}

.cta {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  height: 44px;
  padding: 0 24px;
  border-radius: 12px;
  text-decoration: none;
  font-size: 14px;
  font-weight: 600;
  transition: all 0.2s;
}

.cta.primary {
  background: #fff;
  color: #000;
  box-shadow: 0 0 20px rgba(255,255,255,0.1);
}
.cta.primary:hover {
  transform: translateY(-2px);
  box-shadow: 0 0 30px rgba(255,255,255,0.2);
}

.cta.ghost {
  background: rgba(255,255,255,0.06);
  color: #fff;
  border: 1px solid rgba(255,255,255,0.06);
}
.cta.ghost:hover {
  background: rgba(255,255,255,0.1);
}

.grid {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 24px;
  margin-bottom: 60px;
}

.card {
  border-radius: 24px;
  padding: 28px;
  transition: all 0.3s;
}

.glass {
  background: var(--card-bg);
  border: 1px solid var(--card-border);
  backdrop-filter: blur(12px);
  box-shadow: 0 4px 24px -1px rgba(0,0,0,0.2);
}
.glass:hover {
  border-color: rgba(255,255,255,0.15);
  transform: translateY(-4px);
  box-shadow: 0 20px 40px -4px rgba(0,0,0,0.3);
}

.wide { grid-column: 1 / -1; }

.cardHead {
  display: flex;
  align-items: center;
  gap: 14px;
  margin-bottom: 16px;
}

.iconBox {
  width: 42px;
  height: 42px;
  border-radius: 12px;
  background: rgba(255,255,255,0.06);
  border: 1px solid rgba(255,255,255,0.1);
  display: flex;
  align-items: center;
  justify-content: center;
  color: #a5b4fc;
}
.iconBox svg { width: 20px; height: 20px; }

.h2 {
  margin: 0;
  font-size: 20px;
  font-weight: 700;
  color: #fff;
}

.p {
  margin: 0;
  color: rgba(255,255,255,0.65);
  font-size: 15px;
  line-height: 1.6;
}

.pillRow {
  margin-top: 20px;
  display: flex;
  gap: 8px;
  flex-wrap: wrap;
}

.pill {
  font-size: 12px;
  padding: 6px 12px;
  border-radius: 999px;
  background: rgba(99, 102, 241, 0.1);
  border: 1px solid rgba(99, 102, 241, 0.2);
  color: #a5b4fc;
  font-weight: 600;
}

.bullets {
  display: flex;
  flex-direction: column;
  gap: 12px;
  margin-top: 12px;
}

.bullet {
  display: flex;
  align-items: flex-start;
  gap: 12px;
  padding: 12px;
  border-radius: 12px;
  background: rgba(255,255,255,0.03);
  border: 1px solid rgba(255,255,255,0.06);
}

.bDot {
  width: 8px;
  height: 8px;
  border-radius: 999px;
  background: #a5b4fc;
  box-shadow: 0 0 10px rgba(165, 180, 252, 0.4);
  margin-top: 6px;
  flex: 0 0 auto;
}

.bTitle {
  font-weight: 600;
  font-size: 14px;
  color: #fff;
  margin-bottom: 2px;
}

.bText {
  font-size: 13px;
  color: rgba(255,255,255,0.6);
  line-height: 1.5;
}

.twoCol {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 16px;
  margin-top: 16px;
}

.col {
  padding: 16px;
  border-radius: 16px;
  background: rgba(255,255,255,0.03);
  border: 1px solid rgba(255,255,255,0.06);
}

.kicker {
  font-size: 11px;
  font-weight: 700;
  letter-spacing: 0.1em;
  text-transform: uppercase;
  color: #a5b4fc;
  margin-bottom: 8px;
}

.note {
  margin-top: 20px;
  padding: 16px;
  border-radius: 16px;
  background: rgba(99, 102, 241, 0.1);
  border: 1px solid rgba(99, 102, 241, 0.2);
  display: flex;
  gap: 12px;
}

.noteTitle {
  font-weight: 700;
  font-size: 13px;
  color: #a5b4fc;
  text-transform: uppercase;
  letter-spacing: 0.05em;
}

.noteText {
  font-size: 14px;
  color: rgba(255,255,255,0.8);
  line-height: 1.5;
}

.link {
  color: #fff;
  text-decoration: underline;
  text-decoration-color: rgba(255,255,255,0.4);
  text-underline-offset: 2px;
  font-weight: 500;
}
.link:hover { text-decoration-color: #fff; }

.faqSection { margin-top: 60px; margin-bottom: 60px; }
.faqIntro { margin-bottom: 32px; text-align: center; }

.techSection { margin-bottom: 60px; }
.techHead { margin-bottom: 32px; text-align: center; }

.teamSection { margin-top: 80px; margin-bottom: 80px; }
.teamHead { margin-bottom: 48px; text-align: center; }

.teamGrid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(280px, 1fr));
  gap: 24px;
}

.teamCard {
  opacity: 0;
  transform: translateY(20px);
  animation: teamCardIn 0.6s cubic-bezier(0.2, 0.8, 0.2, 1) forwards;
  animation-delay: var(--delay);
  transition: all 0.3s ease;
  position: relative;
  overflow: hidden;
}

@keyframes teamCardIn {
  to { opacity: 1; transform: translateY(0); }
}

.teamCard::after {
  content: "";
  position: absolute;
  top: -50%; left: -50%;
  width: 200%; height: 200%;
  background: conic-gradient(from 0deg, transparent, rgba(99, 102, 241, 0.15), transparent 30%);
  animation: rotate 4s linear infinite;
  opacity: 0;
  transition: opacity 0.3s;
}

@keyframes rotate {
  to { transform: rotate(360deg); }
}

.teamCard:hover::after { opacity: 1; }
.teamCard:hover {
  transform: translateY(-8px);
  border-color: rgba(99, 102, 241, 0.4);
  box-shadow: 0 20px 40px -10px rgba(99, 102, 241, 0.3);
}

.tcHeader {
  display: flex;
  align-items: center;
  gap: 16px;
  padding: 24px;
  border-bottom: 1px solid rgba(255,255,255,0.06);
  position: relative;
  z-index: 1;
}

.tcAvatar {
  width: 64px;
  height: 64px;
  border-radius: 50%;
  background-size: cover;
  background-position: center;
  border: 3px solid rgba(99, 102, 241, 0.3);
  flex-shrink: 0;
  transition: all 0.3s ease;
  position: relative;
}

.tcAvatar::after {
  content: "";
  position: absolute;
  inset: -3px;
  border-radius: 50%;
  background: conic-gradient(from 0deg, #6366f1, #8b5cf6, #6366f1);
  z-index: -1;
  opacity: 0;
  transition: opacity 0.3s;
}

.teamCard:hover .tcAvatar {
  transform: scale(1.1) rotate(5deg);
  border-color: rgba(99, 102, 241, 0.6);
}

.teamCard:hover .tcAvatar::after { opacity: 1; }

.tcInfo { flex: 1; min-width: 0; }

.tcName {
  font-size: 18px;
  font-weight: 700;
  color: #fff;
  margin-bottom: 4px;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.tcRole {
  font-size: 13px;
  color: #a5b4fc;
  font-weight: 600;
}

.tcBody {
  padding: 20px 24px;
  display: flex;
  flex-direction: column;
  gap: 20px;
  position: relative;
  z-index: 1;
}

.tcSection { }

.tcLabel {
  font-size: 11px;
  font-weight: 700;
  letter-spacing: 0.1em;
  text-transform: uppercase;
  color: rgba(255,255,255,0.4);
  margin-bottom: 10px;
}

.tcTags {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
}

.tcTag {
  font-size: 11px;
  padding: 4px 10px;
  border-radius: 6px;
  font-weight: 600;
  border: 1px solid;
  transition: all 0.2s;
}

.tcTag.manager {
  background: rgba(239, 68, 68, 0.1);
  border-color: rgba(239, 68, 68, 0.3);
  color: #fca5a5;
}

.tcTag.dev {
  background: rgba(99, 102, 241, 0.1);
  border-color: rgba(99, 102, 241, 0.3);
  color: #a5b4fc;
}

.tcTag.staff {
  background: rgba(59, 130, 246, 0.1);
  border-color: rgba(59, 130, 246, 0.3);
  color: #93c5fd;
}

.tcTag.support {
  background: rgba(34, 197, 94, 0.1);
  border-color: rgba(34, 197, 94, 0.3);
  color: #86efac;
}

.tcTag.cc {
  background: rgba(168, 85, 247, 0.1);
  border-color: rgba(168, 85, 247, 0.3);
  color: #c084fc;
}

.tcTag.bande {
  background: rgba(245, 158, 11, 0.1);
  border-color: rgba(245, 158, 11, 0.3);
  color: #fbbf24;
}

.tcTag:hover {
  transform: translateY(-2px);
  box-shadow: 0 4px 12px rgba(0,0,0,0.3);
}

.tcDiscord {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 10px 12px;
  background: rgba(88, 101, 242, 0.1);
  border: 1px solid rgba(88, 101, 242, 0.2);
  border-radius: 8px;
  font-size: 13px;
  color: #a5b4fc;
  font-weight: 500;
  transition: all 0.2s;
}

.tcDiscord:hover {
  background: rgba(88, 101, 242, 0.15);
  border-color: rgba(88, 101, 242, 0.4);
}

.dcDot {
  width: 8px;
  height: 8px;
  border-radius: 50%;
  background: #4ade80;
  box-shadow: 0 0 8px #4ade80;
  flex-shrink: 0;
}

.faq { margin-top: 40px; }
.faqHead { margin-bottom: 24px; max-width: 900px; }
.muted {
  margin: 8px 0 0;
  color: var(--text-muted);
  font-size: 16px;
  line-height: 1.6;
}

.faqGrid {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 16px;
}

.qa {
  padding: 20px;
  border-radius: 16px;
  transition: all 0.2s;
}
.qa[open] { background: rgba(255,255,255,0.08); border-color: rgba(255,255,255,0.15); }

.qa summary {
  cursor: pointer;
  font-weight: 600;
  font-size: 15px;
  color: #fff;
  list-style: none;
  display: flex;
  align-items: center;
  justify-content: space-between;
}
.qa summary::-webkit-details-marker { display: none; }
.qa summary::after {
  content: "+";
  font-size: 18px;
  color: rgba(255,255,255,0.5);
  font-weight: 400;
}
.qa[open] summary::after { content: "−"; }

.qaBody {
  margin-top: 12px;
  color: rgba(255,255,255,0.65);
  font-size: 14px;
  line-height: 1.6;
}

.foot { margin-top: 60px; }
.footCard {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 20px;
  padding: 32px;
  border-radius: 24px;
}

.footTitle {
  font-weight: 700;
  font-size: 20px;
  color: #fff;
}

.footText {
  margin-top: 6px;
  color: rgba(255,255,255,0.6);
  font-size: 14px;
}

@media (max-width: 900px) {
  .title { font-size: 42px; }
  .grid { grid-template-columns: 1fr; }
  .faqGrid { grid-template-columns: 1fr; }
  .heroGrid { grid-template-columns: 1fr; }
  .twoCol { grid-template-columns: 1fr; }
  .footCard { flex-direction: column; align-items: stretch; text-align: center; }
  .footLeft { margin-bottom: 16px; }
}
`
