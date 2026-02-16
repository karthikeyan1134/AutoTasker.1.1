// app/page.tsx  — Server Component (no "use client" needed)
import Link from "next/link";
import FeatureCards from "./FeatureCards";

export default function LandingPage() {
  return (
    <div style={{ background: "var(--bg)", color: "var(--ink)" }}>

      {/* ── NAV ── */}
      <nav style={{
        position: "fixed", top: 0, left: 0, right: 0, zIndex: 50,
        padding: "18px 48px",
        display: "flex", alignItems: "center", justifyContent: "space-between",
        background: "rgba(245,242,237,0.88)",
        backdropFilter: "blur(14px)",
        borderBottom: "1px solid var(--border)",
      }}>
        <span style={{ fontFamily: "'Instrument Serif', serif", fontSize: "1.3rem", letterSpacing: "-0.02em" }}>
          AutoTasker
        </span>
        <div style={{ display: "flex", alignItems: "center", gap: "32px" }}>
          <a href="#how"      style={navLink}>How It Works</a>
          <a href="#features" style={navLink}>Features</a>
          <a href="#tech"     style={navLink}>Stack</a>
          <Link href="/dashboard" style={btnPrimary}>Open Dashboard →</Link>
        </div>
      </nav>

      {/* ── HERO ── */}
      <section style={{
        minHeight: "100vh",
        display: "flex", flexDirection: "column",
        alignItems: "center", justifyContent: "center",
        textAlign: "center",
        padding: "140px 32px 80px",
        position: "relative", overflow: "hidden",
      }}>
        {/* Ambient blobs */}
        <div style={{ position:"absolute", width:480, height:480, top:"5%", left:"-10%", borderRadius:"50%", background:"radial-gradient(circle,rgba(196,113,58,0.07) 0%,transparent 70%)", pointerEvents:"none" }} />
        <div style={{ position:"absolute", width:380, height:380, bottom:"10%", right:"-8%", borderRadius:"50%", background:"radial-gradient(circle,rgba(61,90,138,0.06) 0%,transparent 70%)", pointerEvents:"none" }} />

        {/* Eyebrow */}
        <div className="opacity-0 animate-fadeUp" style={{ marginBottom: 28 }}>
          <span style={eyebrow}>
            <span style={{ width:7, height:7, borderRadius:"50%", background:"var(--accent)", display:"inline-block" }} />
            &nbsp; Powered by Gemini · Pinecone · MongoDB
          </span>
        </div>

        <h1 className="opacity-0 animate-fadeUp delay-100" style={{
          fontFamily: "'Instrument Serif', serif",
          fontSize: "clamp(2.8rem, 6.5vw, 5.2rem)",
          lineHeight: 1.06, letterSpacing: "-0.035em",
          maxWidth: 780, color: "var(--ink)",
        }}>
          Turn messy text into{" "}
          <em style={{ fontStyle: "italic", color: "var(--accent)" }}>
            clear, actionable tasks
          </em>{" "}
          — automatically.
        </h1>

        <p className="opacity-0 animate-fadeUp delay-200" style={{
          marginTop: 24, fontSize: "1.05rem",
          color: "var(--ink2)", maxWidth: 520,
          lineHeight: 1.75, fontWeight: 300,
        }}>
          Paste any email, Slack thread, or meeting notes. AutoTasker reads the
          intent, detects priorities and due dates, and gives you a clean task
          list — in seconds.
        </p>

        <div className="opacity-0 animate-fadeUp delay-300"
          style={{ display: "flex", gap: 12, marginTop: 40 }}>
          <Link href="/dashboard" style={btnPrimary}>⚡ Try It Free</Link>
          <a href="#how" style={btnSecondary}>See How It Works</a>
        </div>

        {/* Browser mockup */}
        <div className="opacity-0 animate-fadeUp delay-500" style={{
          marginTop: 64, width: "100%", maxWidth: 700,
          background: "var(--surface)", border: "1px solid var(--border)",
          borderRadius: 16, overflow: "hidden",
          boxShadow: "0 12px 48px rgba(28,25,23,0.1), 0 2px 8px rgba(28,25,23,0.05)",
        }}>
          <div style={{ background:"var(--bg2)", borderBottom:"1px solid var(--border)", padding:"12px 18px", display:"flex", alignItems:"center", gap:8 }}>
            {["#E57373","#FFB74D","#81C784"].map((c,i) => (
              <div key={i} style={{ width:10, height:10, borderRadius:"50%", background:c }} />
            ))}
            <span style={{ flex:1, textAlign:"center", fontSize:"0.72rem", color:"var(--ink3)" }}>
              autotasker.app/dashboard
            </span>
          </div>
          <div style={{ padding:24, display:"grid", gridTemplateColumns:"1fr 1fr", gap:16 }}>
            <div style={{ background:"var(--bg)", border:"1px solid var(--border)", borderRadius:10, padding:16 }}>
              <div style={{ fontSize:"0.65rem", fontWeight:600, letterSpacing:"0.08em", textTransform:"uppercase", color:"var(--ink3)", marginBottom:12 }}>Your Text</div>
              {[100,85,95,70,60].map((w,i) => (
                <div key={i} style={{ height:8, background:"var(--border)", borderRadius:4, marginBottom:8, width:`${w}%` }} />
              ))}
              <div style={{ marginTop:14, background:"var(--ink)", color:"white", borderRadius:6, padding:"7px 14px", fontSize:"0.72rem", fontWeight:500, display:"inline-block" }}>
                Extract Tasks →
              </div>
            </div>
            <div style={{ display:"flex", flexDirection:"column", gap:8 }}>
              {[
                { label:"Submit Q3 report",      badge:"High",   bc:"var(--red-bg)",    tc:"var(--red)" },
                { label:"Schedule design sync",  badge:"Medium", bc:"var(--accent-bg)", tc:"var(--accent)" },
                { label:"Update staging server", badge:"Low",    bc:"var(--blue-bg)",   tc:"var(--blue)" },
              ].map((t,i) => (
                <div key={i} style={{ background:"var(--surface)", border:"1px solid var(--border)", borderRadius:8, padding:"10px 12px" }}>
                  <div style={{ fontSize:"0.75rem", fontWeight:500, color:"var(--ink)", marginBottom:5 }}>{t.label}</div>
                  <span style={{ fontSize:"0.62rem", fontWeight:600, padding:"2px 8px", borderRadius:999, background:t.bc, color:t.tc }}>{t.badge}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* ── HOW IT WORKS ── */}
      <section id="how" style={{ padding:"100px 32px", background:"var(--bg2)", borderTop:"1px solid var(--border)" }}>
        <div style={sectionWrap}>
          <SectionHeader eyebrow="The Process" title="Three steps, zero friction" />
          <div style={{ display:"grid", gridTemplateColumns:"repeat(3,1fr)", gap:2, background:"var(--border)", border:"1px solid var(--border)", borderRadius:16, overflow:"hidden" }}>
            {steps.map((s,i) => (
              <div key={i} style={{ background:"var(--surface)", padding:"40px 32px" }}>
                <div style={{ fontFamily:"'Instrument Serif',serif", fontSize:"3rem", color:"var(--border)", lineHeight:1, marginBottom:20 }}>0{i+1}</div>
                <div style={{ width:44, height:44, background:"var(--accent-bg)", borderRadius:10, display:"flex", alignItems:"center", justifyContent:"center", fontSize:"1.1rem", marginBottom:18 }}>{s.icon}</div>
                <h3 style={{ fontSize:"1rem", fontWeight:600, color:"var(--ink)", marginBottom:10 }}>{s.title}</h3>
                <p style={{ fontSize:"0.875rem", color:"var(--ink2)", lineHeight:1.7 }}>{s.body}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── FEATURES — uses Client Component for hover ── */}
      <section id="features" style={{ padding:"100px 32px" }}>
        <div style={sectionWrap}>
          <SectionHeader eyebrow="Features" title="Built to actually work" />
          <FeatureCards features={features} />
        </div>
      </section>

      {/* ── TECH STACK ── */}
      <section id="tech" style={{ padding:"56px 32px", background:"var(--bg2)", borderTop:"1px solid var(--border)", borderBottom:"1px solid var(--border)", textAlign:"center" }}>
        <div style={{ fontSize:"0.72rem", fontWeight:600, letterSpacing:"0.1em", textTransform:"uppercase", color:"var(--ink3)", marginBottom:24 }}>The Stack</div>
        <div style={{ display:"flex", flexWrap:"wrap", justifyContent:"center", gap:10 }}>
          {techStack.map((t,i) => (
            <span key={i} style={{ background:"var(--surface)", border:"1px solid var(--border)", borderRadius:999, padding:"7px 18px", fontSize:"0.8rem", color:"var(--ink2)" }}>{t}</span>
          ))}
        </div>
      </section>

      {/* ── CTA ── */}
      <section style={{ padding:"120px 32px", textAlign:"center" }}>
        <h2 style={{ fontFamily:"'Instrument Serif',serif", fontSize:"clamp(2rem,5vw,3.5rem)", letterSpacing:"-0.03em", color:"var(--ink)", maxWidth:600, margin:"0 auto" }}>
          Ready to stop losing tasks in long messages?
        </h2>
        <p style={{ marginTop:20, color:"var(--ink2)", fontSize:"1rem", fontWeight:300 }}>
          Free, open-source, and deployable in under 10 minutes.
        </p>
        <div style={{ marginTop:40 }}>
          <Link href="/dashboard" style={{ ...btnPrimary, padding:"16px 36px", fontSize:"1rem" }}>
            Open AutoTasker →
          </Link>
        </div>
      </section>

      {/* ── FOOTER ── */}
      <footer style={{ background:"var(--ink)", padding:48 }}>
        <div style={{ maxWidth:1000, margin:"0 auto", display:"flex", alignItems:"center", justifyContent:"space-between" }}>
          <span style={{ fontFamily:"'Instrument Serif',serif", fontSize:"1.2rem", color:"rgba(255,255,255,0.85)" }}>AutoTasker</span>
          <div style={{ display:"flex", gap:28 }}>
            {["How It Works","Features","GitHub","Privacy"].map((l,i) => (
              <a key={i} href="#" style={{ fontSize:"0.8rem", color:"rgba(255,255,255,0.45)", textDecoration:"none" }}>{l}</a>
            ))}
          </div>
        </div>
        <div style={{ borderTop:"1px solid rgba(255,255,255,0.08)", marginTop:32, paddingTop:24, textAlign:"center", fontSize:"0.72rem", color:"rgba(255,255,255,0.35)" }}>
          Built with Gemini · Pinecone · MongoDB · Node.js — 100% free tier stack.
        </div>
      </footer>
    </div>
  );
}

/* ─── Server-safe sub-components ─── */
function SectionHeader({ eyebrow, title }: { eyebrow: string; title: string }) {
  return (
    <div style={{ textAlign:"center", marginBottom:56 }}>
      <div style={{ fontSize:"0.72rem", fontWeight:600, letterSpacing:"0.1em", textTransform:"uppercase", color:"var(--ink3)", marginBottom:14 }}>{eyebrow}</div>
      <h2 style={{ fontFamily:"'Instrument Serif',serif", fontSize:"clamp(2rem,4vw,2.8rem)", letterSpacing:"-0.03em", color:"var(--ink)", lineHeight:1.1 }}>{title}</h2>
    </div>
  );
}

/* ─── Styles ─── */
const navLink: React.CSSProperties = { fontSize:"0.875rem", color:"var(--ink2)", textDecoration:"none", fontWeight:400 };

const btnPrimary: React.CSSProperties = {
  background:"var(--ink)", color:"white",
  padding:"12px 24px", borderRadius:8,
  fontSize:"0.875rem", fontWeight:500,
  textDecoration:"none", display:"inline-flex",
  alignItems:"center", gap:6,
  fontFamily:"'DM Sans',sans-serif",
};

const btnSecondary: React.CSSProperties = {
  background:"transparent", color:"var(--ink)",
  padding:"12px 24px", borderRadius:8,
  fontSize:"0.875rem", fontWeight:400,
  textDecoration:"none", border:"1.5px solid var(--border)",
  display:"inline-flex", alignItems:"center", gap:6,
  fontFamily:"'DM Sans',sans-serif",
};

const eyebrow: React.CSSProperties = {
  display:"inline-flex", alignItems:"center", gap:8,
  background:"var(--accent-bg)", color:"var(--accent)",
  border:"1px solid rgba(196,113,58,0.25)",
  borderRadius:999, padding:"5px 16px",
  fontSize:"0.75rem", fontWeight:500,
  letterSpacing:"0.04em", textTransform:"uppercase",
};

const sectionWrap: React.CSSProperties = { maxWidth:1020, margin:"0 auto" };

/* ─── Data ─── */
const steps = [
  { icon:"📋", title:"Paste Your Text",   body:"Emails, Slack threads, meeting notes, WhatsApp chats — any unstructured text with hidden action items." },
  { icon:"🤖", title:"AI Extracts Tasks", body:"Gemini reads intent, deadlines, and priority behind every sentence. No keywords required — it understands context." },
  { icon:"🔍", title:"Search & Organize", body:"Tasks are stored and semantically searchable via Pinecone. Ask 'What's urgent?' in plain English." },
];

const features = [
  { icon:"🧠", title:"Gemini 1.5 Flash Extraction",  body:"State-of-the-art reasoning understands context, deadlines buried in natural language, and implied urgency — not just keywords." },
  { icon:"🔍", title:"Semantic Vector Search",        body:"Find tasks with plain English via Pinecone. 'What do I need to do this week?' returns relevant results, not just keyword matches." },
  { icon:"⚡", title:"Auto Priority Labels",          body:"Every task automatically receives a high, medium, or low priority based on context. No manual tagging needed." },
  { icon:"📅", title:"Due Date Detection",            body:"'By Friday', 'end of month', 'ASAP' — AutoTasker converts natural language deadlines into structured due date fields." },
  { icon:"🗄️", title:"Persistent MongoDB Storage",   body:"Every extraction is saved. Your full task history is always there when you come back, searchable semantically." },
  { icon:"🔒", title:"100% Free Stack",               body:"Gemini free tier, local embeddings, Pinecone free, MongoDB Atlas free. Zero surprise bills — resume-worthy architecture." },
];

const techStack = ["Gemini 1.5 Flash","all-MiniLM-L6-v2","Pinecone Free Tier","MongoDB Atlas","Node.js + Express","FastAPI","Next.js 14","Railway","Vercel","Tailwind CSS"];
