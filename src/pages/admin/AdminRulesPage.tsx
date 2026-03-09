import { useEffect, useMemo, useState } from "react"
import { Plus, Trash2, Save, AlertCircle, ChevronDown, ChevronUp } from "lucide-react"

type RuleItem = { id: string; text: string }
type RuleSection = { title: string; items: RuleItem[]; lead?: string }
type Callout = { title: string; text: string }
type RuleSet = {
  id: string
  title: string
  subtitle?: string
  icon?: string
  intro?: string[]
  callouts?: Callout[]
  sections: RuleSection[]
}

type Me = {
  id: string
  username: string
  isDeveloper?: boolean
} | null

export default function AdminRulesPage() {
  const [me, setMe] = useState<Me>(null)
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [ruleSets, setRuleSets] = useState<RuleSet[]>([])
  const [expandedSets, setExpandedSets] = useState<Set<string>>(new Set())
  const [message, setMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null)
  const [hasUnsavedChanges, setHasUnsavedChanges] = useState(false)

  const API_BASE = useMemo(() => {
    const raw = import.meta.env.VITE_API_BASE_URL
    return raw.replace(/\/$/, "")
  }, [])

  // Warn before leaving with unsaved changes
  useEffect(() => {
    const handleBeforeUnload = (e: BeforeUnloadEvent) => {
      if (hasUnsavedChanges) {
        e.preventDefault()
        e.returnValue = ''
      }
    }
    window.addEventListener('beforeunload', handleBeforeUnload)
    return () => window.removeEventListener('beforeunload', handleBeforeUnload)
  }, [hasUnsavedChanges])

  useEffect(() => {
    let active = true
    ;(async () => {
      try {
        const res = await fetch(`${API_BASE}/api/me`, { credentials: "include" })
        const data = await res.json().catch(() => null)
        if (!active) return
        if (!res.ok || !data?.user?.isDeveloper) {
          setLoading(false)
          return
        }
        setMe(data.user)
        
        // Check for localStorage draft first
        const draft = localStorage.getItem('rules-draft')
        if (draft) {
          try {
            const parsed = JSON.parse(draft)
            setRuleSets(parsed)
            if (parsed.length > 0) {
              setExpandedSets(new Set([parsed[0].id]))
            }
            setMessage({ type: 'success', text: 'Ugemte ændringer gendannet' })
            setTimeout(() => setMessage(null), 3000)
            setLoading(false)
            return
          } catch {
            // If draft is corrupted, continue to load from server
          }
        }
        
        // Load rules from server
        const rulesRes = await fetch(`${API_BASE}/api/admin/rules`, { credentials: "include" })
        const rulesData = await rulesRes.json()
        if (rulesData.ruleSets) {
          setRuleSets(rulesData.ruleSets)
          // Expand first set by default
          if (rulesData.ruleSets.length > 0) {
            setExpandedSets(new Set([rulesData.ruleSets[0].id]))
          }
        }
        setLoading(false)
      } catch {
        setLoading(false)
      }
    })()
    return () => { active = false }
  }, [API_BASE])

  const toggleSet = (id: string) => {
    setExpandedSets(prev => {
      const next = new Set(prev)
      if (next.has(id)) next.delete(id)
      else next.add(id)
      return next
    })
  }

  const updateRuleText = (setIdx: number, secIdx: number, itemIdx: number, text: string) => {
    setRuleSets(prev => {
      const next = [...prev]
      next[setIdx].sections[secIdx].items[itemIdx].text = text
      // Save to localStorage as backup
      localStorage.setItem('rules-draft', JSON.stringify(next))
      return next
    })
    setHasUnsavedChanges(true)
  }

  const addRule = (setIdx: number, secIdx: number) => {
    setRuleSets(prev => {
      const next = [...prev]
      const section = next[setIdx].sections[secIdx]
      const lastId = section.items[section.items.length - 1]?.id || `${next[setIdx].id.toUpperCase()}.00`
      const match = lastId.match(/\.(\d+)$/)
      const num = match ? parseInt(match[1]) + 1 : 1
      const newId = `${next[setIdx].id.toUpperCase()}.${String(num).padStart(2, '0')}`
      section.items.push({ id: newId, text: 'Ny regel' })
      // Save to localStorage as backup
      localStorage.setItem('rules-draft', JSON.stringify(next))
      return next
    })
    setHasUnsavedChanges(true)
  }

  const deleteRule = (setIdx: number, secIdx: number, itemIdx: number) => {
    if (!confirm('Er du sikker på at du vil slette denne regel?')) return
    setRuleSets(prev => {
      const next = [...prev]
      next[setIdx].sections[secIdx].items.splice(itemIdx, 1)
      // Save to localStorage as backup
      localStorage.setItem('rules-draft', JSON.stringify(next))
      return next
    })
    setHasUnsavedChanges(true)
  }

  const saveRules = async () => {
    setSaving(true)
    setMessage(null)
    try {
      const res = await fetch(`${API_BASE}/api/admin/rules`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({ ruleSets })
      })
      
      if (res.ok) {
        setMessage({ type: 'success', text: 'Regler gemt!' })
        // Clear localStorage backup after successful save
        localStorage.removeItem('rules-draft')
        setHasUnsavedChanges(false)
        setTimeout(() => setMessage(null), 3000)
      } else {
        setMessage({ type: 'error', text: 'Kunne ikke gemme regler' })
      }
    } catch {
      setMessage({ type: 'error', text: 'Netværksfejl' })
    }
    setSaving(false)
  }

  return (
    <>
      <style>{styles}</style>
      <div className="rulesPage">
        {loading ? (
          <div className="state">
            <div className="spinner"></div>
            Indlæser...
          </div>
        ) : !me?.isDeveloper ? (
          <div className="state error">Ingen adgang til dette område.</div>
        ) : (
          <>
            <div className="header">
              <div>
                <h1 className="title">
                  Rediger <span className="accent">Regler</span>
                </h1>
                <p className="sub">
                  Administrer serverens regler. Ændringer vises med det samme på regler-siden.
                  {hasUnsavedChanges && <span style={{ color: '#fbbf24', marginLeft: '8px' }}>• Ugemte ændringer</span>}
                </p>
              </div>
              <button className="btn primary" onClick={saveRules} disabled={saving}>
                <Save size={18} />
                {saving ? 'Gemmer...' : 'Gem Ændringer'}
              </button>
            </div>

            {message && (
              <div className={`message ${message.type}`}>
                <AlertCircle size={16} />
                {message.text}
              </div>
            )}

            <div className="ruleSets">
              {ruleSets.map((set, setIdx) => (
                <div key={set.id} className="ruleSet">
                  <div className="setHeader" onClick={() => toggleSet(set.id)}>
                    <div className="setInfo">
                      <h2 className="setTitle">{set.title}</h2>
                      {set.subtitle && <p className="setSub">{set.subtitle}</p>}
                    </div>
                    <button className="toggleBtn">
                      {expandedSets.has(set.id) ? <ChevronUp size={20} /> : <ChevronDown size={20} />}
                    </button>
                  </div>

                  {expandedSets.has(set.id) && (
                    <div className="setBody">
                      {set.sections.map((section, secIdx) => (
                        <div key={secIdx} className="section">
                          <div className="sectionHeader">
                            <h3 className="sectionTitle">{section.title}</h3>
                            <button className="btn small" onClick={() => addRule(setIdx, secIdx)}>
                              <Plus size={14} />
                              Tilføj Regel
                            </button>
                          </div>

                          <div className="rules">
                            {section.items.map((item, itemIdx) => (
                              <div key={itemIdx} className="ruleRow">
                                <div className="ruleId">{item.id}</div>
                                <textarea
                                  className="ruleInput"
                                  value={item.text}
                                  onChange={(e) => updateRuleText(setIdx, secIdx, itemIdx, e.target.value)}
                                  rows={2}
                                />
                                <button 
                                  className="btn danger small"
                                  onClick={() => deleteRule(setIdx, secIdx, itemIdx)}
                                >
                                  <Trash2 size={14} />
                                </button>
                              </div>
                            ))}
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              ))}
            </div>
          </>
        )}
      </div>
    </>
  )
}

const styles = `
:root {
  --bg: #030304;
  --card-bg: rgba(20, 20, 24, 0.6);
  --card-border: rgba(255, 255, 255, 0.08);
  --primary: #6366f1;
  --text-main: #ffffff;
  --text-muted: #a1a1aa;
}

.rulesPage {
  background: rgba(10,10,16,0.75);
  border: 1px solid rgba(255,255,255,0.07);
  border-radius: 22px;
  padding: 32px;
  backdrop-filter: blur(24px);
  box-shadow: 0 24px 48px -12px rgba(0,0,0,0.4);
  min-height: 500px;
}

.header {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  margin-bottom: 32px;
  gap: 24px;
}

.title {
  font-size: 32px;
  font-weight: 800;
  margin: 0 0 8px;
  letter-spacing: -0.02em;
}

.accent {
  background: linear-gradient(135deg, #fff 30%, #94a3b8 100%);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
}

.sub {
  font-size: 15px;
  color: var(--text-muted);
  margin: 0;
}

.btn {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  padding: 12px 20px;
  border-radius: 12px;
  font-size: 14px;
  font-weight: 600;
  border: none;
  cursor: pointer;
  transition: all 0.2s;
  white-space: nowrap;
}

.btn.primary {
  background: var(--primary);
  color: #fff;
}

.btn.primary:hover {
  background: #5558e3;
  transform: translateY(-2px);
}

.btn.primary:disabled {
  opacity: 0.5;
  cursor: not-allowed;
  transform: none;
}

.btn.small {
  padding: 8px 12px;
  font-size: 13px;
}

.btn.danger {
  background: rgba(239, 68, 68, 0.1);
  color: #f87171;
  border: 1px solid rgba(239, 68, 68, 0.2);
}

.btn.danger:hover {
  background: rgba(239, 68, 68, 0.2);
}

.message {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 16px;
  border-radius: 12px;
  margin-bottom: 24px;
  font-size: 14px;
  font-weight: 500;
}

.message.success {
  background: rgba(74, 222, 128, 0.1);
  border: 1px solid rgba(74, 222, 128, 0.2);
  color: #4ade80;
}

.message.error {
  background: rgba(239, 68, 68, 0.1);
  border: 1px solid rgba(239, 68, 68, 0.2);
  color: #f87171;
}

.state {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  height: 300px;
  color: var(--text-muted);
  gap: 16px;
}

.spinner {
  width: 24px;
  height: 24px;
  border: 2px solid rgba(255,255,255,0.1);
  border-top-color: #fff;
  border-radius: 50%;
  animation: spin 1s linear infinite;
}

@keyframes spin { to { transform: rotate(360deg); } }

.ruleSets {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.ruleSet {
  background: rgba(255,255,255,0.02);
  border: 1px solid rgba(255,255,255,0.06);
  border-radius: 16px;
  overflow: hidden;
}

.setHeader {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 20px 24px;
  cursor: pointer;
  transition: background 0.2s;
}

.setHeader:hover {
  background: rgba(255,255,255,0.03);
}

.setInfo {
  flex: 1;
}

.setTitle {
  font-size: 20px;
  font-weight: 700;
  margin: 0 0 4px;
}

.setSub {
  font-size: 14px;
  color: var(--text-muted);
  margin: 0;
}

.toggleBtn {
  background: none;
  border: none;
  color: var(--text-muted);
  cursor: pointer;
  padding: 8px;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: color 0.2s;
}

.toggleBtn:hover {
  color: #fff;
}

.setBody {
  padding: 0 24px 24px;
  border-top: 1px solid rgba(255,255,255,0.06);
}

.section {
  margin-top: 24px;
}

.sectionHeader {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 16px;
}

.sectionTitle {
  font-size: 16px;
  font-weight: 600;
  margin: 0;
  color: rgba(255,255,255,0.9);
}

.rules {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.ruleRow {
  display: grid;
  grid-template-columns: 80px 1fr auto;
  gap: 12px;
  align-items: start;
}

.ruleId {
  font-family: 'JetBrains Mono', monospace;
  font-size: 12px;
  font-weight: 700;
  color: rgba(99, 102, 241, 0.8);
  padding: 10px 12px;
  background: rgba(99, 102, 241, 0.1);
  border: 1px solid rgba(99, 102, 241, 0.2);
  border-radius: 8px;
  text-align: center;
  height: fit-content;
}

.ruleInput {
  width: 100%;
  padding: 10px 14px;
  background: rgba(255,255,255,0.03);
  border: 1px solid rgba(255,255,255,0.08);
  border-radius: 8px;
  color: #fff;
  font-size: 14px;
  font-family: inherit;
  line-height: 1.5;
  resize: vertical;
  min-height: 44px;
  transition: all 0.2s;
}

.ruleInput:focus {
  outline: none;
  border-color: rgba(99, 102, 241, 0.4);
  background: rgba(255,255,255,0.05);
}

@media (max-width: 900px) {
  .header { flex-direction: column; align-items: stretch; }
  .ruleRow { grid-template-columns: 1fr; }
  .ruleId { width: fit-content; }
}
`
