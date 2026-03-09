import { useMemo, useState } from "react"
import { useNavigate, useParams } from "react-router-dom"
import Header from "../components/header"
import Footer from "../components/footer"
import { FileText, Send, ArrowLeft, CheckCircle, AlertCircle, Info } from "lucide-react"

export type Field = { key: string; label: string; placeholder?: string; type?: "text" | "textarea" }
export type FormDef = { title: string; subtitle: string; fields: Field[] }

export const FORMS: Record<string, FormDef> = {
  allowlist: {
    title: "Whitelist",
    subtitle: "Udfyld felterne og send din ansøgning.",
    fields: [
      { key: "age", label: "Alder", placeholder: "F.eks. 18" },
      { key: "timer", label: "Hvor mange timer har du spillet?", placeholder: "500 timer+" },
    ],
  },
  
  staff: {
    title: "Staff",
    subtitle: "Udfyld felterne og send din ansøgning.",
    fields: [
      { key: "age", label: "Hvor gammel er du?" },
      { key: "elder", label: "Har du tidligere erfaring som staff?", type: "textarea" },
      { key: "strengths", label: "Hvad kan du bidrage med?", type: "textarea" },
      { key: "why", label: "Hvorfor lige dig?", type: "textarea" },
      { key: "other", label: "Andet vi burde vide om dig?", type: "textarea" },
    ],
  },

  contentcreator: {
    title: "Content Creator",
    subtitle: "Udfyld felterne og send din ansøgning.",
    fields: [
      { key: "age", label: "Hvor gammel er du?" },
      { key: "activity", label: "hvor aktiv kan du være?", type: "textarea" },
      { key: "strengths", label: "Hvad kan du bidrage med?", type: "textarea" },
      { key: "stream", label: "Hvad skal du streame?", type: "textarea" },
      { key: "other", label: "Andet vi burde vide om dig?", type: "textarea" },
    ],
  },

  police: {
    title: "Politi",
    subtitle: "Udfyld felterne og send din ansøgning.",
    fields: [
      { key: "age", label: "Alder", placeholder: "F.eks. 20" },
      { key: "experience", label: "Erfaring med politi‑RP", type: "textarea" },
      { key: "motivation", label: "Hvorfor vil du være en del af politiet?", type: "textarea" },
      { key: "situations", label: "Beskriv 1‑2 RP‑scenarier du har håndteret", type: "textarea" },
      { key: "strengths", label: "Styrker i RP og samarbejde", type: "textarea" },
      { key: "other", label: "Andet vi bør vide", type: "textarea" },
    ],
  },

  ambulance: {
    title: "Ambulance",
    subtitle: "Udfyld felterne og send din ansøgning.",
    fields: [
      { key: "age", label: "Alder", placeholder: "F.eks. 20" },
      { key: "medicalrp", label: "Erfaring med medicinsk RP", type: "textarea" },
      { key: "motivation", label: "Hvorfor vil du være en del af ambulanceberedskabet?", type: "textarea" },
      { key: "procedures", label: "Hvordan håndterer du typiske nødsituationer?", type: "textarea" },
      { key: "strengths", label: "Styrker i RP og samarbejde", type: "textarea" },
      { key: "other", label: "Andet vi bør vide", type: "textarea" },
    ],
  },

  gang: {
    title: "Bande",
    subtitle: "Udfyld felterne og send din ansøgning.",
    fields: [
      { key: "name", label: "Bandens navn" },
      { key: "concept", label: "Bandens koncept / tema" },
      { key: "hisorie", label: "Baggrundshistorie (kort)", type: "textarea" },
      { key: "members", label: "Antal medlemmer, ranks og discord", type: "textarea" },
      { key: "erfaing", label: "Bandens erfaring", type: "textarea" },
      { key: "activity", label: "Aktivitet", type: "textarea" },
      { key: "rpfocus", label: " RP-fokus", type: "textarea" },
      { key: "strengths", label: "Hvad kan I bidrage med til byen", type: "textarea" },
      { key: "rules", label: "Regelforståelse", type: "textarea" },
      { key: "elder", label: "Eventuelle tidligere sanktioner", type: "textarea" },
      { key: "other", label: "Andet vi bør vide", type: "textarea" },
    ],
  },

  firma: {
    title: "Firma",
    subtitle: "Udfyld felterne og send din ansøgning.",
    fields: [
      { key: "name", label: "Firma navn" },
      { key: "concept", label: "Firma type" },
      { key: "employes", label: "Antal ansatte (nu / forventet)", type: "textarea" },
      { key: "formol", label: "Hvad er formålet med firmaet, og hvilken RP vil det bidrage med?", type: "textarea" },
      { key: "erfaing", label: "Har I relevant erfaring? (kort)", type: "textarea" },
      { key: "other", label: "Andet vi bør vide", type: "textarea" },
    ],
  },
}

export default function ApplicationFormPage() {
  const { type } = useParams()
  const navigate = useNavigate()

  const API_BASE = useMemo(() => {
    const raw = import.meta.env.VITE_API_BASE_URL
    return raw.replace(/\/$/, "")
  }, [])

  const form = (type && FORMS[type]) || null
  const [answers, setAnswers] = useState<Record<string, string>>({})
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [success, setSuccess] = useState(false)

  if (!form) {
    return (
      <>
        <Header />
        <div className="page error-page">
          <div className="container">
            <AlertCircle size={48} className="error-icon" />
            <h1>Ukendt ansøgningstype</h1>
            <p>Den ansøgningstype du leder efter findes ikke.</p>
            <button className="btn primary" onClick={() => navigate("/ansogninger")}>
              Tilbage til oversigt
            </button>
          </div>
        </div>
      </>
    )
  }

  const submit = async () => {
    setSubmitting(true)
    setError(null)
    try {
      const res = await fetch(`${API_BASE}/api/applications`, {
        method: "POST",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ type, answers }),
      })

      if (res.status === 409) {
        setError("Du har allerede en aktiv ansøgning. Vent på behandling før du opretter en ny.")
        setSubmitting(false)
        return
      }

      if (!res.ok) {
        const t = await res.text()
        setError(t || "Noget gik galt")
        setSubmitting(false)
        return
      }

      setSuccess(true)
    } catch {
      setError("Kunne ikke sende ansøgning")
    } finally {
      setSubmitting(false)
    }
  }

  if (success) {
    return (
      <>
        <style>{styles}</style>
        <div className="page">
          <div className="bg-orb" />
          <Header />
          <main className="content">
            <div className="container success-container">
              <div className="success-card">
                <div className="success-icon">
                  <CheckCircle size={64} />
                  <div className="icon-glow" />
                </div>
                <h1 className="success-title">Ansøgning Sendt!</h1>
                <p className="success-text">
                  Vi har modtaget din ansøgning til <strong>{form.title}</strong>.
                  <br />
                  Du kan følge status på dine ansøgninger under "Mine Ansøgninger".
                </p>
                <div className="success-actions">
                  <button className="btn primary" onClick={() => navigate("/ansogninger")}>
                    Tilbage til oversigt
                  </button>
                  <button className="btn ghost" onClick={() => navigate("/mine-ansogninger")}>
                    Se mine ansøgninger
                  </button>
                </div>
              </div>
            </div>
          </main>
          <Footer />
        </div>
      </>
    )
  }

  return (
    <>
      <style>{styles}</style>
      <div className="page">
        <div className="bg-orb" />
        <Header />
        <main className="content">
          <div className="container">
            <div className="form-header">
              <button className="back-btn" onClick={() => navigate("/ansogninger")}>
                <ArrowLeft size={16} />
                <span>Tilbage</span>
              </button>
              
              <div className="header-content">
                <div className="badge">
                  <FileText size={14} className="badgeIcon" />
                  <span>Ansøgning</span>
                </div>
                <h1 className="title">
                  Ansøg om <span className="textGradient">{form.title}</span>
                </h1>
                <p className="sub">{form.subtitle}</p>
              </div>
            </div>

            <div className="form-card">
              <div className="form-grid">
                {form.fields.map((f, i) => (
                  <div 
                    key={f.key} 
                    className={`field ${f.type === "textarea" ? "full-width" : ""}`}
                    style={{ animationDelay: `${i * 50}ms` }}
                  >
                    <label className="label">
                      {f.label}
                      {f.type !== "textarea" && <span className="required">*</span>}
                    </label>
                    <div className="input-wrapper">
                      {f.type === "textarea" ? (
                        <textarea
                          className="input textarea"
                          placeholder={f.placeholder || "Skriv dit svar her..."}
                          value={answers[f.key] || ""}
                          onChange={(e) => setAnswers((p) => ({ ...p, [f.key]: e.target.value }))}
                        />
                      ) : (
                        <input
                          className="input"
                          placeholder={f.placeholder || "Indtast svar..."}
                          value={answers[f.key] || ""}
                          onChange={(e) => setAnswers((p) => ({ ...p, [f.key]: e.target.value }))}
                        />
                      )}
                      <div className="input-glow" />
                    </div>
                    {f.type === "textarea" && (
                      <div className="field-footer">
                        <div className="hint">
                          <Info size={12} />
                          <span>Vær grundig i din beskrivelse</span>
                        </div>
                        <div className="count">
                          <span className={(answers[f.key] || "").length > 0 ? "active" : ""}>
                            {String(answers[f.key] || "").length}
                          </span> tegn
                        </div>
                      </div>
                    )}
                  </div>
                ))}
              </div>

              {error && (
                <div className="error-banner">
                  <AlertCircle size={20} />
                  <span>{error}</span>
                </div>
              )}

              <div className="form-actions">
                <button 
                  className="btn primary submit-btn" 
                  type="button" 
                  onClick={submit} 
                  disabled={submitting}
                >
                  {submitting ? (
                    <>Sender...</>
                  ) : (
                    <>
                      Send Ansøgning
                      <Send size={16} />
                    </>
                  )}
                  <div className="btn-glow" />
                </button>
              </div>
            </div>
          </div>
        </main>
        <Footer />
      </div>
    </>
  )
}

const styles = `
@keyframes gradientFlow {
  0% { background-position: 0% 50%; }
  50% { background-position: 100% 50%; }
  100% { background-position: 0% 50%; }
}
@keyframes float {
  0%, 100% { transform: translateY(0px); }
  50% { transform: translateY(-20px); }
}
@keyframes shimmer {
  0% { transform: translateX(-100%); }
  100% { transform: translateX(100%); }
}
@keyframes scaleIn {
  from { opacity: 0; transform: scale(0.9); }
  to { opacity: 1; transform: scale(1); }
}
@keyframes rotateGlow {
  0% { transform: rotate(0deg); }
  100% { transform: rotate(360deg); }
}

:root {
  --primary: #6366f1;
  --primary-glow: rgba(99, 102, 241, 0.5);
  --bg-dark: #030304;
  --card-bg: rgba(20, 20, 24, 0.6);
  --border: rgba(255, 255, 255, 0.08);
}

.page {
  min-height: 100vh;
  width: 100%;
  background: var(--bg-dark);
  color: white;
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
  background: radial-gradient(circle, rgba(99, 102, 241, 0.2) 0%, rgba(139, 92, 246, 0.1) 40%, rgba(0,0,0,0) 70%);
  pointer-events: none;
  z-index: 0;
  filter: blur(80px);
  animation: float 8s ease-in-out infinite;
}
.bg-orb::before {
  content: "";
  position: absolute;
  top: 50%;
  left: 50%;
  transform: translate(-50%, -50%);
  width: 60%;
  height: 60%;
  background: radial-gradient(circle, rgba(236, 72, 153, 0.15) 0%, transparent 70%);
  filter: blur(60px);
  animation: float 6s ease-in-out infinite reverse;
}

.content { padding-top: 120px; padding-bottom: 80px; position: relative; z-index: 1; }
.container { width: min(800px, calc(100% - 48px)); margin: 0 auto; }

.form-header {
  margin-bottom: 40px;
  position: relative;
  text-align: center;
  animation: slideDown 0.6s cubic-bezier(0.2, 0.8, 0.2, 1);
}

.back-btn {
  position: absolute;
  left: 0;
  top: 0;
  display: flex;
  align-items: center;
  gap: 8px;
  background: rgba(255,255,255,0.05);
  border: 1px solid var(--border);
  color: rgba(255, 255, 255, 0.7);
  cursor: pointer;
  font-size: 13px;
  font-weight: 500;
  padding: 8px 16px;
  border-radius: 99px;
  transition: all 0.2s;
}
.back-btn:hover { 
  background: rgba(255,255,255,0.1); 
  color: #fff;
  transform: translateX(-2px);
}

.header-content { 
  display: flex; 
  flex-direction: column; 
  align-items: center; 
  padding-top: 20px;
}

.badge {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  padding: 6px 12px;
  background: rgba(99, 102, 241, 0.1);
  border: 1px solid rgba(99, 102, 241, 0.2);
  border-radius: 99px;
  font-size: 12px;
  font-weight: 600;
  color: #a5b4fc;
  margin-bottom: 16px;
  text-transform: uppercase;
  letter-spacing: 0.05em;
  position: relative;
  overflow: hidden;
  animation: scaleIn 0.5s cubic-bezier(0.2, 0.8, 0.2, 1);
}
.badge::before {
  content: "";
  position: absolute;
  top: 0;
  left: -100%;
  width: 100%;
  height: 100%;
  background: linear-gradient(90deg, transparent, rgba(255, 255, 255, 0.2), transparent);
  animation: shimmer 2s infinite;
}
.badgeIcon {
  animation: float 3s ease-in-out infinite;
}

.title {
  margin: 0 0 12px;
  font-size: clamp(32px, 4vw, 56px);
  font-weight: 800;
  letter-spacing: -0.03em;
  line-height: 1.1;
  text-shadow: 0 0 40px rgba(99, 102, 241, 0.3);
}

.textGradient {
  background: linear-gradient(135deg, #fff 30%, #a5b4fc 100%);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
}

.sub {
  margin: 0 auto;
  max-width: 500px;
  font-size: 16px;
  color: rgba(255, 255, 255, 0.5);
  line-height: 1.6;
}

.form-card {
  background: var(--card-bg);
  border: 1px solid var(--border);
  border-radius: 24px;
  padding: 40px;
  backdrop-filter: blur(24px);
  box-shadow: 0 25px 50px -12px rgba(0, 0, 0, 0.5);
  animation: slideUp 0.6s cubic-bezier(0.2, 0.8, 0.2, 1) 0.1s backwards;
  position: relative;
  overflow: hidden;
}
.form-card::before {
  content: "";
  position: absolute;
  top: 0;
  left: -100%;
  width: 100%;
  height: 100%;
  background: linear-gradient(90deg, transparent, rgba(99, 102, 241, 0.1), transparent);
  animation: shimmer 3s infinite;
}
.form-card::after {
  content: "";
  position: absolute;
  inset: 0;
  border-radius: 24px;
  padding: 1px;
  background: linear-gradient(135deg, rgba(99, 102, 241, 0.3), rgba(139, 92, 246, 0.3), rgba(236, 72, 153, 0.3));
  -webkit-mask: linear-gradient(#fff 0 0) content-box, linear-gradient(#fff 0 0);
  -webkit-mask-composite: xor;
  mask-composite: exclude;
  opacity: 0;
  transition: opacity 0.3s;
  pointer-events: none;
}
.form-card:hover::after { opacity: 1; }

.form-grid {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 24px;
  margin-bottom: 32px;
}

.field { 
  display: flex; 
  flex-direction: column; 
  gap: 8px; 
  opacity: 0;
  animation: fadeIn 0.4s ease-out forwards;
}
.field.full-width { grid-column: span 2; }

.label {
  font-size: 13px;
  font-weight: 600;
  color: rgba(255, 255, 255, 0.7);
  margin-left: 4px;
  text-transform: uppercase;
  letter-spacing: 0.02em;
}

.required { color: #f472b6; margin-left: 4px; }

.input-wrapper { position: relative; }

.input {
  width: 100%;
  background: rgba(0, 0, 0, 0.3);
  border: 1px solid var(--border);
  border-radius: 12px;
  padding: 14px 16px;
  color: #fff;
  font-family: inherit;
  font-size: 15px;
  transition: all 0.3s cubic-bezier(0.2, 0.8, 0.2, 1);
  outline: none;
  position: relative;
  z-index: 1;
}
.input:hover { 
  border-color: rgba(255,255,255,0.15); 
  transform: translateY(-1px);
}
.input:focus {
  background: rgba(0, 0, 0, 0.5);
  border-color: var(--primary);
  box-shadow: 0 0 0 1px var(--primary), 0 0 20px -5px var(--primary-glow), 0 4px 12px rgba(0,0,0,0.3);
  transform: translateY(-2px);
}
.input-wrapper::before {
  content: "";
  position: absolute;
  inset: 0;
  border-radius: 12px;
  background: linear-gradient(135deg, rgba(99, 102, 241, 0.2), rgba(139, 92, 246, 0.2));
  opacity: 0;
  transition: opacity 0.3s;
  pointer-events: none;
}
.input:focus + .input-wrapper::before { opacity: 1; }

.textarea {
  min-height: 140px;
  resize: vertical;
  line-height: 1.6;
}

.field-footer {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 0 4px;
  margin-top: -4px;
}

.hint {
  display: flex;
  align-items: center;
  gap: 6px;
  font-size: 12px;
  color: rgba(255, 255, 255, 0.4);
}

.count {
  font-size: 12px;
  color: rgba(255, 255, 255, 0.2);
  font-variant-numeric: tabular-nums;
  font-weight: 500;
}
.count span.active { color: var(--primary); }

.error-banner {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 16px;
  background: rgba(239, 68, 68, 0.1);
  border: 1px solid rgba(239, 68, 68, 0.2);
  border-radius: 12px;
  color: #fca5a5;
  font-size: 14px;
  font-weight: 500;
  margin-bottom: 24px;
  animation: shake 0.4s cubic-bezier(.36,.07,.19,.97) both;
}

.form-actions {
  display: flex;
  justify-content: flex-end;
  padding-top: 24px;
  border-top: 1px solid var(--border);
}

.btn {
  position: relative;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 10px;
  height: 52px;
  padding: 0 32px;
  border-radius: 14px;
  font-weight: 600;
  font-size: 15px;
  cursor: pointer;
  transition: all 0.3s cubic-bezier(0.2, 0.8, 0.2, 1);
  border: none;
  overflow: hidden;
}

.btn.primary {
  background: linear-gradient(135deg, #6366f1 0%, #8b5cf6 50%, #ec4899 100%);
  background-size: 200% 200%;
  color: #fff;
  box-shadow: 0 8px 20px -6px var(--primary-glow);
  animation: gradientFlow 3s ease infinite;
}

.btn.primary:hover:not(:disabled) {
  transform: translateY(-3px) scale(1.02);
  box-shadow: 0 15px 35px -8px var(--primary-glow);
  filter: brightness(1.15);
}
.btn.primary:active:not(:disabled) {
  transform: translateY(-1px) scale(0.98);
}

.btn:disabled {
  opacity: 0.6;
  cursor: not-allowed;
  filter: grayscale(0.5);
}

.btn-glow {
  position: absolute;
  top: 0; left: 0; width: 100%; height: 100%;
  background: linear-gradient(90deg, transparent, rgba(255,255,255,0.2), transparent);
  transform: translateX(-100%);
  transition: transform 0.5s;
}
.btn:hover .btn-glow { transform: translateX(100%); }

@keyframes slideDown { from { opacity: 0; transform: translateY(-20px); } to { opacity: 1; transform: translateY(0); } }
@keyframes slideUp { from { opacity: 0; transform: translateY(20px); } to { opacity: 1; transform: translateY(0); } }
@keyframes fadeIn { from { opacity: 0; transform: translateY(10px); } to { opacity: 1; transform: translateY(0); } }
@keyframes shake { 10%, 90% { transform: translate3d(-1px, 0, 0); } 20%, 80% { transform: translate3d(2px, 0, 0); } 30%, 50%, 70% { transform: translate3d(-4px, 0, 0); } 40%, 60% { transform: translate3d(4px, 0, 0); } }

@media (max-width: 700px) {
  .form-grid { grid-template-columns: 1fr; }
  .field.full-width { grid-column: span 1; }
  .form-card { padding: 24px; }
  .back-btn { position: static; margin-bottom: 20px; display: inline-flex; }
  .header-content { padding-top: 0; }
}

.success-container {
  display: flex;
  align-items: center;
  justify-content: center;
  min-height: 60vh;
}

.success-card {
  background: var(--card-bg);
  border: 1px solid var(--border);
  border-radius: 32px;
  padding: 60px 40px;
  text-align: center;
  backdrop-filter: blur(24px);
  max-width: 500px;
  width: 100%;
  animation: scaleIn 0.6s cubic-bezier(0.2, 0.8, 0.2, 1);
  box-shadow: 0 40px 80px -20px rgba(0, 0, 0, 0.6);
  position: relative;
  overflow: hidden;
}
.success-card::before {
  content: "";
  position: absolute;
  inset: 0;
  border-radius: 32px;
  padding: 2px;
  background: linear-gradient(135deg, rgba(74, 222, 128, 0.5), rgba(34, 197, 94, 0.5));
  -webkit-mask: linear-gradient(#fff 0 0) content-box, linear-gradient(#fff 0 0);
  -webkit-mask-composite: xor;
  mask-composite: exclude;
  animation: gradientFlow 3s ease infinite;
}

.success-icon {
  position: relative;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 100px;
  height: 100px;
  background: rgba(74, 222, 128, 0.1);
  border-radius: 50%;
  color: #4ade80;
  margin-bottom: 32px;
  border: 1px solid rgba(74, 222, 128, 0.2);
  animation: scaleIn 0.6s cubic-bezier(0.2, 0.8, 0.2, 1) 0.2s backwards;
}
.success-icon svg {
  animation: scaleIn 0.6s cubic-bezier(0.2, 0.8, 0.2, 1) 0.4s backwards;
}

.icon-glow {
  position: absolute;
  inset: 0;
  border-radius: 50%;
  background: radial-gradient(circle, rgba(74, 222, 128, 0.4), transparent 70%);
  filter: blur(20px);
  z-index: -1;
  animation: pulse 2s infinite;
}

@keyframes pulse { 0% { opacity: 0.5; transform: scale(0.8); } 50% { opacity: 1; transform: scale(1.2); } 100% { opacity: 0.5; transform: scale(0.8); } }

.success-title {
  font-size: 32px;
  font-weight: 800;
  margin: 0 0 16px;
  color: #fff;
  letter-spacing: -0.02em;
}

.success-text {
  font-size: 16px;
  color: rgba(255, 255, 255, 0.6);
  line-height: 1.6;
  margin-bottom: 40px;
}
.success-text strong { color: #fff; }

.success-actions {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.btn.ghost {
  background: transparent;
  border: 1px solid rgba(255, 255, 255, 0.1);
  color: rgba(255, 255, 255, 0.7);
}
.btn.ghost:hover {
  background: rgba(255, 255, 255, 0.05);
  color: #fff;
  border-color: rgba(255, 255, 255, 0.2);
}
`