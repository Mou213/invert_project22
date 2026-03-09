import { useEffect, useMemo, useRef, useState } from "react"
import Header from "../components/header"
import Footer from "../components/footer"

type Me =
  | {
      id: string
      username: string
      avatarUrl?: string | null
      isDeveloper?: boolean
    }
  | null

type DevUpdate = {
  id: number
  ts: string
  title: string
  content: string
  author_id: string | null
  author_username: string | null
}

export default function DevUpdatesPage() {
  const [me, setMe] = useState<Me>(null)
  const [items, setItems] = useState<DevUpdate[]>([])
  const [error, setError] = useState<string | null>(null)
  const [loading, setLoading] = useState(true)
  const [title, setTitle] = useState("")
  const [content, setContent] = useState("")
  const [busy, setBusy] = useState(false)
  const [preview, setPreview] = useState(false)
  const [search, setSearch] = useState("")
  const areaRef = useRef<HTMLTextAreaElement>(null)

  const API_BASE = useMemo(() => {
    const raw = import.meta.env.VITE_API_BASE_URL
    return raw.replace(/\/$/, "")
  }, [])

  useEffect(() => {
    let cancelled = false
    ;(async () => {
      try {
        const r = await fetch(`${API_BASE}/api/me`, { credentials: "include" })
        const j = await r.json().catch(() => null)
        if (!cancelled) setMe(j?.user || null)
      } catch {
        if (!cancelled) setMe(null)
      }
    })()
    return () => { cancelled = true }
  }, [API_BASE])

  useEffect(() => {
    let cancelled = false
    ;(async () => {
      try {
        setLoading(true)
        const r = await fetch(`${API_BASE}/api/dev/updates`, { credentials: "include" })
        const j = await r.json().catch(() => null)
        if (!r.ok) throw new Error("fetch_failed")
        const arr = Array.isArray(j?.items) ? j.items : []
        if (!cancelled) {
          setItems(arr)
          setError(null)
        }
      } catch {
        if (!cancelled) setError("Kunne ikke hente opdateringer")
      } finally {
        if (!cancelled) setLoading(false)
      }
    })()
    return () => { cancelled = true }
  }, [API_BASE])

  useEffect(() => {
    try {
      const t = localStorage.getItem("devupdate_title") || ""
      const c = localStorage.getItem("devupdate_content") || ""
      if (t) setTitle(t)
      if (c) setContent(c)
    } catch {}
  }, [])
  useEffect(() => {
    try {
      localStorage.setItem("devupdate_title", title)
      localStorage.setItem("devupdate_content", content)
    } catch {}
  }, [title, content])

  const canSubmit = useMemo(() => {
    const t = title.trim()
    const c = content.trim()
    return t.length >= 3 && c.length >= 3 && !busy && !!me?.isDeveloper
  }, [title, content, busy, me])

  function insertText(before: string, after: string = "") {
    const el = areaRef.current
    if (!el) return
    const start = el.selectionStart
    const end = el.selectionEnd
    const val = el.value
    const selected = val.substring(start, end)
    const nextVal = val.substring(0, start) + before + selected + after + val.substring(end)
    setContent(nextVal)
    setTimeout(() => {
      el.focus()
      el.selectionStart = start + before.length
      el.selectionEnd = end + before.length
    }, 0)
  }

  function escapeHtml(s: string) {
    return s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&#039;")
  }
  function toMarkdownHtml(src: string) {
    let s = escapeHtml(src)
    s = s.replace(/```([\s\S]*?)```/g, (_m, p1) => `<pre class="mdCode"><code>${p1}</code></pre>`)
    s = s.replace(/`([^`]+)`/g, (_m, p1) => `<code class="mdInline">${p1}</code>`)
    s = s.replace(/^######\s?(.*)$/gm, "<h6>$1</h6>")
    s = s.replace(/^#####\s?(.*)$/gm, "<h5>$1</h5>")
    s = s.replace(/^####\s?(.*)$/gm, "<h4>$1</h4>")
    s = s.replace(/^###\s?(.*)$/gm, "<h3>$1</h3>")
    s = s.replace(/^##\s?(.*)$/gm, "<h2>$1</h2>")
    s = s.replace(/^#\s?(.*)$/gm, "<h1>$1</h1>")
    s = s.replace(/\*\*(.*?)\*\*/g, "<strong>$1</strong>")
    s = s.replace(/\*(.*?)\*/g, "<em>$1</em>")
    s = s.replace(/\[([^\]]+)\]\((https?:\/\/[^\s)]+)\)/g, (_m, p1, p2) => `<a href="${p2}" target="_blank" rel="noopener noreferrer">${p1}</a>`)
    const lines = s.split(/\r?\n/)
    const out: string[] = []
    let listOpen = false
    for (const line of lines) {
      if (/^\s*[-*]\s+/.test(line)) {
        if (!listOpen) { out.push("<ul>"); listOpen = true }
        out.push(`<li>${line.replace(/^\s*[-*]\s+/, "")}</li>`)
      } else {
        if (listOpen) { out.push("</ul>"); listOpen = false }
        out.push(line.length ? `<p>${line}</p>` : "<br/>")
      }
    }
    if (listOpen) out.push("</ul>")
    return out.join("")
  }

  const submit = async () => {
    if (!canSubmit) return
    const t = title.trim()
    const c = content.trim()
    setBusy(true)
    try {
      const r = await fetch(`${API_BASE}/api/dev/updates`, {
        method: "POST",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ title: t, content: c }),
      })
      const j = await r.json().catch(() => null)
      if (!r.ok) throw new Error("post_failed")
      if (!j?.postedToDiscord) {
        setItems((prev) => [j.item, ...prev])
      }
      setTitle("")
      setContent("")
    } catch {
      setError("Kunne ikke oprette opdatering")
    } finally {
      setBusy(false)
    }
  }

  return (
    <>
      <style>{styles}</style>
      <div className="page">
        <Header />
        <main className="content">
          <div className="container">
            <div className="hero">
              <div className="heroIcon">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M17.25 6.75L22.5 12l-5.25 5.25m-10.5 0L1.5 12l5.25-5.25m7.5-3l-4.5 16.5" />
                </svg>
              </div>
              <h1 className="heroTitle">Server <span>Udvikling</span></h1>
              <p className="heroSub">Følg med i de seneste opdateringer, fejlrettelser og nye funktioner på serveren.</p>
            </div>

            {me?.isDeveloper ? (
              <section className="composer">
                <div className="composerHead">
                  <div className="composerTitle">Opret ny opdatering</div>
                  <div className="composerActions">
                    <button className={`previewBtn ${preview ? "active" : ""}`} onClick={() => setPreview(!preview)}>
                      {preview ? "Rediger" : "Forhåndsvisning"}
                    </button>
                  </div>
                </div>

                <div className="composerBody">
                  <input
                    className="titleInput"
                    placeholder="Overskrift på opdatering..."
                    maxLength={120}
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                  />
                  
                  {!preview && (
                    <div className="toolbar">
                      <button className="toolBtn" onClick={() => insertText("**", "**")} title="Fed">B</button>
                      <button className="toolBtn" onClick={() => insertText("*", "*")} title="Kursiv">I</button>
                      <span className="sep" />
                      <button className="toolBtn" onClick={() => insertText("`", "`")} title="Kode">{'<>'}</button>
                      <button className="toolBtn" onClick={() => insertText("```\n", "\n```")} title="Kodeblok">{'{ }'}</button>
                      <span className="sep" />
                      <button className="toolBtn" onClick={() => insertText("- ")} title="Punktliste">•</button>
                      <button className="toolBtn" onClick={() => insertText("# ")} title="Overskrift 1">H1</button>
                      <button className="toolBtn" onClick={() => insertText("## ")} title="Overskrift 2">H2</button>
                    </div>
                  )}

                  <div className="editorWrap">
                    {preview ? (
                      <div className="previewBox" dangerouslySetInnerHTML={{ __html: toMarkdownHtml(content) || "<p>Ingen indhold...</p>" }} />
                    ) : (
                      <textarea
                        ref={areaRef}
                        className="editor"
                        placeholder="Skriv din opdatering her... (Markdown understøttet)"
                        value={content}
                        onChange={(e) => setContent(e.target.value)}
                        onKeyDown={(e) => {
                          if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "enter") {
                            e.preventDefault()
                            submit()
                          } else if (e.key === "Tab") {
                            e.preventDefault()
                            const el = e.currentTarget
                            const start = el.selectionStart
                            const end = el.selectionEnd
                            const val = el.value
                            el.value = val.substring(0, start) + "  " + val.substring(end)
                            setContent(el.value)
                            el.selectionStart = el.selectionEnd = start + 2
                          }
                        }}
                      />
                    )}
                  </div>
                  
                  <div className="composerFooter">
                    <div className="charCount">{title.length}/120</div>
                    <button className="publishBtn" disabled={!canSubmit} onClick={submit}>
                      {busy ? "Udgiver..." : "Udgiv Opdatering"}
                    </button>
                  </div>
                </div>
              </section>
            ) : null}

            <div className="feedControls">
              <div className="searchWrap">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="11" cy="11" r="8"/><path d="M21 21l-4.35-4.35"/></svg>
                <input
                  placeholder="Søg i historikken..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                />
              </div>
              <div className="feedStat">{items.length} opdateringer</div>
            </div>

            {loading ? (
              <div className="loadingState">
                <div className="spinner"></div>
                <div>Henter opdateringer...</div>
              </div>
            ) : error ? (
              <div className="errorBanner">{error}</div>
            ) : items.length === 0 ? (
              <div className="emptyState">
                <div className="emptyIcon">📜</div>
                <div className="emptyTitle">Ingen opdateringer endnu</div>
                <div className="emptySub">Der er ikke udgivet nogen opdateringer endnu.</div>
              </div>
            ) : (
              <div className="timeline">
                <div className="timelineLine" />
                {items
                  .filter((it) => {
                    const q = search.trim().toLowerCase()
                    if (!q) return true
                    return (
                      it.title.toLowerCase().includes(q) ||
                      it.content.toLowerCase().includes(q) ||
                      (it.author_username || "").toLowerCase().includes(q)
                    )
                  })
                  .map((it) => (
                  <article key={it.id} className="updateCard">
                    <div className="updateNode">
                      <div className="nodeDot" />
                    </div>
                    <div className="updateContent">
                      <div className="updateHeader">
                        <div className="updateMeta">
                          <span className="updateDate">{new Date(it.ts).toLocaleDateString('da-DK', { day: 'numeric', month: 'long' })}</span>
                          <span className="updateTime">{new Date(it.ts).toLocaleTimeString('da-DK', { hour: '2-digit', minute: '2-digit' })}</span>
                        </div>
                        <h2 className="updateTitle">{it.title}</h2>
                        <div className="updateAuthor">
                          <div className="authorAvatar">
                            <span>{it.author_username?.[0] || "?"}</span>
                          </div>
                          <span className="authorName">{it.author_username || "Ukendt"}</span>
                          <button className="linkBtn" onClick={() => copyLink(it.id)} title="Kopier link">
                            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71"/><path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71"/></svg>
                          </button>
                        </div>
                      </div>
                      <div className="markdownBody" dangerouslySetInnerHTML={{ __html: toMarkdownHtml(it.content) }} />
                    </div>
                  </article>
                ))}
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

function copyLink(id: number) {
  const url = `${location.origin}${location.pathname}#devupdate-${id}`
  try {
    navigator.clipboard.writeText(url)
  } catch {}
}

const styles = `
@keyframes pageEnter {
  from { opacity: 0; transform: translateY(12px); }
  to { opacity: 1; transform: translateY(0); }
}

.page {
  min-height: 100vh;
  background: #000;
  color: #fff;
  position: relative;
  overflow-x: hidden;
  animation: pageEnter 0.4s ease-out;
}

.content { padding-top: 120px; padding-bottom: 80px; position: relative; z-index: 2; }
.container { width: min(800px, calc(100% - 48px)); margin: 0 auto; }

.hero { text-align: center; margin-bottom: 50px; }
.heroIcon {
  width: 64px; height: 64px;
  margin: 0 auto 20px;
  background: rgba(99, 102, 241, 0.1);
  border: 1px solid rgba(99, 102, 241, 0.2);
  border-radius: 20px;
  display: flex; align-items: center; justify-content: center;
  color: #6366f1;
}
.heroIcon svg { width: 32px; height: 32px; }

.heroTitle { font-size: clamp(32px, 5vw, 48px); font-weight: 800; margin: 0 0 12px; letter-spacing: -0.02em; }
.heroTitle span {
  background: linear-gradient(135deg, #fff 0%, #6366f1 100%);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
}
.heroSub { color: rgba(255,255,255,0.6); font-size: 16px; max-width: 500px; margin: 0 auto; line-height: 1.6; }

/* Composer */
.composer {
  background: #0f1115;
  border: 1px solid rgba(255,255,255,0.08);
  border-radius: 16px;
  overflow: hidden;
  margin-bottom: 40px;
  box-shadow: 0 4px 20px rgba(0,0,0,0.2);
}
.composerHead {
  background: rgba(255,255,255,0.03);
  padding: 12px 16px;
  border-bottom: 1px solid rgba(255,255,255,0.06);
  display: flex; justify-content: space-between; align-items: center;
}
.composerTitle { font-weight: 600; font-size: 13px; text-transform: uppercase; letter-spacing: 0.05em; color: rgba(255,255,255,0.5); }
.previewBtn {
  background: transparent; border: none; color: #6366f1;
  font-size: 13px; font-weight: 500; cursor: pointer;
  padding: 4px 8px; border-radius: 6px;
  transition: all 0.2s;
}
.previewBtn:hover { background: rgba(99, 102, 241, 0.1); }

.composerBody { padding: 16px; display: flex; flex-direction: column; gap: 12px; }

.titleInput {
  background: transparent; border: none; outline: none;
  font-size: 18px; font-weight: 600; color: #fff;
  width: 100%; padding: 8px 0;
  border-bottom: 1px solid rgba(255,255,255,0.1);
  transition: border-color 0.2s;
}
.titleInput:focus { border-color: #6366f1; }
.titleInput::placeholder { color: rgba(255,255,255,0.3); }

.toolbar {
  display: flex; gap: 4px; padding-bottom: 8px;
  border-bottom: 1px dashed rgba(255,255,255,0.1);
}
.toolBtn {
  width: 28px; height: 28px;
  display: flex; align-items: center; justify-content: center;
  background: transparent; border: 1px solid transparent;
  border-radius: 6px; color: rgba(255,255,255,0.6);
  font-size: 13px; font-weight: 600; cursor: pointer;
  font-family: monospace;
}
.toolBtn:hover { background: rgba(255,255,255,0.08); color: #fff; }
.sep { width: 1px; height: 16px; background: rgba(255,255,255,0.1); margin: 6px 4px; }

.editorWrap { min-height: 200px; position: relative; }
.editor {
  width: 100%; height: 200px; min-height: 200px;
  background: transparent; border: none; outline: none;
  color: rgba(255,255,255,0.9); font-size: 14px; line-height: 1.6;
  font-family: 'Menlo', 'Monaco', 'Courier New', monospace;
  resize: vertical;
}
.editor::placeholder { color: rgba(255,255,255,0.2); }

.previewBox {
  min-height: 200px;
  color: rgba(255,255,255,0.9); font-size: 14px; line-height: 1.6;
}

.composerFooter {
  display: flex; justify-content: space-between; align-items: center;
  padding-top: 12px; border-top: 1px solid rgba(255,255,255,0.06);
}
.charCount { font-size: 12px; color: rgba(255,255,255,0.4); }

.publishBtn {
  background: #6366f1; color: #fff;
  border: none; padding: 8px 16px; border-radius: 8px;
  font-weight: 600; font-size: 13px; cursor: pointer;
  transition: all 0.2s;
}
.publishBtn:hover { background: #4f46e5; transform: translateY(-1px); }
.publishBtn:disabled { background: rgba(255,255,255,0.1); color: rgba(255,255,255,0.4); cursor: not-allowed; transform: none; }

/* Feed Controls */
.feedControls {
  display: flex; justify-content: space-between; align-items: center;
  margin-bottom: 24px;
}
.searchWrap {
  background: rgba(255,255,255,0.05);
  border: 1px solid rgba(255,255,255,0.1);
  border-radius: 8px;
  padding: 0 12px; height: 40px;
  display: flex; align-items: center; gap: 10px;
  width: 300px;
  transition: border-color 0.2s;
}
.searchWrap:focus-within { border-color: #6366f1; }
.searchWrap svg { width: 16px; height: 16px; color: rgba(255,255,255,0.4); }
.searchWrap input {
  background: transparent; border: none; outline: none;
  color: #fff; font-size: 14px; width: 100%;
}
.feedStat { font-size: 13px; color: rgba(255,255,255,0.5); }

/* Timeline */
.timeline { position: relative; padding-left: 24px; display: flex; flex-direction: column; gap: 32px; }
.timelineLine {
  position: absolute; left: 6px; top: 20px; bottom: 20px;
  width: 2px; background: rgba(255,255,255,0.08);
}

.updateCard { position: relative; }
.updateNode {
  position: absolute; left: -29px; top: 0;
  width: 14px; height: 14px;
  background: #000;
  border: 2px solid #6366f1;
  border-radius: 50%;
  z-index: 2;
}
.nodeDot {
  width: 4px; height: 4px; background: #6366f1; border-radius: 50%;
  position: absolute; left: 50%; top: 50%; transform: translate(-50%, -50%);
}

.updateContent {
  background: rgba(255,255,255,0.03);
  border: 1px solid rgba(255,255,255,0.08);
  border-radius: 16px;
  padding: 24px;
  transition: all 0.2s;
}
.updateContent:hover {
  background: rgba(255,255,255,0.05);
  border-color: rgba(255,255,255,0.12);
}

.updateHeader { margin-bottom: 16px; padding-bottom: 16px; border-bottom: 1px solid rgba(255,255,255,0.06); }
.updateMeta {
  display: flex; gap: 10px; align-items: center;
  font-size: 12px; color: rgba(255,255,255,0.4);
  margin-bottom: 8px; font-family: monospace;
}
.updateDate { color: #6366f1; font-weight: 600; }

.updateTitle { margin: 0 0 12px; font-size: 20px; font-weight: 700; color: #fff; }

.updateAuthor { display: flex; align-items: center; gap: 8px; }
.authorAvatar {
  width: 20px; height: 20px; border-radius: 50%;
  background: rgba(255,255,255,0.1);
  display: flex; align-items: center; justify-content: center;
  font-size: 10px; font-weight: 700;
}
.authorName { font-size: 13px; color: rgba(255,255,255,0.8); font-weight: 500; }
.linkBtn {
  background: transparent; border: none; color: rgba(255,255,255,0.3);
  cursor: pointer; padding: 4px; display: flex; margin-left: auto;
}
.linkBtn:hover { color: #fff; }
.linkBtn svg { width: 14px; height: 14px; }

.markdownBody { font-size: 15px; line-height: 1.7; color: rgba(255,255,255,0.85); }
.markdownBody p { margin: 0 0 12px; }
.markdownBody p:last-child { margin: 0; }
.markdownBody h1, .markdownBody h2, .markdownBody h3 { color: #fff; margin: 16px 0 8px; font-weight: 600; }
.markdownBody h1 { font-size: 1.4em; border-bottom: 1px solid rgba(255,255,255,0.1); padding-bottom: 4px; }
.markdownBody h2 { font-size: 1.2em; }
.markdownBody ul { padding-left: 20px; margin: 0 0 12px; }
.markdownBody li { margin-bottom: 4px; }
.markdownBody code.mdInline {
  background: rgba(255,255,255,0.1);
  padding: 2px 6px; border-radius: 4px;
  font-family: monospace; font-size: 0.9em; color: #e0e7ff;
}
.markdownBody pre.mdCode {
  background: #0f1115;
  border: 1px solid rgba(255,255,255,0.1);
  padding: 12px; border-radius: 8px;
  overflow-x: auto; margin: 12px 0;
}
.markdownBody pre.mdCode code { font-family: monospace; font-size: 13px; color: #a5b4fc; }

.loadingState { text-align: center; padding: 60px; color: rgba(255,255,255,0.5); }
.spinner {
  width: 32px; height: 32px; border: 2px solid rgba(255,255,255,0.1);
  border-top-color: #6366f1; border-radius: 50%;
  animation: spin 1s linear infinite;
  margin: 0 auto 16px;
}
@keyframes spin { to { transform: rotate(360deg); } }

.errorBanner {
  background: rgba(248, 113, 113, 0.1); border: 1px solid rgba(248, 113, 113, 0.3);
  color: #fca5a5; padding: 16px; border-radius: 12px; text-align: center; margin-bottom: 20px;
}

.emptyState {
  text-align: center; padding: 60px 20px;
  background: rgba(255,255,255,0.02); border-radius: 20px;
  border: 1px dashed rgba(255,255,255,0.1);
}
.emptyIcon { font-size: 48px; margin-bottom: 16px; opacity: 0.5; }
.emptyTitle { font-size: 18px; font-weight: 600; margin-bottom: 8px; }
.emptySub { color: rgba(255,255,255,0.5); font-size: 14px; }

.bgGlow {
  position: absolute;
  left: 50%;
  top: 0;
  transform: translateX(-50%);
  width: 100%;
  height: 600px;
  background: radial-gradient(circle at center top, rgba(99, 102, 241, 0.12), rgba(0,0,0,0) 60%);
  pointer-events: none;
  z-index: 1;
}
`
