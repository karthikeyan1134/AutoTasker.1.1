"use client";

import { useState, useRef } from "react";
import Link from "next/link";

/* ─── Types ─── */
interface Task {
  title: string;
  due: string | null;
  priority: "low" | "medium" | "high";
  done?: boolean;
}

interface Extraction {
  id: string;
  preview: string;
  tasks: Task[];
  timestamp: string;
}

/* ─── EXAMPLES ─── */
const EXAMPLES = [
  {
    label: "Project Email",
    text: `Hi team,\n\nPlease make sure the Q3 report is submitted by Friday EOD. We also need to schedule a sync with the design team — aim for Monday morning.\n\nAdditionally, can someone update the staging server before Wednesday? It's critical for the demo.\n\nThanks`,
  },
  {
    label: "Slack Thread",
    text: `Sarah: Can you review my PR before end of day?\nMike: Need to update the Figma file with new brand colors ASAP\nLead: Everyone needs to fill in the time-off form by tomorrow noon\nDevOps: Production deploy is Thursday 8pm, need sign-off from all leads`,
  },
  {
    label: "Meeting Notes",
    text: `Meeting Notes — Product Sync\n\nAction items:\n1. John to write API documentation by next Tuesday\n2. Marketing needs homepage copy changes — urgent before launch\n3. Backend: fix the auth bug found in testing, high priority\n4. Everyone: complete peer reviews for Q1 by end of week\n5. Design to deliver revised mobile checkout mockups by Thursday`,
  },
];

/* ─── MOCK TASKS ─── */
const MOCK_RESULTS: Record<number, Task[]> = {
  0: [
    { title: "Submit Q3 report", due: "Friday EOD", priority: "high" },
    { title: "Schedule sync with design team", due: "Monday morning", priority: "medium" },
    { title: "Update staging server", due: "Wednesday", priority: "high" },
  ],
  1: [
    { title: "Review Sarah's pull request", due: "End of day", priority: "high" },
    { title: "Update Figma with new brand colors", due: null, priority: "high" },
    { title: "Fill in time-off form", due: "Tomorrow noon", priority: "medium" },
    { title: "Sign off on production deploy", due: "Thursday 8pm", priority: "high" },
  ],
  2: [
    { title: "Write API documentation", due: "Next Tuesday", priority: "medium" },
    { title: "Update homepage copy for launch", due: null, priority: "high" },
    { title: "Fix authentication bug", due: null, priority: "high" },
    { title: "Complete Q1 peer reviews", due: "End of week", priority: "medium" },
    { title: "Deliver mobile checkout mockups", due: "Thursday", priority: "medium" },
  ],
};

export default function Dashboard() {
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [extractions, setExtractions] = useState<Extraction[]>([]);
  const [activeId, setActiveId] = useState<string | null>(null);
  const [search, setSearch] = useState("");
  const [searching, setSearching] = useState(false);
  const [searchResults, setSearchResults] = useState<Task[] | null>(null);
  const [error, setError] = useState("");
  const [apiUrl, setApiUrl] = useState(
    typeof window !== "undefined" ? localStorage.getItem("at_api") || "" : ""
  );
  const [showConfig, setShowConfig] = useState(false);
  const [configSaved, setConfigSaved] = useState(false);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  const API = apiUrl.replace(/\/$/, "");
  const isDemoMode = !apiUrl;

  /* ─── Save config ─── */
  function saveConfig(url: string) {
    setApiUrl(url);
    if (typeof window !== "undefined") localStorage.setItem("at_api", url);
    setConfigSaved(true);
    setTimeout(() => setConfigSaved(false), 2000);
  }

  /* ─── Load example ─── */
  function loadExample(i: number) {
    setInput(EXAMPLES[i].text);
    textareaRef.current?.focus();
  }

  /* ─── Extract tasks ─── */
  async function handleExtract() {
    const text = input.trim();
    if (!text) return;
    setLoading(true);
    setError("");
    setSearchResults(null);

    try {
      let tasks: Task[];

      if (isDemoMode) {
        await sleep(1200);
        const idx = EXAMPLES.findIndex((e) => text.includes(e.text.slice(0, 20)));
        tasks =
          idx >= 0
            ? MOCK_RESULTS[idx]
            : parseMockFromText(text);
      } else {
        const res = await fetch(`${API}/api/ingest`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ text }),
        });
        if (!res.ok) throw new Error(`API ${res.status}`);
        const data = await res.json();
        tasks = data.tasks;
      }

      const ext: Extraction = {
        id: Date.now().toString(),
        preview: text.slice(0, 60) + (text.length > 60 ? "…" : ""),
        tasks: tasks.map((t) => ({ ...t, done: false })),
        timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
      };

      setExtractions((prev) => [ext, ...prev]);
      setActiveId(ext.id);
      setInput("");
    } catch (e: unknown) {
      setError(e instanceof Error ? e.message : "Something went wrong. Check your API URL.");
    } finally {
      setLoading(false);
    }
  }

  /* ─── Semantic search ─── */
  async function handleSearch(q: string) {
    if (!q.trim()) { setSearchResults(null); return; }
    setSearching(true);
    try {
      if (isDemoMode) {
        await sleep(600);
        const all = extractions.flatMap((e) => e.tasks);
        const lower = q.toLowerCase();
        setSearchResults(all.filter((t) =>
          t.title.toLowerCase().includes(lower) ||
          (lower.includes("urgent") || lower.includes("high")) && t.priority === "high" ||
          (lower.includes("week") || lower.includes("soon")) && t.due !== null
        ));
      } else {
        const res = await fetch(`${API}/api/search`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ query: q }),
        });
        if (!res.ok) throw new Error(`Search API ${res.status}`);
        const data = await res.json();
        setSearchResults(data.map((m: { metadata: { text: string } }) => ({ title: m.metadata.text, due: null, priority: "medium" as const })));
      }
    } catch {
      setSearchResults([]);
    } finally {
      setSearching(false);
    }
  }

  /* ─── Toggle done ─── */
  function toggleDone(extId: string, taskIdx: number) {
    setExtractions((prev) =>
      prev.map((e) =>
        e.id === extId
          ? { ...e, tasks: e.tasks.map((t, i) => i === taskIdx ? { ...t, done: !t.done } : t) }
          : e
      )
    );
  }

  /* ─── Active extraction ─── */
  const activeExt = extractions.find((e) => e.id === activeId);
  const displayTasks = searchResults !== null
    ? searchResults
    : activeExt?.tasks ?? [];

  const highCount = displayTasks.filter((t) => t.priority === "high" && !t.done).length;
  const doneCount = displayTasks.filter((t) => t.done).length;

  return (
    <div style={{ display: "flex", minHeight: "100vh", background: "var(--bg)", fontFamily: "'DM Sans', sans-serif" }}>

      {/* ══ SIDEBAR ══ */}
      <aside style={{
        width: "256px",
        flexShrink: 0,
        background: "var(--surface)",
        borderRight: "1px solid var(--border)",
        display: "flex",
        flexDirection: "column",
        padding: "0",
        position: "sticky",
        top: 0,
        height: "100vh",
        overflowY: "auto",
      }}>
        {/* Logo */}
        <div style={{ padding: "24px 20px 20px", borderBottom: "1px solid var(--border)" }}>
          <Link href="/" style={{ textDecoration: "none" }}>
            <span style={{ fontFamily: "'Instrument Serif', serif", fontSize: "1.25rem", color: "var(--ink)", letterSpacing: "-0.02em" }}>
              AutoTasker
            </span>
          </Link>
          <div style={{ marginTop: "6px", fontSize: "0.7rem", color: "var(--ink3)", fontWeight: 500 }}>
            {isDemoMode ? "🟡 Demo Mode" : "🟢 Live API"}
          </div>
        </div>

        {/* Nav */}
        <nav style={{ padding: "20px 12px" }}>
          <SideLabel>Workspace</SideLabel>
          <SideLink active label="📥  Inbox" count={extractions.length} />
          <SideLink label="📋  All Tasks" />
          <SideLink label="🔍  Search" />

          <div style={{ marginTop: "24px" }}>
            <SideLabel>Filters</SideLabel>
            <SideLink label="🔴  High Priority" count={extractions.flatMap(e => e.tasks).filter(t => t.priority === "high").length} />
            <SideLink label="📅  Has Due Date" />
            <SideLink label="✅  Completed" count={extractions.flatMap(e => e.tasks).filter(t => t.done).length} />
          </div>
        </nav>

        {/* Extractions history */}
        {extractions.length > 0 && (
          <div style={{ padding: "0 12px", flex: 1 }}>
            <SideLabel>Recent Extractions</SideLabel>
            {extractions.map((e) => (
              <button
                key={e.id}
                onClick={() => { setActiveId(e.id); setSearchResults(null); setSearch(""); }}
                style={{
                  width: "100%",
                  textAlign: "left",
                  background: e.id === activeId ? "var(--bg2)" : "transparent",
                  border: e.id === activeId ? "1px solid var(--border)" : "1px solid transparent",
                  borderRadius: "8px",
                  padding: "8px 10px",
                  cursor: "pointer",
                  marginBottom: "4px",
                  transition: "background 0.15s",
                }}
              >
                <div style={{ fontSize: "0.75rem", fontWeight: 500, color: "var(--ink)", marginBottom: 2, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>
                  {e.preview}
                </div>
                <div style={{ fontSize: "0.65rem", color: "var(--ink3)" }}>
                  {e.tasks.length} tasks · {e.timestamp}
                </div>
              </button>
            ))}
          </div>
        )}

        {/* Config */}
        <div style={{ padding: "16px 12px", borderTop: "1px solid var(--border)", marginTop: "auto" }}>
          <button
            onClick={() => setShowConfig(!showConfig)}
            style={{ width: "100%", background: "transparent", border: "1px solid var(--border)", borderRadius: "8px", padding: "8px 12px", fontSize: "0.78rem", color: "var(--ink2)", cursor: "pointer", display: "flex", alignItems: "center", gap: "6px" }}
          >
            ⚙️  API Settings
          </button>

          {showConfig && (
            <div style={{ marginTop: "10px" }}>
              <input
                type="text"
                placeholder="https://your-api.railway.app"
                defaultValue={apiUrl}
                onBlur={(e) => saveConfig(e.target.value)}
                style={{
                  width: "100%",
                  background: "var(--bg)",
                  border: "1px solid var(--border)",
                  borderRadius: "6px",
                  padding: "8px 10px",
                  fontSize: "0.72rem",
                  color: "var(--ink)",
                  fontFamily: "'DM Sans', sans-serif",
                }}
              />
              {configSaved && <div style={{ fontSize: "0.68rem", color: "var(--green)", marginTop: "4px", fontWeight: 500 }}>✓ Saved</div>}
            </div>
          )}
        </div>
      </aside>

      {/* ══ MAIN ══ */}
      <main style={{ flex: 1, display: "flex", flexDirection: "column", minHeight: "100vh" }}>

        {/* Top bar */}
        <header style={{
          padding: "20px 32px",
          borderBottom: "1px solid var(--border)",
          background: "var(--surface)",
          display: "flex",
          alignItems: "center",
          gap: "16px",
          position: "sticky",
          top: 0,
          zIndex: 10,
        }}>
          <div style={{ flex: 1, position: "relative" }}>
            <span style={{ position: "absolute", left: 14, top: "50%", transform: "translateY(-50%)", fontSize: "0.9rem", pointerEvents: "none" }}>🔍</span>
            <input
              type="text"
              placeholder="Semantic search — 'What's urgent?' or 'Tasks due this week'"
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                if (!e.target.value) setSearchResults(null);
              }}
              onKeyDown={(e) => e.key === "Enter" && handleSearch(search)}
              style={{
                width: "100%",
                background: "var(--bg)",
                border: "1.5px solid var(--border)",
                borderRadius: "10px",
                padding: "10px 14px 10px 38px",
                fontSize: "0.875rem",
                color: "var(--ink)",
                fontFamily: "'DM Sans', sans-serif",
                transition: "border-color 0.2s",
              }}
              onFocus={(e) => (e.target.style.borderColor = "var(--accent)")}
              onBlur={(e) => (e.target.style.borderColor = "var(--border)")}
            />
          </div>
          <button
            onClick={() => handleSearch(search)}
            disabled={!search.trim() || searching}
            style={{ ...btnSmall, background: searching ? "var(--ink3)" : "var(--ink)" }}
          >
            {searching ? "…" : "Search"}
          </button>
          {searchResults !== null && (
            <button
              onClick={() => { setSearchResults(null); setSearch(""); }}
              style={{ ...btnSmall, background: "var(--bg2)", color: "var(--ink2)" }}
            >
              Clear
            </button>
          )}
        </header>

        <div style={{ flex: 1, padding: "32px", display: "grid", gridTemplateColumns: "1fr 380px", gap: "24px", alignItems: "start" }}>

          {/* ─ LEFT: Task display ─ */}
          <div>
            {/* Stats bar */}
            {displayTasks.length > 0 && (
              <div style={{ display: "flex", gap: "12px", marginBottom: "20px" }}>
                {[
                  { label: "Total", val: displayTasks.length, color: "var(--ink)" },
                  { label: "High Priority", val: highCount, color: "var(--red)" },
                  { label: "Completed", val: doneCount, color: "var(--green)" },
                ].map((s, i) => (
                  <div key={i} style={{ background: "var(--surface)", border: "1px solid var(--border)", borderRadius: "10px", padding: "12px 18px" }}>
                    <div style={{ fontSize: "1.2rem", fontWeight: 600, color: s.color, fontFamily: "'Instrument Serif', serif" }}>{s.val}</div>
                    <div style={{ fontSize: "0.7rem", color: "var(--ink3)", marginTop: 2, fontWeight: 500 }}>{s.label}</div>
                  </div>
                ))}
              </div>
            )}

            {/* Section title */}
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: "14px" }}>
              <div style={sectionLabelStyle}>
                {searchResults !== null
                  ? `Search results for "${search}"`
                  : activeExt
                  ? `Tasks from extraction`
                  : "Your tasks"}
              </div>
              {displayTasks.length > 0 && (
                <span style={{ fontSize: "0.72rem", color: "var(--ink3)" }}>
                  {displayTasks.filter(t => !t.done).length} remaining
                </span>
              )}
            </div>

            {/* Empty state */}
            {displayTasks.length === 0 && (
              <div style={{
                border: "2px dashed var(--border)",
                borderRadius: "16px",
                padding: "80px 40px",
                textAlign: "center",
                color: "var(--ink3)",
              }}>
                <div style={{ fontSize: "2rem", marginBottom: "12px" }}>📋</div>
                <div style={{ fontSize: "0.9rem", fontWeight: 500, color: "var(--ink2)", marginBottom: "6px" }}>
                  {searchResults !== null ? "No matching tasks found" : "No tasks yet"}
                </div>
                <div style={{ fontSize: "0.8rem" }}>
                  {searchResults !== null
                    ? "Try a different search query"
                    : "Paste text in the panel and click Extract Tasks"}
                </div>
              </div>
            )}

            {/* Task cards */}
            <div style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
              {displayTasks.map((task, i) => (
                <TaskCard
                  key={i}
                  task={task}
                  index={i}
                  onToggle={() => activeExt && toggleDone(activeExt.id, i)}
                />
              ))}
            </div>
          </div>

          {/* ─ RIGHT: Input panel ─ */}
          <div style={{ position: "sticky", top: "80px" }}>
            <div style={{
              background: "var(--surface)",
              border: "1px solid var(--border)",
              borderRadius: "16px",
              overflow: "hidden",
              boxShadow: "0 4px 20px rgba(28,25,23,0.06)",
            }}>
              {/* Panel header */}
              <div style={{ background: "var(--bg2)", borderBottom: "1px solid var(--border)", padding: "14px 20px", display: "flex", alignItems: "center", gap: "8px" }}>
                <span style={{ width: 7, height: 7, borderRadius: "50%", background: "#81C784", display: "inline-block", animation: "pulse 2s infinite" }} />
                <span style={{ fontSize: "0.8rem", fontWeight: 500, color: "var(--ink2)" }}>
                  {isDemoMode ? "Demo Mode" : "Live — AI Extraction"}
                </span>
              </div>

              <div style={{ padding: "20px" }}>
                {/* Demo notice */}
                {isDemoMode && (
                  <div style={{ background: "var(--accent-bg)", border: "1px solid rgba(196,113,58,0.2)", borderRadius: "8px", padding: "10px 12px", fontSize: "0.75rem", color: "var(--accent)", marginBottom: "16px", lineHeight: 1.5 }}>
                    Demo mode — connect your API in settings for real AI extraction.
                  </div>
                )}

                {/* Textarea */}
                <div style={{ fontSize: "0.7rem", fontWeight: 600, letterSpacing: "0.07em", textTransform: "uppercase" as const, color: "var(--ink3)", marginBottom: "8px" }}>
                  Your Text
                </div>
                <textarea
                  ref={textareaRef}
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  placeholder="Paste your email, Slack thread, or meeting notes…"
                  rows={7}
                  style={{
                    width: "100%",
                    background: "var(--bg)",
                    border: "1.5px solid var(--border)",
                    borderRadius: "10px",
                    padding: "12px 14px",
                    fontSize: "0.875rem",
                    color: "var(--ink)",
                    fontFamily: "'DM Sans', sans-serif",
                    lineHeight: 1.65,
                    resize: "vertical",
                    outline: "none",
                    transition: "border-color 0.2s",
                  }}
                  onFocus={(e) => (e.target.style.borderColor = "var(--accent)")}
                  onBlur={(e) => (e.target.style.borderColor = "var(--border)")}
                />

                {/* Examples */}
                <div style={{ marginTop: "10px", display: "flex", gap: "6px", flexWrap: "wrap" as const }}>
                  <span style={{ fontSize: "0.68rem", color: "var(--ink3)", alignSelf: "center" }}>Try:</span>
                  {EXAMPLES.map((ex, i) => (
                    <button
                      key={i}
                      onClick={() => loadExample(i)}
                      style={{
                        background: "var(--bg2)",
                        border: "1px solid var(--border)",
                        borderRadius: "999px",
                        padding: "3px 10px",
                        fontSize: "0.7rem",
                        color: "var(--ink2)",
                        cursor: "pointer",
                      }}
                    >
                      {ex.label}
                    </button>
                  ))}
                </div>

                {/* Error */}
                {error && (
                  <div style={{ marginTop: "12px", background: "#FEF2F2", border: "1px solid #FECACA", borderRadius: "8px", padding: "10px 12px", fontSize: "0.78rem", color: "#B91C1C" }}>
                    {error}
                  </div>
                )}

                {/* Actions */}
                <div style={{ display: "flex", gap: "10px", marginTop: "14px" }}>
                  <button
                    onClick={handleExtract}
                    disabled={loading || !input.trim()}
                    style={{
                      flex: 1,
                      background: loading || !input.trim() ? "var(--ink3)" : "var(--ink)",
                      color: "white",
                      border: "none",
                      borderRadius: "8px",
                      padding: "11px 0",
                      fontSize: "0.875rem",
                      fontWeight: 600,
                      fontFamily: "'DM Sans', sans-serif",
                      cursor: loading || !input.trim() ? "not-allowed" : "pointer",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      gap: "8px",
                      transition: "background 0.2s",
                    }}
                  >
                    {loading
                      ? <><Spinner /> Extracting…</>
                      : "⚡ Extract Tasks"}
                  </button>
                  {input && (
                    <button
                      onClick={() => setInput("")}
                      style={{ background: "transparent", border: "1px solid var(--border)", borderRadius: "8px", padding: "11px 14px", fontSize: "0.8rem", color: "var(--ink2)", cursor: "pointer", fontFamily: "'DM Sans', sans-serif" }}
                    >
                      Clear
                    </button>
                  )}
                </div>
              </div>
            </div>

            {/* Tips */}
            <div style={{ marginTop: "16px", background: "var(--surface)", border: "1px solid var(--border)", borderRadius: "12px", padding: "16px 20px" }}>
              <div style={sectionLabelStyle}>Tips</div>
              {["Paste full emails for best results", "Mention dates like 'by Friday' or 'next week'", "Include urgency words to affect priority", "Use semantic search to find tasks naturally"].map((tip, i) => (
                <div key={i} style={{ fontSize: "0.78rem", color: "var(--ink2)", padding: "5px 0", borderBottom: i < 3 ? "1px solid var(--border)" : "none", display: "flex", gap: "8px" }}>
                  <span style={{ color: "var(--accent)", flexShrink: 0 }}>→</span> {tip}
                </div>
              ))}
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}

/* ─── TaskCard ─── */
function TaskCard({ task, index, onToggle }: { task: Task; index: number; onToggle: () => void }) {
  const priorityMap: Record<string, { bg: string; color: string; label: string }> = {
    high:   { bg: "var(--red-bg)",   color: "var(--red)",   label: "High" },
    medium: { bg: "var(--accent-bg)", color: "var(--accent)", label: "Medium" },
    low:    { bg: "var(--blue-bg)",  color: "var(--blue)",  label: "Low" },
  };
  const p = priorityMap[task.priority] ?? priorityMap.medium;

  return (
    <div
      style={{
        background: "var(--surface)",
        border: "1px solid var(--border)",
        borderRadius: "12px",
        padding: "14px 16px",
        display: "flex",
        alignItems: "flex-start",
        gap: "12px",
        opacity: task.done ? 0.55 : 1,
        transition: "opacity 0.2s, box-shadow 0.2s",
        animation: `slideInRight 0.4s ease ${index * 60}ms both`,
      }}
    >
      {/* Checkbox */}
      <button
        onClick={onToggle}
        style={{
          width: 20,
          height: 20,
          borderRadius: "50%",
          border: task.done ? "none" : "1.5px solid var(--border)",
          background: task.done ? "var(--green-bg)" : "transparent",
          cursor: "pointer",
          flexShrink: 0,
          marginTop: 2,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          fontSize: "0.6rem",
          color: "var(--green)",
          fontWeight: 700,
          transition: "all 0.15s",
        }}
      >
        {task.done ? "✓" : ""}
      </button>

      {/* Content */}
      <div style={{ flex: 1, minWidth: 0 }}>
        <div style={{
          fontSize: "0.9rem",
          fontWeight: 500,
          color: "var(--ink)",
          lineHeight: 1.4,
          textDecoration: task.done ? "line-through" : "none",
        }}>
          {task.title}
        </div>
        <div style={{ marginTop: "6px", display: "flex", alignItems: "center", gap: "10px", flexWrap: "wrap" as const }}>
          {task.due && (
            <span style={{ fontSize: "0.72rem", color: "var(--ink3)", display: "flex", alignItems: "center", gap: "4px" }}>
              📅 {task.due}
            </span>
          )}
          <span style={{
            fontSize: "0.68rem",
            fontWeight: 600,
            padding: "2px 10px",
            borderRadius: "999px",
            background: p.bg,
            color: p.color,
          }}>
            {p.label}
          </span>
        </div>
      </div>
    </div>
  );
}

/* ─── Sidebar helpers ─── */
function SideLabel({ children }: { children: React.ReactNode }) {
  return (
    <div style={{ fontSize: "0.65rem", fontWeight: 700, letterSpacing: "0.1em", textTransform: "uppercase" as const, color: "var(--ink3)", padding: "4px 8px 8px", marginTop: "4px" }}>
      {children}
    </div>
  );
}

function SideLink({ label, active, count }: { label: string; active?: boolean; count?: number }) {
  return (
    <div style={{
      display: "flex",
      alignItems: "center",
      justifyContent: "space-between",
      padding: "8px 10px",
      borderRadius: "8px",
      marginBottom: "2px",
      background: active ? "var(--bg2)" : "transparent",
      border: active ? "1px solid var(--border)" : "1px solid transparent",
      fontSize: "0.82rem",
      fontWeight: active ? 500 : 400,
      color: active ? "var(--ink)" : "var(--ink2)",
      cursor: "pointer",
    }}>
      <span>{label}</span>
      {count !== undefined && count > 0 && (
        <span style={{ fontSize: "0.65rem", background: "var(--ink)", color: "white", borderRadius: "999px", padding: "1px 7px", fontWeight: 600 }}>
          {count}
        </span>
      )}
    </div>
  );
}

/* ─── Spinner ─── */
function Spinner() {
  return (
    <span style={{
      display: "inline-block",
      width: 13,
      height: 13,
      border: "2px solid rgba(255,255,255,0.3)",
      borderTopColor: "white",
      borderRadius: "50%",
      animation: "spin 0.7s linear infinite",
    }} />
  );
}

/* ─── Utilities ─── */
function sleep(ms: number) {
  return new Promise((r) => setTimeout(r, ms));
}

function parseMockFromText(text: string): Task[] {
  const lines = text.split(/[\n.!?]/).filter((l) => l.trim().length > 12);
  const priorities: ("high" | "medium" | "low")[] = ["high", "medium", "low"];
  return lines.slice(0, 5).map((line, i) => ({
    title: line.replace(/^[-–•*\d.)]\s*/, "").trim().slice(0, 80),
    due: null,
    priority: priorities[i % 3],
  })).filter((t) => t.title.length > 5);
}

/* ─── Styles ─── */
const btnSmall: React.CSSProperties = {
  background: "var(--ink)",
  color: "white",
  border: "none",
  borderRadius: "8px",
  padding: "10px 16px",
  fontSize: "0.82rem",
  fontWeight: 500,
  cursor: "pointer",
  fontFamily: "'DM Sans', sans-serif",
  whiteSpace: "nowrap",
  flexShrink: 0,
};

const sectionLabelStyle: React.CSSProperties = {
  fontSize: "0.7rem",
  fontWeight: 700,
  letterSpacing: "0.08em",
  textTransform: "uppercase",
  color: "var(--ink3)",
  marginBottom: "10px",
};
