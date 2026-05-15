import { useState, useEffect, useRef, useCallback } from "react";
import { LineChart, Line, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, RadarChart, Radar, PolarGrid, PolarAngleAxis, PolarRadiusAxis } from "recharts";
import AuthPage from "./pages/AuthPage.jsx";
import { CircuitParticles, KolamPattern, Avatar, Card, Tag, StatCard, CrowdDot, MusicBars, ThemeToggle, Notification } from "./components/components.jsx";
import Icons from "./components/Icons.jsx";
import { Show, SignInButton, SignOutButton, SignUpButton } from "@clerk/react";
import LiveMap from "./components/LiveMap.jsx";
import ChatBot from "./components/ChatBot.jsx";
import useLocationTracker from "./hooks/useLocationTracker.js";

// ─── THEME ───────────────────────────────────────────────────────────────────
const LIGHT = {
  bg: "#F0F4FF", surf: "#E8EEFF", card: "#FFFFFF", cardHov: "#EEF2FF",
  rose: "#FF6B00", violet: "#7C3AED", code: "#FFD580", peach: "#FF9A3C",
  sky: "#38BDF8", mint: "#2DD4BF", amber: "#F59E0B", lemon: "#FFD580",
  text: "#0D1526", muted: "#5B6880", border: "#DDE3FF", white: "#FFFFFF",
  grad1: "linear-gradient(135deg, #FF6B00, #2563EB)",
  grad2: "linear-gradient(135deg, #38BDF8, #2DD4BF)",
  grad3: "linear-gradient(135deg, #FFD580, #FF9A3C)",
  gradBg: "linear-gradient(160deg, #F0F4FF 0%, #E8EEFF 50%, #EFF6FF 100%)",
  isDark: false,
};
const DARK = {
  bg: "#0A0E1A", surf: "#111827", card: "#161D2F", cardHov: "#1E2A42",
  rose: "#FF8C42", violet: "#A78BFA", code: "#FFD580", peach: "#FFAC6B",
  sky: "#67E8F9", mint: "#34D399", amber: "#FBBF24", lemon: "#FFE082",
  text: "#E8EEFF", muted: "#8B9EB7", border: "#1E2A42", white: "#FFFFFF",
  grad1: "linear-gradient(135deg, #FF8C42, #6366F1)",
  grad2: "linear-gradient(135deg, #67E8F9, #34D399)",
  grad3: "linear-gradient(135deg, #FFD580, #FFAC6B)",
  gradBg: "linear-gradient(160deg, #0A0E1A 0%, #0F1629 50%, #0D1220 100%)",
  isDark: true,
};

// ─── EVENT CATEGORIES ───────────────────────────────────────────────────────
const EVENT_CATEGORIES = {
  tech: {
    label: "Tech", color: "#7C3AED",
    sub: ["Hackathon", "Robotics", "Programming", "AI / ML", "Web Dev", "Cybersecurity", "Data Science", "IoT", "Cloud / DevOps", "Open Source"]
  },
  cultural: {
    label: "Cultural", color: "#FF6B00",
    sub: ["Dance", "Music", "Drama / Theatre", "Fine Arts", "Photography", "Film Making", "Fashion Show", "Literary", "Food Festival", "Cultural Exchange"]
  },
  sports: { label: "Sports", color: "#2DD4BF", sub: ["Cricket", "Football", "Basketball", "Chess", "Esports", "Athletics", "Badminton"] },
  academic: { label: "Academic", color: "#F59E0B", sub: ["Seminar", "Workshop", "Conference", "Guest Lecture", "Competition"] },
  maker: { label: "Maker / AI", color: "#38BDF8", sub: ["Maker Expo", "3D Printing", "Electronics", "AI Demo", "Science Fair"] },
};

// ─── SVG ICONS ───────────────────────────────────────────────────────────────


// ─── GLOBAL CSS ───────────────────────────────────────────────────────────────
const buildCss = (S) => `
  @import url('https://fonts.googleapis.com/css2?family=Nunito:wght@400;600;700;800;900&family=Space+Grotesk:wght@400;500;600;700&family=JetBrains+Mono:wght@400;500&display=swap');
  * { box-sizing: border-box; margin: 0; padding: 0; }
  body, #root { background: ${S.bg}; color: ${S.text}; font-family: 'Space Grotesk', sans-serif; min-height: 100vh; transition: background 0.3s, color 0.3s; }
  ::-webkit-scrollbar { width: 6px; } ::-webkit-scrollbar-track { background: ${S.surf}; }
  ::-webkit-scrollbar-thumb { background: ${S.violet}88; border-radius: 3px; }
  .nunito { font-family: 'Nunito', sans-serif; }
  .mono { font-family: 'JetBrains Mono', monospace; }
  .glow-rose { box-shadow: 0 0 24px ${S.rose}44; }
  .glow-violet { box-shadow: 0 0 24px ${S.violet}44; }
  .card-shadow { box-shadow: 0 4px 20px ${S.rose}0D, 0 1px 4px #0000000A; }
  .card-shadow-lg { box-shadow: 0 8px 40px ${S.violet}22, 0 2px 8px #0000001A; }
  .hover-lift { transition: transform 0.25s cubic-bezier(.34,1.56,.64,1), box-shadow 0.2s; cursor: pointer; }
  .hover-lift:hover { transform: translateY(-3px) scale(1.01); box-shadow: 0 12px 32px ${S.rose}22; }
  .bounce { animation: bounceIn 0.5s cubic-bezier(.34,1.56,.64,1); }
  @keyframes bounceIn { 0% { opacity:0; transform:scale(0.8) translateY(20px); } 100% { opacity:1; transform:scale(1) translateY(0); } }
  .pulse { animation: softPulse 2s ease-in-out infinite; }
  @keyframes softPulse { 0%,100% { opacity:1; transform:scale(1); } 50% { opacity:0.7; transform:scale(0.95); } }
  .float { animation: floatAnim 3s ease-in-out infinite; }
  @keyframes floatAnim { 0%,100% { transform:translateY(0); } 50% { transform:translateY(-8px); } }
  .slide-in { animation: slideUp 0.4s cubic-bezier(.34,1.2,.64,1); }
  @keyframes slideUp { from { opacity:0; transform:translateY(24px); } to { opacity:1; transform:translateY(0); } }
  .fade-in { animation: fadeIn 0.3s ease-out; }
  @keyframes fadeIn { from { opacity:0; } to { opacity:1; } }
  .spin { animation: spin 12s linear infinite; }
  @keyframes spin { from { transform:rotate(0deg); } to { transform:rotate(360deg); } }
  .spin-reverse { animation: spinReverse 10s linear infinite; }
  @keyframes spinReverse { from { transform:rotate(360deg); } to { transform:rotate(0deg); } }
  .tech-drift { animation: techDrift linear infinite; }
  @keyframes techDrift { 0% { transform:translateY(-40px) rotate(0deg); opacity:0; } 10% { opacity:0.4; } 90% { opacity:0.15; } 100% { transform:translateY(110vh) rotate(180deg); opacity:0; } }
  .wiggle { animation: wiggle 0.5s ease-in-out; }
  @keyframes wiggle { 0%,100% { transform:rotate(0deg); } 25% { transform:rotate(-10deg); } 75% { transform:rotate(10deg); } }
  .music-bar { display: inline-block; width: 3px; border-radius: 3px; animation: musicBounce ease-in-out infinite; background: linear-gradient(180deg, ${S.rose}, ${S.violet}); }
  @keyframes musicBounce { 0%,100% { transform: scaleY(0.3); } 50% { transform: scaleY(1); } }
  .kolam-spin { animation: kolamSpin 20s linear infinite; }
  @keyframes kolamSpin { from { transform:rotate(0deg); } to { transform:rotate(360deg); } }
  .kolam-spin-r { animation: kolamSpinR 15s linear infinite; }
  @keyframes kolamSpinR { from { transform:rotate(360deg); } to { transform:rotate(0deg); } }
  .chat-bubble { animation: popIn 0.3s cubic-bezier(.34,1.56,.64,1); }
  @keyframes popIn { from { opacity:0; transform:scale(0.8); } to { opacity:1; transform:scale(1); } }
  .emoji-float { animation: emojiBounce 2s ease-in-out infinite; }
  @keyframes emojiBounce { 0%,100% { transform:translateY(0) rotate(-5deg); } 50% { transform:translateY(-10px) rotate(5deg); } }
  .quiz-opt { transition: all 0.2s; cursor: pointer; }
  .quiz-opt:hover { transform: translateX(6px); border-color: ${S.rose} !important; background: ${S.rose}11 !important; }
  .quiz-opt.correct { background: ${S.mint}22 !important; border-color: ${S.mint} !important; }
  .quiz-opt.wrong { background: ${S.rose}22 !important; border-color: ${S.rose} !important; }
  .leaderboard-row { transition: all 0.2s; }
  .leaderboard-row:hover { background: ${S.rose}08; transform: translateX(4px); }
  input, textarea, select {
    background: ${S.surf} !important;
    border: 2px solid ${S.border};
    color: ${S.text} !important;
    border-radius: 12px;
    padding: 11px 15px;
    font-family: 'Space Grotesk', sans-serif;
    font-size: 14px;
    outline: none;
    width: 100%;
    transition: border-color 0.2s, box-shadow 0.2s, background 0.3s;
  }
  input::placeholder, textarea::placeholder { color: ${S.muted}; }
  input:focus, textarea:focus, select:focus { border-color: ${S.rose}; box-shadow: 0 0 0 3px ${S.rose}22; }
  select option { background: ${S.card}; color: ${S.text}; }
  .btn { border: none; border-radius: 12px; font-family: 'Space Grotesk', sans-serif; font-weight: 700; cursor: pointer; transition: all 0.2s; font-size: 14px; }
  .btn-rose { background: linear-gradient(135deg, ${S.rose}, ${S.peach}); color: #fff; padding: 11px 24px; box-shadow: 0 4px 14px ${S.rose}33; }
  .btn-rose:hover { transform: translateY(-2px); box-shadow: 0 8px 24px ${S.rose}44; }
  .btn-violet { background: linear-gradient(135deg, ${S.violet}, #A855F7); color: #fff; padding: 11px 24px; box-shadow: 0 4px 14px ${S.violet}33; }
  .btn-violet:hover { transform: translateY(-2px); box-shadow: 0 8px 24px ${S.violet}44; }
  .btn-outline { background: transparent; border: 2px solid ${S.border}; color: ${S.text} !important; padding: 10px 20px; }
  .btn-outline:hover { border-color: ${S.rose}; color: ${S.rose} !important; background: ${S.rose}0A; }
  .btn-sky { background: linear-gradient(135deg, ${S.sky}, #0EA5E9); color: #fff; padding: 11px 24px; box-shadow: 0 4px 14px ${S.sky}33; }
  .btn-sky:hover { transform: translateY(-2px); }
  .btn-mint { background: linear-gradient(135deg, ${S.mint}, #0D9488); color: #fff; padding: 11px 24px; }
  .btn-amber { background: linear-gradient(135deg, ${S.amber}, ${S.peach}); color: #fff; padding: 11px 24px; }
  .btn-danger { background: linear-gradient(135deg, #EF4444, #DC2626); color: #fff; padding: 11px 24px; }
  .tab { padding: 8px 18px; border-radius: 20px; font-size: 13px; font-weight: 600; cursor: pointer; transition: all 0.2s; white-space: nowrap; border: none; }
  .tab-active { background: linear-gradient(135deg, ${S.rose}, ${S.violet}); color: #fff; box-shadow: 0 4px 12px ${S.rose}33; }
  .tab-inactive { background: ${S.surf}; color: ${S.muted}; }
  .tab-inactive:hover { color: ${S.rose}; background: ${S.rose}11; }
  .badge { border-radius: 20px; padding: 3px 10px; font-size: 11px; font-weight: 700; }
  .nav-btn { border: none; background: transparent; cursor: pointer; border-radius: 10px; padding: 8px 12px; transition: all 0.2s; font-family: 'Space Grotesk', sans-serif; font-size: 13px; font-weight: 600; display: flex; align-items: center; gap: 8px; width: 100%; text-align: left; color: ${S.muted}; }
  .nav-btn:hover { background: ${S.rose}11; color: ${S.rose}; }
  .nav-btn.active { background: linear-gradient(135deg, ${S.rose}22, ${S.violet}22); color: ${S.rose}; border-left: 3px solid ${S.rose}; }
  .theme-toggle { border: 2px solid ${S.border}; background: ${S.surf}; border-radius: 20px; padding: 5px 10px; cursor: pointer; display: flex; align-items: center; gap: 6px; transition: all 0.3s; color: ${S.text}; }
  .theme-toggle:hover { border-color: ${S.violet}; background: ${S.violet}11; }
  .theme-toggle span { color: ${S.muted}; font-size: 12px; font-weight: 600; }
  .ribbon { position: absolute; top: -1px; right: 16px; background: linear-gradient(135deg, ${S.rose}, ${S.peach}); color: white; font-size: 10px; font-weight: 800; padding: 4px 10px; border-radius: 0 0 8px 8px; font-family: 'Nunito', sans-serif; letter-spacing: 0.5px; }
  .img-upload-area { border: 2px dashed ${S.border}; border-radius: 16px; padding: 28px; text-align: center; cursor: pointer; transition: all 0.2s; background: ${S.surf}; }
  .img-upload-area:hover { border-color: ${S.rose}; background: ${S.rose}08; }
  .event-img { width: 100%; height: 200px; object-fit: cover; border-radius: 14px; }
  .modal-overlay { position: fixed; inset: 0; background: #0D152699; backdrop-filter: blur(8px); display: flex; align-items: center; justify-content: center; z-index: 1000; padding: 24px; }
  .notification { position: fixed; top: 20px; right: 20px; z-index: 9999; background: ${S.card}; border: 2px solid ${S.mint}; border-radius: 16px; padding: 14px 20px; font-weight: 600; color: ${S.text}; box-shadow: 0 8px 32px ${S.mint}33; animation: bounceIn 0.4s; max-width: 300px; }
`;

// ─── UTILITY COMPONENTS ──────────────────────────────────────────────────────

// ─── LOCATION HOOK ───────────────────────────────────────────────────────────



// ─── EVENT CARD ──────────────────────────────────────────────────────────────
function EventCard({ event, onRegister, isNearby, S }) {
  const fill = Math.round((event.registered / event.capacity) * 100);
  const isCultural = event.type === "cultural";
  const accentColor = isCultural ? S.rose : S.violet;
  const IconComp = isCultural ? Icons.Globe : Icons.Chip;
  const catInfo = EVENT_CATEGORIES[event.category] || EVENT_CATEGORIES.tech;
  return (
    <Card S={S} className="slide-in" style={{ marginBottom: 16, borderColor: accentColor + "33" }}>
      {isNearby && <div className="ribbon">📡 NEAR YOU</div>}
      {isCultural && <div style={{ position: "absolute", top: 0, left: 0, right: 0, height: 3, background: `linear-gradient(90deg, ${S.rose}, ${S.peach}, ${S.amber}, ${S.rose})`, borderRadius: "18px 18px 0 0" }} />}
      {event.images && event.images[0] && <img src={event.images[0]} alt="" className="event-img" style={{ marginBottom: 14, marginTop: isCultural ? 8 : 0 }} />}
      <div style={{ display: "flex", gap: 16, alignItems: "flex-start" }}>
        <div style={{ width: 64, height: 64, borderRadius: 16, flexShrink: 0, background: isCultural ? S.grad3 : S.grad1, display: "flex", alignItems: "center", justifyContent: "center", boxShadow: `0 4px 16px ${accentColor}44` }}>
          <IconComp size={30} color="#fff" />
        </div>
        <div style={{ flex: 1 }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 6 }}>
            <div>
              <div className="nunito" style={{ fontSize: 16, fontWeight: 800, marginBottom: 2, color: S.text }}>{event.title}</div>
              <div style={{ fontSize: 12, color: S.muted, fontWeight: 500 }}>{event.host} · {event.date}</div>
            </div>
            <div className="nunito" style={{ fontSize: 18, fontWeight: 900, background: event.price === 0 ? S.grad2 : S.grad1, WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent" }}>{event.price === 0 ? "FREE" : `₹${event.price}`}</div>
          </div>
          <div style={{ display: "flex", gap: 6, flexWrap: "wrap", marginBottom: 8 }}>
            <Tag label={catInfo.label} color={catInfo.color} S={S} />
            {event.subCategory && <Tag label={event.subCategory} color={accentColor} S={S} />}
            {event.tags && event.tags.map(t => <Tag key={t} label={t} color={accentColor} S={S} />)}
            {isNearby && event.distance && <Tag label={`${event.distance}km`} color={S.sky} S={S} />}
          </div>
          <div style={{ fontSize: 13, color: S.muted, marginBottom: 10, lineHeight: 1.6 }}>{event.desc || event.description}</div>
          <div style={{ marginBottom: 12 }}>
            <div style={{ display: "flex", justifyContent: "space-between", fontSize: 11, color: S.muted, marginBottom: 5, fontWeight: 600 }}>
              <span><CrowdDot level={event.crowd} S={S} />{event.registered}/{event.capacity} joined</span>
              <span style={{ color: fill > 80 ? S.rose : S.mint, fontWeight: 700 }}>{fill}% full</span>
            </div>
            <div style={{ height: 6, background: S.border, borderRadius: 3, overflow: "hidden" }}>
              <div style={{ height: "100%", width: `${fill}%`, background: fill > 80 ? `linear-gradient(90deg, ${S.rose}, ${S.peach})` : `linear-gradient(90deg, ${S.mint}, ${S.sky})`, borderRadius: 3, transition: "width 0.7s" }} />
            </div>
          </div>
          <button className="btn btn-rose" style={{ fontSize: 12, padding: "8px 18px", display: "flex", alignItems: "center", gap: 6 }} onClick={() => onRegister(event)}>
            <Icons.Bolt size={14} color="#fff" /> Register Now
          </button>
        </div>
      </div>
    </Card>
  );
}

// ─── QUIZ ────────────────────────────────────────────────────────────────────
function QuizSection({ quizType, onAuraEarned, S }) {
  const TECH_QUIZ = [
    { q: "Which JS framework dominates job listings in India?", opts: ["Vue.js", "React", "Angular", "Svelte"], ans: 1 },
    { q: "What does CI/CD stand for?", opts: ["Code Integration/Delivery", "Continuous Integration/Continuous Deployment", "Cloud Infrastructure/Container Deployment", "Compiled Integration/Delivery"], ans: 1 },
    { q: "Which cloud platform has the largest global market share?", opts: ["GCP", "Azure", "AWS", "IBM Cloud"], ans: 2 },
    { q: "What is the primary language of machine learning?", opts: ["Java", "C++", "Python", "R"], ans: 2 },
    { q: "What does 'async/await' in JavaScript enable?", opts: ["Faster loops", "Asynchronous code written like synchronous", "Multi-threading", "Type safety"], ans: 1 },
  ];
  const CULTURAL_QUIZ = [
    { q: "Which Indian classical dance form originated in Tamil Nadu?", opts: ["Kathak", "Bharatanatyam", "Odissi", "Manipuri"], ans: 1 },
    { q: "What is the name of the annual Kolkata Book Fair?", opts: ["Pustakmelay", "Boi Mela", "Sahitya Utsav", "Lekhak Mela"], ans: 1 },
    { q: "Which Indian instrument is associated with Ravi Shankar?", opts: ["Tabla", "Sarod", "Sitar", "Santoor"], ans: 2 },
    { q: "Which JavaScript runtime was released after Node.js?", opts: ["Deno", "Bun", "Rome", "Yarn"], ans: 1 },
    { q: "Which festival is called the 'Festival of Colors'?", opts: ["Diwali", "Navratri", "Holi", "Pongal"], ans: 2 },
  ];
  const quiz = quizType === "tech" ? TECH_QUIZ : CULTURAL_QUIZ;
  const [qIndex, setQIndex] = useState(0);
  const [selected, setSelected] = useState(null);
  const [score, setScore] = useState(0);
  const [done, setDone] = useState(false);
  const reset = () => { setQIndex(0); setSelected(null); setScore(0); setDone(false); };
  const isTech = quizType === "tech";
  const accent = isTech ? S.violet : S.rose;
  const handleAnswer = (idx) => {
    if (selected !== null) return;
    setSelected(idx);
    const correct = idx === quiz[qIndex].ans;
    if (correct) setScore(s => s + (quizType === "tech" ? 250 : 200));
    setTimeout(() => {
      if (qIndex < quiz.length - 1) { setQIndex(q => q + 1); setSelected(null); }
      else { setDone(true); onAuraEarned && onAuraEarned(score + (correct ? (quizType === "tech" ? 250 : 200) : 0)); }
    }, 900);
  };
  if (done) return (
    <Card S={S} style={{ textAlign: "center", padding: 40, border: `2px solid ${accent}44` }}>
      <div style={{ display: "flex", justifyContent: "center", marginBottom: 16 }} className="float">{isTech ? <Icons.Chip size={64} color={S.violet} /> : <Icons.Globe size={64} color={S.rose} />}</div>
      <div className="nunito" style={{ fontSize: 32, fontWeight: 900, marginBottom: 8, background: isTech ? `linear-gradient(135deg, ${S.violet}, ${S.sky})` : S.grad1, WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent" }}>+{score} Aura!</div>
      <div style={{ color: S.muted, marginBottom: 28, fontSize: 15 }}>Amazing! You've boosted your {isTech ? "Tech" : "Cultural"} score!</div>
      <button className="btn" style={{ padding: "12px 32px", fontSize: 15, background: isTech ? `linear-gradient(135deg, ${S.violet}, ${S.sky})` : S.grad1, color: "#fff", borderRadius: 14 }} onClick={reset}>Play Again</button>
    </Card>
  );
  return (
    <Card S={S} style={{ border: `2px solid ${accent}33` }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 20 }}>
        <Tag label={`Q${qIndex + 1} of ${quiz.length}`} color={accent} S={S} />
        <div style={{ fontSize: 13, color: S.muted, fontWeight: 600, display: "flex", alignItems: "center", gap: 4 }}><Icons.Bolt size={14} color={accent} /> +{isTech ? 250 : 200} per correct</div>
      </div>
      <div style={{ height: 6, background: S.border, borderRadius: 3, marginBottom: 24, overflow: "hidden" }}>
        <div style={{ height: "100%", width: `${(qIndex / quiz.length) * 100}%`, background: isTech ? `linear-gradient(90deg, ${S.violet}, ${S.sky})` : S.grad1, transition: "width 0.5s", borderRadius: 3 }} />
      </div>
      <div className="nunito" style={{ fontSize: 20, fontWeight: 800, marginBottom: 24, lineHeight: 1.4, color: S.text }}>{quiz[qIndex].q}</div>
      <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
        {quiz[qIndex].opts.map((opt, i) => {
          let style = { background: S.surf, border: `2px solid ${S.border}`, borderRadius: 12, padding: "13px 18px", cursor: "pointer", fontSize: 14, fontWeight: 500, display: "flex", alignItems: "center", gap: 12, color: S.text };
          if (selected !== null) {
            if (i === quiz[qIndex].ans) style = { ...style, background: S.mint + "22", border: `2px solid ${S.mint}`, color: S.text };
            else if (i === selected) style = { ...style, background: S.rose + "22", border: `2px solid ${S.rose}` };
          }
          return (
            <div key={i} className={selected === null ? "quiz-opt" : ""} style={style} onClick={() => handleAnswer(i)}>
              <span style={{ width: 28, height: 28, borderRadius: "50%", background: accent + "22", color: accent, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 13, fontWeight: 800, flexShrink: 0, fontFamily: "'Nunito',sans-serif" }}>{String.fromCharCode(65 + i)}</span>
              {opt}
              {selected !== null && i === quiz[qIndex].ans && <span style={{ marginLeft: "auto" }}>✅</span>}
              {selected !== null && i === selected && i !== quiz[qIndex].ans && <span style={{ marginLeft: "auto" }}>❌</span>}
            </div>
          );
        })}
      </div>
    </Card>
  );
}

function Leaderboard({ type, S }) {
  const placeholder = [
    { rank: 1, name: "Loading...", dept: "—", aura: "—", change: "—", avatar: "?" },
    { rank: 2, name: "Connect DB", dept: "—", aura: "—", change: "—", avatar: "?" },
    { rank: 3, name: "for real data", dept: "—", aura: "—", change: "—", avatar: "?" },
  ];
  const accent = type === "tech" ? S.violet : S.rose;
  return (
    <Card S={S} style={{ marginTop: 16, border: `2px solid ${accent}22` }}>
      <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 18 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
          {type === "tech" ? <Icons.Chip size={18} color={accent} /> : <Icons.Globe size={18} color={accent} />}
          <div className="nunito" style={{ fontWeight: 800, fontSize: 17, color: S.text }}>{type === "tech" ? "Tech" : "Cultural"} Aura Leaderboard</div>
        </div>
        <Tag label="Live" color={accent} S={S} />
      </div>
      {placeholder.map((s, i) => (
        <div key={i} className="leaderboard-row" style={{ display: "flex", alignItems: "center", gap: 12, padding: "12px 8px", borderBottom: i < 2 ? `1px solid ${S.border}` : "none", borderRadius: 8 }}>
          <div style={{ width: 32, textAlign: "center", fontSize: 16, fontWeight: 800 }}>{i === 0 ? "🥇" : i === 1 ? "🥈" : "🥉"}</div>
          <Avatar initials={s.avatar} size={36} gradient={`linear-gradient(135deg, ${S.amber}, ${S.peach})`} S={S} />
          <div style={{ flex: 1 }}>
            <div style={{ fontSize: 14, fontWeight: 700, color: S.muted }}>{s.name}</div>
            <div style={{ fontSize: 11, color: S.muted }}>{s.dept}</div>
          </div>
          <div style={{ textAlign: "right" }}>
            <div className="mono" style={{ fontSize: 14, fontWeight: 700, color: accent }}>{s.aura}</div>
          </div>
        </div>
      ))}
    </Card>
  );
}

// ─── LANDING PAGE ────────────────────────────────────────────────────────────
function LandingPage({ onEnter, dark, onToggleDark, S }) {
  return (
    <div style={{ minHeight: "100vh", background: S.gradBg, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", padding: 24, textAlign: "center", position: "relative", overflow: "hidden" }}>
      <KolamPattern S={S} opacity={S.isDark ? 0.06 : 0.04} />
      <CircuitParticles S={S} />
      <div style={{ position: "absolute", top: 20, right: 24, zIndex: 10 }}><ThemeToggle dark={dark} onToggle={onToggleDark} S={S} /></div>
      <div style={{ position: "absolute", top: "-10%", left: "-10%", width: 400, height: 400, borderRadius: "50%", background: `radial-gradient(circle, ${S.code}33, transparent 70%)`, pointerEvents: "none" }} />
      <div style={{ position: "absolute", bottom: "-10%", right: "-10%", width: 350, height: 350, borderRadius: "50%", background: `radial-gradient(circle, ${S.violet}22, transparent 70%)`, pointerEvents: "none" }} />
      <div className="kolam-spin" style={{ position: "absolute", top: "6%", right: "10%", opacity: 0.12, pointerEvents: "none" }}><Icons.Mandala size={100} color={S.sky} opacity={1} /></div>
      <div className="kolam-spin-r" style={{ position: "absolute", bottom: "8%", left: "6%", opacity: 0.1, pointerEvents: "none" }}><Icons.Mandala size={80} color={S.rose} opacity={1} /></div>
      <div style={{ position: "relative", zIndex: 1, maxWidth: 620 }}>
        <div style={{ marginBottom: 20, display: "flex", flexDirection: "column", alignItems: "center" }}>
          <div className="float" style={{ position: "relative", width: 80, height: 80 }}>
            <div style={{ position: "absolute", inset: 0, borderRadius: "50%", background: `linear-gradient(135deg, ${S.rose}33, ${S.violet}33)`, border: `2px solid ${S.rose}44` }} className="spin" />
            <div style={{ position: "absolute", inset: 8, borderRadius: "50%", background: `linear-gradient(135deg, ${S.rose}, ${S.violet})`, display: "flex", alignItems: "center", justifyContent: "center", boxShadow: `0 0 24px ${S.rose}55` }}>
              <Icons.Chip size={36} color="#fff" />
            </div>
          </div>
        </div>
        <div className="nunito" style={{ fontSize: 72, fontWeight: 900, letterSpacing: -3, marginBottom: 8, lineHeight: 1, background: S.grad1, WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent" }}>AfterCollege</div>
        <div className="nunito" style={{ fontSize: 18, color: S.violet, marginBottom: 8, fontWeight: 700, letterSpacing: 2, textTransform: "uppercase" }}>hack · build · ship it</div>
        <div style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: 8, marginBottom: 12 }}>
          <div style={{ height: 1, width: 30, background: `linear-gradient(90deg, transparent, ${S.rose})` }} />
          <span style={{ fontSize: 12, color: S.muted, fontWeight: 600, letterSpacing: 1 }}>CAMPUS · CULTURE · CODE</span>
          <div style={{ height: 1, width: 30, background: `linear-gradient(90deg, ${S.rose}, transparent)` }} />
        </div>
        <div style={{ fontSize: 15, color: S.muted, marginBottom: 28, lineHeight: 1.7, maxWidth: 420, margin: "0 auto 28px" }}>Your AI-powered hackathon & campus event hub — team up, compete, build, and ship unforgettable projects</div>
        <div style={{ display: "flex", gap: 14, flexWrap: "wrap", justifyContent: "center", marginBottom: 52 }}>
          <SignInButton>
            <div className="btn btn-rose" style={{ padding: "15px 40px", fontSize: 17, borderRadius: 16, display: "flex", alignItems: "center", gap: 8 }}>
              <Icons.Fingerprint size={20} color="#fff" />
              Log In
            </div>
          </SignInButton>
          <SignUpButton>
            <div className="btn btn-violet" style={{ padding: "15px 40px", fontSize: 17, borderRadius: 16, display: "flex", alignItems: "center", gap: 8 }}>
              <Icons.Code size={20} color="#fff" />
              Sign Up
            </div>
          </SignUpButton>
        </div>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 16, maxWidth: 560, margin: "0 auto" }}>
          {[[Icons.Neural, "AI Assistants", "Nova & Jarvis powered by Claude", S.violet], [Icons.Pin, "Real Location Map", "Events near you, live!", S.rose], [Icons.Trophy, "Dual Aura Quiz", "Tech + Cultural leaderboards", S.amber]].map(([Icon, t, s, c]) => (
            <Card key={t} S={S} style={{ textAlign: "center", padding: "18px 12px" }}>
              <div style={{ display: "flex", justifyContent: "center", marginBottom: 8 }} className="float"><Icon size={28} color={c} /></div>
              <div className="nunito" style={{ fontSize: 14, fontWeight: 800, marginBottom: 4, color: S.text }}>{t}</div>
              <div style={{ fontSize: 11, color: S.muted }}>{s}</div>
            </Card>
          ))}
        </div>
      </div>
    </div>
  );
}

// ─── AUTH PAGE ───────────────────────────────────────────────────────────────

// ─── STUDENT DASHBOARD ───────────────────────────────────────────────────────
function StudentDashboard({ onLogout, dark, onToggleDark, S }) {
  const [tab, setTab] = useState("home");
  const [feedTab, setFeedTab] = useState("all");
  const [registering, setRegistering] = useState(null);
  const [regDone, setRegDone] = useState(false);
  const [quizType, setQuizType] = useState("tech");
  const [chatMsg, setChatMsg] = useState("");
  const [chatMsgs, setChatMsgs] = useState([
    { from: "Yuki", text: "Anyone excited for the hackathon?? 🔥", time: "10:23 AM" },
    { from: "Arjun", text: "Let's form a team! DM me", time: "10:25 AM" },
  ]);
  const [registeredEvents, setRegisteredEvents] = useState([]);
  const [notification, setNotification] = useState(null);
  const [refundModal, setRefundModal] = useState(null);
  const [refundMsg, setRefundMsg] = useState("");
  const [refundSent, setRefundSent] = useState(false);
  const { location, error: locError, loading: locLoading, city, nearbyEvents, requestLocation } = useLocationTracker();

  const user = ({
    name: Clerk.session.publicUserData.firstName + (Clerk.session.publicUserData?.lastName ? (" " + Clerk.session.publicUserData.lastName) : ""),
    email: Clerk.session.publicUserData.identifier,
  });
  const TABS = [
    { id: "home", label: <Icons.Grid size={16} color="currentColor" />, full: "Home" },
    { id: "map", label: <Icons.Pin size={16} color="currentColor" />, full: "Discover" },
    { id: "registered", label: <Icons.Ticket size={16} color="currentColor" />, full: "My Events" },
    { id: "profile", label: <Icons.User size={16} color="currentColor" />, full: "Profile" },
    { id: "quiz", label: <Icons.Bolt size={16} color="currentColor" />, full: "Aura Quiz" },
    { id: "certs", label: <Icons.Trophy size={16} color="currentColor" />, full: "Certs" },
    { id: "chat", label: <Icons.Chat size={16} color="currentColor" />, full: "Chat" },
  ];
  const initials = user.name.split(" ").map(n => n[0]).join("").slice(0, 2).toUpperCase();

  const handleRegister = (event) => {
    const newReg = { ...event, registeredAt: new Date().toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" }), txnId: `TXN${Date.now()}`, refundStatus: null };
    setRegisteredEvents(prev => [...prev, newReg]);
    setRegistering(null); setRegDone(false);
    setNotification(`Successfully registered for ${event.title}!`);
    setTimeout(() => setTab("registered"), 1500);
  };

  const sendRefundRequest = () => {
    if (!refundMsg.trim()) return;
    setRefundSent(true);
    setTimeout(() => { setRefundModal(null); setRefundMsg(""); setRefundSent(false); setNotification("Refund request sent to host!"); }, 1500);
  };

  return (
    <div style={{ display: "flex", minHeight: "100vh", background: S.gradBg }}>
      {notification && <Notification msg={notification} onClose={() => setNotification(null)} />}
      {/* Sidebar */}
      <div style={{ width: 236, background: S.card, borderRight: `1.5px solid ${S.border}`, padding: "20px 14px", display: "flex", flexDirection: "column", position: "sticky", top: 0, height: "100vh", flexShrink: 0, boxShadow: `2px 0 20px ${S.rose}0A`, transition: "background 0.3s" }}>
        <div style={{ height: 3, background: `linear-gradient(90deg, ${S.rose}, ${S.violet}, ${S.sky})`, borderRadius: 3, marginBottom: 16, marginLeft: -14, marginRight: -14 }} />
        <div style={{ padding: "0 6px 16px", borderBottom: `1.5px solid ${S.border}`, marginBottom: 16, display: "flex", alignItems: "center", gap: 10 }}>
          <div style={{ width: 34, height: 34, borderRadius: "50%", background: `linear-gradient(135deg, ${S.rose}, ${S.violet})`, display: "flex", alignItems: "center", justifyContent: "center", boxShadow: `0 0 12px ${S.rose}44` }} className="float"><Icons.Chip size={18} color="#fff" /></div>
          <div>
            <div className="nunito" style={{ fontSize: 18, fontWeight: 900, background: S.grad1, WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent" }}>AfterCollege</div>
            <div style={{ fontSize: 10, color: S.muted, fontWeight: 600, textTransform: "uppercase", letterSpacing: 1 }}>Student Portal</div>
          </div>
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: 10, padding: "10px 12px", background: S.surf, borderRadius: 14, marginBottom: 18, border: `1.5px solid ${S.border}` }}>
          <Avatar initials={initials} S={S} size={36} />
          <div>
            <div className="nunito" style={{ fontSize: 14, fontWeight: 800, color: S.text }}>{user.name.split(" ")[0]}</div>
            <div style={{ fontSize: 11, color: S.muted, display: "flex", alignItems: "center", gap: 4 }}><MusicBars color={S.rose} S={S} /></div>
          </div>
        </div>
        {TABS.map(t => (
          <button key={t.id} onClick={() => setTab(t.id)} className={`nav-btn ${tab === t.id ? "active" : ""}`} style={{ marginBottom: 2, color: tab === t.id ? S.rose : S.muted }}>
            <span style={{ opacity: 0.9 }}>{t.label}</span><span>{t.full}</span>
          </button>
        ))}
        <div style={{ marginTop: "auto", paddingTop: 16, borderTop: `1.5px solid ${S.border}`, display: "flex", flexDirection: "column", gap: 8 }}>
          <ThemeToggle dark={dark} onToggle={onToggleDark} S={S} />
          <SignOutButton className="btn btn-outline" style={{ width: "100%", fontSize: 13, borderRadius: 10 }} onClick={onLogout}>← Log Out</SignOutButton>
        </div>
      </div>

      {/* Main Content */}
      <div style={{ flex: 1, padding: 28, overflowY: "auto", maxHeight: "100vh", position: "relative" }}>

        {/* HOME TAB */}
        {tab === "home" && (
          <div className="slide-in">
            <div style={{ marginBottom: 24 }}>
              <div className="nunito" style={{ fontSize: 28, fontWeight: 900, marginBottom: 4, color: S.text }}>Hey {user.name.split(" ")[0]}! <span className="emoji-float" style={{ display: "inline-block" }}>👋</span></div>
              <div style={{ color: S.muted, fontWeight: 500, display: "flex", alignItems: "center", gap: 6 }}><Icons.Bolt size={14} color={S.rose} /> hack · build · ship it</div>
            </div>
            <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 14, marginBottom: 28 }}>
              <StatCard icon={Icons.Pin} iconColor={S.rose} value={nearbyEvents.length || "—"} label="Events Near You" color={S.rose} gradient={S.grad1} S={S} />
              <StatCard icon={Icons.Calendar} iconColor={S.violet} value={registeredEvents.length || "0"} label="Registered" color={S.violet} gradient={`linear-gradient(135deg, ${S.violet}, ${S.sky})`} S={S} />
              <StatCard icon={Icons.Bolt} iconColor={S.amber} value="—" label="Your Aura" color={S.amber} gradient={`linear-gradient(135deg, ${S.amber}, ${S.peach})`} S={S} />
              <StatCard icon={Icons.Trophy} iconColor={S.mint} value="—" label="Certs Earned" color={S.mint} gradient={S.grad2} S={S} />
            </div>
            {!location && (
              <Card S={S} style={{ marginBottom: 20, border: `2px solid ${S.sky}44`, background: S.isDark ? "linear-gradient(135deg, #0d1f3d, #160e2e)" : "linear-gradient(135deg, #E0F7FF, #F0E8FF)" }}>
                <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 16 }}>
                  <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
                    <div className="float"><Icons.Satellite size={40} color={S.sky} /></div>
                    <div>
                      <div className="nunito" style={{ fontSize: 17, fontWeight: 800, marginBottom: 4, color: S.text }}>Find events near you!</div>
                      <div style={{ fontSize: 13, color: S.muted }}>Enable location for a real map of nearby events</div>
                    </div>
                  </div>
                  <button className="btn btn-sky" style={{ flexShrink: 0, fontSize: 13, display: "flex", alignItems: "center", gap: 6 }} onClick={requestLocation}>
                    <Icons.Pin size={14} color="#fff" />{locLoading ? "Locating..." : "Enable Location"}
                  </button>
                </div>
                {locError && <div style={{ marginTop: 10, color: S.rose, fontSize: 13, fontWeight: 600 }}>⚠️ {locError}</div>}
              </Card>
            )}
            {location && (
              <Card S={S} style={{ marginBottom: 20, border: `2px solid ${S.mint}44` }}>
                <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
                  <div style={{ fontSize: 24 }}>✅</div>
                  <div>
                    <div className="nunito" style={{ fontSize: 15, fontWeight: 800, color: S.mint }}>Location found — {city || "Your City"}!</div>
                    <div style={{ fontSize: 13, color: S.muted }}>Showing {nearbyEvents.length} events near you · <span style={{ color: S.violet, cursor: "pointer", fontWeight: 700 }} onClick={() => setTab("map")}>View on map →</span></div>
                  </div>
                </div>
              </Card>
            )}
            <div style={{ display: "flex", gap: 8, marginBottom: 20, flexWrap: "wrap" }}>
              {[{ id: "all", label: "All" }, { id: "tech", label: "Tech" }, { id: "cultural", label: "Cultural" }, { id: "nearby", label: "Near Me" }].map(t => (
                <button key={t.id} className={`tab ${feedTab === t.id ? "tab-active" : "tab-inactive"}`} onClick={() => setFeedTab(t.id)}>{t.label}</button>
              ))}
            </div>
            <div style={{ maxWidth: 720 }}>
              {feedTab === "nearby" ? (
                nearbyEvents.length > 0 ? nearbyEvents.map(ev => <EventCard key={ev.id} event={ev} onRegister={setRegistering} isNearby S={S} />) : (
                  <Card S={S} style={{ textAlign: "center", padding: 40 }}>
                    <div className="float" style={{ display: "flex", justifyContent: "center", marginBottom: 12 }}><Icons.Satellite size={48} color={S.muted} /></div>
                    <div className="nunito" style={{ fontSize: 18, fontWeight: 800, marginTop: 12, color: S.text }}>Enable location first!</div>
                    <div style={{ color: S.muted, marginTop: 8 }}>Tap "Enable Location" above to discover nearby events.</div>
                  </Card>
                )
              ) : (
                <Card S={S} style={{ textAlign: "center", padding: 40, border: `2px dashed ${S.border}` }}>
                  <div className="float" style={{ display: "flex", justifyContent: "center", marginBottom: 12 }}><Icons.Server size={48} color={S.muted} /></div>
                  <div className="nunito" style={{ fontSize: 18, fontWeight: 800, marginTop: 12, color: S.text }}>Events Coming Soon</div>
                  <div style={{ color: S.muted, marginTop: 8, lineHeight: 1.6 }}>Connect your MongoDB/PostgreSQL database to show real events. Location-based events are available via "Near Me" tab.</div>
                  <button className="btn btn-rose" style={{ marginTop: 16, display: "inline-flex", alignItems: "center", gap: 6 }} onClick={() => setFeedTab("nearby")}>
                    <Icons.Pin size={14} color="#fff" />See Events Near Me
                  </button>
                </Card>
              )}
            </div>
            {registering && (
              <div className="modal-overlay">
                <Card S={S} className="bounce" style={{ maxWidth: 440, width: "100%", padding: 32 }}>
                  <div className="nunito" style={{ fontSize: 22, fontWeight: 900, marginBottom: 4, color: S.text }}>{registering.title}</div>
                  <div style={{ color: S.muted, marginBottom: 24, fontWeight: 500 }}>{registering.price === 0 ? "🎉 Free Event!" : `₹${registering.price}`} · {registering.date}</div>
                  <div style={{ background: S.amber + "22", border: `2px solid ${S.amber}44`, borderRadius: 14, padding: 16, marginBottom: 20, fontSize: 14 }}>
                    <div className="nunito" style={{ fontWeight: 800, marginBottom: 8, color: S.amber, display: "flex", alignItems: "center", gap: 6 }}><Icons.Server size={16} color={S.amber} /> Payment Details</div>
                    <div style={{ color: S.muted }}>Connect your payment gateway (Razorpay/Stripe) via the backend to process payments here.</div>
                  </div>
                  <div style={{ display: "flex", gap: 10 }}>
                    <button className="btn btn-rose" style={{ flex: 1, padding: 13, display: "flex", alignItems: "center", justifyContent: "center", gap: 6 }} onClick={() => handleRegister(registering)}>
                      <Icons.Check size={15} color="#fff" />Confirm Registration
                    </button>
                    <button className="btn btn-outline" style={{ padding: 13 }} onClick={() => { setRegistering(null); setRegDone(false); }}>Cancel</button>
                  </div>
                </Card>
              </div>
            )}
          </div>
        )}

        {/* MAP TAB */}
        {tab === "map" && (
          <div className="slide-in">
            <div style={{ marginBottom: 24 }}>
              <div className="nunito" style={{ fontSize: 28, fontWeight: 900, marginBottom: 4, color: S.text, display: "flex", alignItems: "center", gap: 10 }}><Icons.Pin size={28} color={S.rose} />Discover Events</div>
              <div style={{ color: S.muted, fontWeight: 500 }}>Real-time events near your location</div>
            </div>
            {!location ? (
              <Card S={S} style={{ marginBottom: 20, border: `2px solid ${S.sky}44` }}>
                <div style={{ display: "flex", alignItems: "center", gap: 16, flexWrap: "wrap" }}>
                  <div className="float"><Icons.Globe size={40} color={S.sky} /></div>
                  <div style={{ flex: 1 }}>
                    <div className="nunito" style={{ fontSize: 18, fontWeight: 800, marginBottom: 6, color: S.text }}>Location Required</div>
                    <div style={{ fontSize: 14, color: S.muted, marginBottom: 12 }}>Allow location access to load a real Google Map with events near you!</div>
                    <button className="btn btn-sky" style={{ display: "inline-flex", alignItems: "center", gap: 6 }} onClick={requestLocation}>
                      <Icons.Satellite size={15} color="#fff" />{locLoading ? "Locating..." : "Grant Location Access"}
                    </button>
                    {locError && <div style={{ marginTop: 8, color: S.rose, fontSize: 13, fontWeight: 600 }}>⚠️ {locError}</div>}
                  </div>
                </div>
              </Card>
            ) : (
              <div style={{ marginBottom: 20, display: "flex", alignItems: "center", gap: 10, flexWrap: "wrap" }}>
                <Tag label={city || "Your City"} color={S.rose} S={S} />
                <Tag label={`${nearbyEvents.length} events found`} color={S.mint} S={S} />
              </div>
            )}
            <LiveMap location={location} nearbyEvents={nearbyEvents} city={city} S={S} />
            {nearbyEvents.length > 0 && (
              <div style={{ marginTop: 24 }}>
                <div className="nunito" style={{ fontSize: 20, fontWeight: 800, marginBottom: 16, color: S.text, display: "flex", alignItems: "center", gap: 8 }}><Icons.Signal size={20} color={S.violet} />Events Near {city}</div>
                {nearbyEvents.map(ev => <EventCard key={ev.id} event={ev} onRegister={setRegistering} isNearby S={S} />)}
              </div>
            )}
          </div>
        )}

        {/* MY EVENTS / REGISTERED TAB */}
        {tab === "registered" && (
          <div className="slide-in">
            <div className="nunito" style={{ fontSize: 28, fontWeight: 900, marginBottom: 24, color: S.text, display: "flex", alignItems: "center", gap: 10 }}><Icons.Ticket size={28} color={S.rose} />My Events</div>
            {registeredEvents.length === 0 ? (
              <Card S={S} style={{ textAlign: "center", padding: 48, border: `2px dashed ${S.border}` }}>
                <div className="float" style={{ display: "flex", justifyContent: "center", marginBottom: 16 }}><Icons.Ticket size={56} color={S.muted} /></div>
                <div className="nunito" style={{ fontSize: 20, fontWeight: 800, marginBottom: 8, color: S.text }}>No registrations yet</div>
                <div style={{ color: S.muted, marginBottom: 24 }}>Your registered events & QR tickets will appear here once you register.</div>
                <button className="btn btn-rose" style={{ display: "inline-flex", alignItems: "center", gap: 6 }} onClick={() => setTab("home")}>
                  <Icons.Globe size={15} color="#fff" />Explore Events →
                </button>
              </Card>
            ) : (
              <div style={{ maxWidth: 720 }}>
                {registeredEvents.map((ev, i) => {
                  const isCultural = ev.type === "cultural";
                  const accentColor = isCultural ? S.rose : S.violet;
                  return (
                    <Card key={i} S={S} style={{ marginBottom: 16, border: `2px solid ${accentColor}33` }}>
                      <div style={{ display: "flex", gap: 16, alignItems: "flex-start" }}>
                        <div style={{ width: 56, height: 56, borderRadius: 14, flexShrink: 0, background: isCultural ? S.grad3 : S.grad1, display: "flex", alignItems: "center", justifyContent: "center" }}>
                          {isCultural ? <Icons.Globe size={26} color="#fff" /> : <Icons.Chip size={26} color="#fff" />}
                        </div>
                        <div style={{ flex: 1 }}>
                          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 6 }}>
                            <div>
                              <div className="nunito" style={{ fontSize: 16, fontWeight: 800, marginBottom: 2, color: S.text }}>{ev.title}</div>
                              <div style={{ fontSize: 12, color: S.muted }}>{ev.host} · {ev.date}</div>
                            </div>
                            <div>
                              {ev.refundStatus === "requested" ? (
                                <Tag label="Refund Requested" color={S.amber} S={S} />
                              ) : (
                                <Tag label="✓ Registered" color={S.mint} S={S} />
                              )}
                            </div>
                          </div>
                          <div style={{ display: "flex", gap: 6, flexWrap: "wrap", marginBottom: 10 }}>
                            <Tag label={ev.price === 0 ? "FREE" : `₹${ev.price}`} color={accentColor} S={S} />
                            <Tag label={`Registered: ${ev.registeredAt}`} color={S.muted} S={S} />
                          </div>
                          <div style={{ background: S.surf, borderRadius: 10, padding: "8px 12px", fontSize: 12, color: S.muted, marginBottom: 12, fontFamily: "'JetBrains Mono',monospace" }}>
                            Txn ID: {ev.txnId}
                          </div>
                          <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
                            <button className="btn btn-outline" style={{ fontSize: 12, padding: "7px 14px", display: "flex", alignItems: "center", gap: 5 }}>
                              <Icons.Ticket size={13} color={S.rose} /> View QR Ticket
                            </button>
                            {ev.refundStatus !== "requested" && (
                              <button className="btn" style={{ fontSize: 12, padding: "7px 14px", background: `linear-gradient(135deg, ${S.amber}, ${S.peach})`, color: "#fff", display: "flex", alignItems: "center", gap: 5, borderRadius: 10 }}
                                onClick={() => { setRefundModal(ev); setRefundSent(false); }}>
                                <Icons.RefundIcon size={13} color="#fff" /> Request Refund
                              </button>
                            )}
                            <a href={`mailto:${ev.hostEmail}?subject=Refund Request - ${ev.title}&body=Hi, I would like to request a refund for my registration to ${ev.title} (Txn: ${ev.txnId}).`}
                              style={{ fontSize: 12, padding: "7px 14px", background: S.surf, border: `2px solid ${S.border}`, borderRadius: 10, color: S.text, textDecoration: "none", display: "flex", alignItems: "center", gap: 5, fontWeight: 700 }}>
                              <Icons.Mail size={13} color={S.violet} /> Contact Host
                            </a>
                          </div>
                        </div>
                      </div>
                    </Card>
                  );
                })}
              </div>
            )}
            {refundModal && (
              <div className="modal-overlay">
                <Card S={S} className="bounce" style={{ maxWidth: 440, width: "100%", padding: 32 }}>
                  {!refundSent ? (
                    <>
                      <div className="nunito" style={{ fontSize: 22, fontWeight: 900, marginBottom: 4, color: S.text, display: "flex", alignItems: "center", gap: 8 }}><Icons.RefundIcon size={24} color={S.amber} /> Request Refund</div>
                      <div style={{ color: S.muted, marginBottom: 20 }}>for <strong style={{ color: S.text }}>{refundModal.title}</strong></div>
                      <div style={{ background: S.surf, borderRadius: 12, padding: 14, marginBottom: 20, fontSize: 13, color: S.muted }}>
                        <div style={{ fontWeight: 700, color: S.text, marginBottom: 6 }}>Host Contact</div>
                        <div>{refundModal.hostEmail}</div>
                        <div style={{ marginTop: 8, fontSize: 12 }}>Your refund request will be sent directly to the host who will process it via their payment gateway.</div>
                      </div>
                      <div style={{ marginBottom: 16 }}>
                        <label className="nunito" style={{ fontSize: 12, color: S.muted, marginBottom: 7, display: "block", fontWeight: 700, textTransform: "uppercase" }}>Reason for Refund</label>
                        <textarea placeholder="Explain why you are requesting a refund..." value={refundMsg} onChange={e => setRefundMsg(e.target.value)} style={{ height: 90, resize: "vertical" }} />
                      </div>
                      <div style={{ display: "flex", gap: 10 }}>
                        <button className="btn btn-amber" style={{ flex: 1, padding: 13, display: "flex", alignItems: "center", justifyContent: "center", gap: 6 }} onClick={sendRefundRequest}>
                          <Icons.Mail size={15} color="#fff" /> Send Refund Request
                        </button>
                        <button className="btn btn-outline" style={{ padding: 13 }} onClick={() => setRefundModal(null)}>Cancel</button>
                      </div>
                    </>
                  ) : (
                    <div style={{ textAlign: "center", padding: 20 }}>
                      <div className="float" style={{ display: "flex", justifyContent: "center", marginBottom: 16 }}><Icons.Check size={56} color={S.mint} /></div>
                      <div className="nunito" style={{ fontSize: 22, fontWeight: 900, marginBottom: 8, color: S.mint }}>Request Sent!</div>
                      <div style={{ color: S.muted }}>Your refund request has been sent to the host at <strong>{refundModal.hostEmail}</strong>. They will process it within 3-5 business days.</div>
                    </div>
                  )}
                </Card>
              </div>
            )}
          </div>
        )}

        {/* PROFILE TAB */}
        {tab === "profile" && (
          <div className="slide-in">
            <div className="nunito" style={{ fontSize: 28, fontWeight: 900, marginBottom: 24, color: S.text, display: "flex", alignItems: "center", gap: 10 }}><Icons.User size={28} color={S.violet} />My Profile</div>
            <div style={{ display: "grid", gridTemplateColumns: "280px 1fr", gap: 20 }}>
              <div>
                <Card S={S} style={{ textAlign: "center", padding: 28, marginBottom: 16 }}>
                  <div style={{ position: "relative", display: "inline-block", marginBottom: 14 }}>
                    <div style={{ position: "absolute", top: "50%", left: "50%", transform: "translate(-50%, -50%)" }}><Icons.Mandala size={100} color={S.rose} opacity={0.15} /></div>
                    <Avatar initials={initials} size={72} gradient={S.grad1} S={S} />
                  </div>
                  <div className="nunito" style={{ fontSize: 20, fontWeight: 900, marginTop: 14, marginBottom: 4, color: S.text }}>{user.name}</div>
                  <div style={{ color: S.muted, fontSize: 13, fontWeight: 500, marginBottom: 14 }}>{user.email}</div>
                  <div style={{ padding: "10px 18px", background: `linear-gradient(135deg, ${S.amber}22, ${S.peach}22)`, border: `2px solid ${S.amber}44`, borderRadius: 12, display: "inline-flex", alignItems: "center", gap: 6 }}>
                    <Icons.Bolt size={14} color={S.amber} /><span className="nunito" style={{ color: S.amber, fontWeight: 900, fontSize: 15 }}>— Aura Points</span>
                  </div>
                  <div style={{ marginTop: 12, padding: "8px 14px", background: S.surf, borderRadius: 10, fontSize: 12, color: S.muted }}>Registered Events: <span style={{ color: S.mint, fontWeight: 700 }}>{registeredEvents.length}</span></div>
                </Card>
                <Card S={S}>
                  <div style={{ fontWeight: 800, fontSize: 15, color: S.text, marginBottom: 10, display: "flex", alignItems: "center", gap: 6 }}><Icons.Code size={16} color={S.violet} />Skills</div>
                  <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
                    {["JavaScript", "Python", "React"].map(l => <Tag key={l} label={l} color={S.violet} S={S} />)}
                  </div>
                </Card>
              </div>
              <div>
                <Card S={S} style={{ marginBottom: 16 }}>
                  <div className="nunito" style={{ fontWeight: 800, fontSize: 16, marginBottom: 16, color: S.text }}>Activity Overview</div>
                  <div style={{ textAlign: "center", padding: 20, color: S.muted }}>
                    <div className="float" style={{ display: "flex", justifyContent: "center", marginBottom: 12 }}><Icons.Server size={36} color={S.muted} /></div>
                    <div style={{ marginTop: 12, fontSize: 14 }}>Connect GitHub & database to see real activity charts</div>
                  </div>
                </Card>
              </div>
            </div>
          </div>
        )}

        {/* QUIZ TAB */}
        {tab === "quiz" && (
          <div className="slide-in" style={{ maxWidth: 660 }}>
            <div className="nunito" style={{ fontSize: 28, fontWeight: 900, marginBottom: 4, color: S.text, display: "flex", alignItems: "center", gap: 10 }}><Icons.Bolt size={28} color={S.amber} />Aura Quiz</div>
            <div style={{ color: S.muted, marginBottom: 24, fontWeight: 500 }}>Choose your quiz, earn Aura, climb the leaderboard!</div>
            <div style={{ display: "flex", gap: 12, marginBottom: 24 }}>
              <button className={`tab ${quizType === "tech" ? "tab-active" : "tab-inactive"}`} style={{ flex: 1, padding: "12px 0", fontSize: 15, display: "flex", alignItems: "center", justifyContent: "center", gap: 6 }} onClick={() => setQuizType("tech")}>
                <Icons.Chip size={16} color="currentColor" />Tech Quiz
              </button>
              <button className={`tab ${quizType === "cultural" ? "tab-active" : "tab-inactive"}`} style={{ flex: 1, padding: "12px 0", fontSize: 15, display: "flex", alignItems: "center", justifyContent: "center", gap: 6 }} onClick={() => setQuizType("cultural")}>
                <Icons.Globe size={16} color="currentColor" />Cultural Quiz
              </button>
            </div>
            <QuizSection key={quizType} quizType={quizType} S={S} />
            <Leaderboard type={quizType} S={S} />
          </div>
        )}

        {/* CERTS TAB */}
        {tab === "certs" && (
          <div className="slide-in" style={{ maxWidth: 640 }}>
            <div className="nunito" style={{ fontSize: 28, fontWeight: 900, marginBottom: 24, color: S.text, display: "flex", alignItems: "center", gap: 10 }}><Icons.Trophy size={28} color={S.amber} />Certificates</div>
            <Card S={S} style={{ textAlign: "center", padding: 48, border: `2px dashed ${S.border}` }}>
              <div className="float" style={{ display: "flex", justifyContent: "center", marginBottom: 16 }}><Icons.Trophy size={56} color={S.amber} /></div>
              <div className="nunito" style={{ fontSize: 20, fontWeight: 800, marginBottom: 8, color: S.text }}>Certificates Loading Soon</div>
              <div style={{ color: S.muted }}>Your event participation certificates will appear here. Attend events to earn them!</div>
            </Card>
          </div>
        )}

        {/* CHAT TAB */}
        {tab === "chat" && (
          <div className="slide-in" style={{ maxWidth: 600 }}>
            <div className="nunito" style={{ fontSize: 28, fontWeight: 900, marginBottom: 4, color: S.text, display: "flex", alignItems: "center", gap: 10 }}><Icons.Chat size={28} color={S.rose} />Event Chat</div>
            <div style={{ color: S.muted, marginBottom: 20, fontWeight: 500 }}>Vibe with fellow attendees before the event!</div>
            <Card S={S} style={{ height: 400, display: "flex", flexDirection: "column", padding: 0, overflow: "hidden", border: `2px solid ${S.rose}33` }}>
              <div style={{ padding: "14px 18px", background: `linear-gradient(135deg, ${S.rose}22, ${S.violet}22)`, borderBottom: `2px solid ${S.border}`, display: "flex", alignItems: "center", gap: 12 }}>
                <MusicBars color={S.rose} S={S} />
                <div>
                  <div className="nunito" style={{ fontSize: 15, fontWeight: 800, color: S.text, display: "flex", alignItems: "center", gap: 6 }}><Icons.Signal size={14} color={S.rose} />General AfterCollege Chat</div>
                  <div style={{ fontSize: 11, color: S.muted }}>Connect backend for real event rooms</div>
                </div>
              </div>
              <div style={{ flex: 1, overflowY: "auto", padding: 16, display: "flex", flexDirection: "column", gap: 12 }}>
                {chatMsgs.map((m, i) => (
                  <div key={i} style={{ display: "flex", gap: 10, alignItems: "flex-start" }}>
                    <Avatar initials={m.from.slice(0, 2).toUpperCase()} size={30} gradient={i % 2 === 0 ? S.grad1 : `linear-gradient(135deg, ${S.violet}, ${S.sky})`} S={S} />
                    <div>
                      <div style={{ display: "flex", gap: 8, alignItems: "baseline", marginBottom: 4 }}>
                        <span className="nunito" style={{ fontSize: 13, fontWeight: 800, color: S.text }}>{m.from}</span>
                        <span style={{ fontSize: 11, color: S.muted }}>{m.time}</span>
                      </div>
                      <div style={{ background: S.surf, border: `2px solid ${S.border}`, borderRadius: "14px 14px 14px 4px", padding: "9px 14px", fontSize: 13, maxWidth: 320, lineHeight: 1.5, color: S.text }}>{m.text}</div>
                    </div>
                  </div>
                ))}
              </div>
              <div style={{ padding: 12, borderTop: `2px solid ${S.border}`, display: "flex", gap: 8 }}>
                <input placeholder="Drop a message..." value={chatMsg} onChange={e => setChatMsg(e.target.value)} onKeyDown={e => { if (e.key === "Enter" && chatMsg.trim()) { setChatMsgs(m => [...m, { from: user.name, text: chatMsg, time: "Now" }]); setChatMsg(""); } }} style={{ flex: 1, padding: "9px 14px", fontSize: 13 }} />
                <button className="btn btn-rose" style={{ padding: "9px 14px" }} onClick={() => { if (chatMsg.trim()) { setChatMsgs(m => [...m, { from: user.name, text: chatMsg, time: "Now" }]); setChatMsg(""); } }}>→</button>
              </div>
            </Card>
          </div>
        )}
      </div>
      <ChatBot profileType="student" S={S} />
    </div>
  );
}

// ─── HOST DASHBOARD ──────────────────────────────────────────────────────────
function HostDashboard({ user, onLogout, dark, onToggleDark, S }) {
  const [tab, setTab] = useState("home");
  const [events, setEvents] = useState([]);
  const [notification, setNotification] = useState(null);
  const [selectedCat, setSelectedCat] = useState("tech");
  const [selectedSub, setSelectedSub] = useState("");
  const [formData, setFormData] = useState({
    title: "", description: "", date: "", venue: "", capacity: "", price: "0", tags: "",
  });
  const [uploadedImages, setUploadedImages] = useState([]);
  const [imgPreviews, setImgPreviews] = useState([]);
  const [publishing, setPublishing] = useState(false);
  const [refundRequests, setRefundRequests] = useState([]);

  const TABS = [
    { id: "home", label: <Icons.Grid size={16} color="currentColor" />, full: "Dashboard" },
    { id: "new", label: <Icons.Add size={16} color="currentColor" />, full: "New Event" },
    { id: "events", label: <Icons.Calendar size={16} color="currentColor" />, full: "My Events" },
    { id: "refunds", label: <Icons.RefundIcon size={16} color="currentColor" />, full: "Refunds" },
    { id: "analytics", label: <Icons.Analytics size={16} color="currentColor" />, full: "Analytics" },
  ];
  const initials = user.name.split(" ").map(n => n[0]).join("").slice(0, 2).toUpperCase();

  const handleImageUpload = (e) => {
    const files = Array.from(e.target.files);
    files.forEach(file => {
      const reader = new FileReader();
      reader.onload = (ev) => {
        setImgPreviews(prev => [...prev, ev.target.result]);
        setUploadedImages(prev => [...prev, ev.target.result]);
      };
      reader.readAsDataURL(file);
    });
  };

  const publishEvent = () => {
    if (!formData.title || !formData.date || !selectedCat) return;
    setPublishing(true);
    const catInfo = EVENT_CATEGORIES[selectedCat];
    const newEvent = {
      id: Date.now(), ...formData,
      category: selectedCat, subCategory: selectedSub,
      type: selectedCat === "cultural" ? "cultural" : "tech",
      host: user.name, hostEmail: user.email,
      price: parseFloat(formData.price) || 0,
      capacity: parseInt(formData.capacity) || 100,
      registered: 0,
      crowd: "low",
      images: imgPreviews,
      tags: formData.tags.split(",").map(t => t.trim()).filter(Boolean),
      desc: formData.description,
      publishedAt: new Date().toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" }),
    };
    setTimeout(() => {
      setEvents(prev => [...prev, newEvent]);
      setPublishing(false);
      setFormData({ title: "", description: "", date: "", venue: "", capacity: "", price: "0", tags: "" });
      setImgPreviews([]); setUploadedImages([]);
      setSelectedCat("tech"); setSelectedSub("");
      setNotification("Event published successfully!");
      setTab("events");
    }, 1200);
  };

  const totalRegistrations = events.reduce((a, ev) => a + (ev.registered || 0), 0);
  const totalRevenue = events.reduce((a, ev) => a + (ev.registered * (ev.price || 0)), 0);

  return (
    <div style={{ display: "flex", minHeight: "100vh", background: S.gradBg }}>
      {notification && <Notification msg={notification} onClose={() => setNotification(null)} />}
      {/* Sidebar */}
      <div style={{ width: 236, background: S.card, borderRight: `1.5px solid ${S.border}`, padding: "20px 14px", display: "flex", flexDirection: "column", position: "sticky", top: 0, height: "100vh", flexShrink: 0, boxShadow: `2px 0 20px ${S.violet}0A`, transition: "background 0.3s" }}>
        <div style={{ height: 3, background: `linear-gradient(90deg, ${S.violet}, ${S.sky}, ${S.mint})`, borderRadius: 3, marginBottom: 16, marginLeft: -14, marginRight: -14 }} />
        <div style={{ padding: "0 6px 20px", borderBottom: `1.5px solid ${S.border}`, marginBottom: 16, display: "flex", alignItems: "center", gap: 10 }}>
          <div style={{ width: 34, height: 34, borderRadius: "50%", background: `linear-gradient(135deg, ${S.violet}, ${S.sky})`, display: "flex", alignItems: "center", justifyContent: "center", boxShadow: `0 0 12px ${S.violet}44` }} className="float"><Icons.Neural size={18} color="#fff" /></div>
          <div>
            {/* FIXED: use S.text for "AfterCollege" text in dark mode — gradient clip for light */}
            <div className="nunito" style={{ fontSize: 18, fontWeight: 900, color: S.text }}>AfterCollege</div>
            <div style={{ fontSize: 10, color: S.muted, fontWeight: 600, textTransform: "uppercase", letterSpacing: 1 }}>Host Portal</div>
          </div>
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: 10, padding: "10px 12px", background: S.surf, borderRadius: 14, marginBottom: 18, border: `1.5px solid ${S.border}` }}>
          <Avatar initials={initials} gradient={`linear-gradient(135deg, ${S.violet}, ${S.sky})`} S={S} size={36} />
          <div>
            <div className="nunito" style={{ fontSize: 14, fontWeight: 800, color: S.text }}>{user.name.split(" ")[0]}</div>
            <div style={{ fontSize: 11, color: S.violet, fontWeight: 600 }}>Event Host</div>
          </div>
        </div>
        {TABS.map(t => (
          <button key={t.id} onClick={() => setTab(t.id)} className={`nav-btn ${tab === t.id ? "active" : ""}`} style={{ marginBottom: 2, color: tab === t.id ? S.violet : S.muted }}>
            <span>{t.label}</span><span>{t.full}</span>
          </button>
        ))}
        <div style={{ marginTop: "auto", paddingTop: 16, borderTop: `1.5px solid ${S.border}`, display: "flex", flexDirection: "column", gap: 8 }}>
          <ThemeToggle dark={dark} onToggle={onToggleDark} S={S} />
          <button className="btn btn-outline" style={{ width: "100%", fontSize: 13, borderRadius: 10 }} onClick={onLogout}>← Log Out</button>
        </div>
      </div>

      <div style={{ flex: 1, padding: 28, overflowY: "auto", maxHeight: "100vh" }}>

        {/* DASHBOARD */}
        {tab === "home" && (
          <div className="slide-in">
            <div className="nunito" style={{ fontSize: 28, fontWeight: 900, marginBottom: 24, color: S.text, display: "flex", alignItems: "center", gap: 10 }}><Icons.Grid size={26} color={S.violet} />Host Dashboard</div>
            <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 14, marginBottom: 28 }}>
              <StatCard icon={Icons.Signal} iconColor={S.mint} value={totalRevenue ? `₹${totalRevenue}` : "₹0"} label="Total Revenue" color={S.mint} gradient={S.grad2} S={S} />
              <StatCard icon={Icons.User} iconColor={S.sky} value={totalRegistrations || "0"} label="Registrations" color={S.sky} gradient={`linear-gradient(135deg, ${S.sky}, ${S.violet})`} S={S} />
              <StatCard icon={Icons.Globe} iconColor={S.violet} value={events.length || "0"} label="Events Hosted" color={S.violet} gradient={`linear-gradient(135deg, ${S.violet}, ${S.rose})`} S={S} />
              <StatCard icon={Icons.Bolt} iconColor={S.amber} value={events.length ? `${Math.round(totalRegistrations / events.length)}%` : "—"} label="Avg Fill Rate" color={S.amber} gradient={`linear-gradient(135deg, ${S.amber}, ${S.peach})`} S={S} />
            </div>
            <Card S={S} style={{ border: `1.5px solid ${S.border}` }}>
              <div className="nunito" style={{ fontWeight: 800, fontSize: 16, marginBottom: 16, color: S.text }}>Quick Actions</div>
              <div style={{ display: "flex", gap: 12, flexWrap: "wrap" }}>
                <button className="btn btn-violet" style={{ display: "flex", alignItems: "center", gap: 8 }} onClick={() => setTab("new")}>
                  <Icons.Add size={16} color="#fff" /> Create Event
                </button>
                <button className="btn btn-outline" style={{ display: "flex", alignItems: "center", gap: 8 }} onClick={() => setTab("events")}>
                  <Icons.Calendar size={16} color={S.violet} /> View My Events
                </button>
                <button className="btn btn-outline" style={{ display: "flex", alignItems: "center", gap: 8 }} onClick={() => setTab("refunds")}>
                  <Icons.RefundIcon size={16} color={S.amber} /> Refund Requests
                </button>
              </div>
            </Card>
            {events.length > 0 && (
              <Card S={S} style={{ marginTop: 20, border: `1.5px solid ${S.border}` }}>
                <div className="nunito" style={{ fontWeight: 800, fontSize: 16, marginBottom: 16, color: S.text }}>Recent Events</div>
                {events.slice(-3).reverse().map((ev, i) => (
                  <div key={i} style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "12px 0", borderBottom: i < 2 ? `1px solid ${S.border}` : "none" }}>
                    <div>
                      <div style={{ fontWeight: 700, color: S.text, fontSize: 15 }}>{ev.title}</div>
                      <div style={{ fontSize: 12, color: S.muted }}>{ev.date} · {EVENT_CATEGORIES[ev.category]?.label}</div>
                    </div>
                    <div style={{ textAlign: "right" }}>
                      <div style={{ fontWeight: 700, color: S.mint, fontSize: 14 }}>{ev.registered || 0} / {ev.capacity} joined</div>
                      <div style={{ fontSize: 12, color: S.violet }}>{ev.price === 0 ? "Free" : `₹${ev.price}`}</div>
                    </div>
                  </div>
                ))}
              </Card>
            )}
          </div>
        )}

        {/* NEW EVENT */}
        {tab === "new" && (
          <div className="slide-in" style={{ maxWidth: 600 }}>
            <div className="nunito" style={{ fontSize: 28, fontWeight: 900, marginBottom: 24, color: S.text, display: "flex", alignItems: "center", gap: 10 }}><Icons.Add size={26} color={S.violet} />Create New Event</div>
            <Card S={S}>
              <div style={{ height: 4, background: `linear-gradient(90deg, ${S.violet}, ${S.sky}, ${S.mint}, ${S.rose})`, borderRadius: 4, marginBottom: 20, marginLeft: -20, marginRight: -20, marginTop: -18 }} />
              <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>

                {/* Image Upload */}
                <div>
                  <label className="nunito" style={{ fontSize: 12, color: S.muted, marginBottom: 7, display: "block", fontWeight: 700, textTransform: "uppercase", letterSpacing: 0.5 }}>Event Images</label>
                  <label className="img-upload-area" htmlFor="img-upload">
                    <input id="img-upload" type="file" multiple accept="image/*" onChange={handleImageUpload} style={{ display: "none" }} />
                    <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 8 }}>
                      <Icons.Upload size={28} color={S.muted} />
                      <div style={{ fontSize: 13, color: S.muted }}>Click to upload event images (PNG, JPG, etc.)</div>
                    </div>
                  </label>
                  {imgPreviews.length > 0 && (
                    <div style={{ display: "flex", gap: 8, flexWrap: "wrap", marginTop: 10 }}>
                      {imgPreviews.map((src, i) => (
                        <div key={i} style={{ position: "relative" }}>
                          <img src={src} alt="" style={{ width: 80, height: 60, objectFit: "cover", borderRadius: 10, border: `2px solid ${S.border}` }} />
                          <button onClick={() => { setImgPreviews(p => p.filter((_, j) => j !== i)); setUploadedImages(p => p.filter((_, j) => j !== i)); }}
                            style={{ position: "absolute", top: -6, right: -6, width: 20, height: 20, borderRadius: "50%", background: S.rose, border: "none", cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center", color: "#fff", fontSize: 11, fontWeight: 800 }}>×</button>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                {/* Title */}
                <div>
                  <label className="nunito" style={{ fontSize: 12, color: S.muted, marginBottom: 7, display: "block", fontWeight: 700, textTransform: "uppercase", letterSpacing: 0.5 }}>Event Title *</label>
                  <input placeholder="Summer Tech Expo 2025" value={formData.title} onChange={e => setFormData(f => ({ ...f, title: e.target.value }))} />
                </div>

                {/* Description */}
                <div>
                  <label className="nunito" style={{ fontSize: 12, color: S.muted, marginBottom: 7, display: "block", fontWeight: 700, textTransform: "uppercase", letterSpacing: 0.5 }}>Description</label>
                  <textarea placeholder="Describe your awesome event..." value={formData.description} onChange={e => setFormData(f => ({ ...f, description: e.target.value }))} style={{ height: 90, resize: "vertical" }} />
                </div>

                {/* Category */}
                <div>
                  <label className="nunito" style={{ fontSize: 12, color: S.muted, marginBottom: 7, display: "block", fontWeight: 700, textTransform: "uppercase", letterSpacing: 0.5 }}>Main Category *</label>
                  <div style={{ display: "flex", gap: 8, flexWrap: "wrap", marginBottom: 10 }}>
                    {Object.entries(EVENT_CATEGORIES).map(([key, cat]) => (
                      <button key={key} className={`tab ${selectedCat === key ? "tab-active" : "tab-inactive"}`} style={{ fontSize: 12 }} onClick={() => { setSelectedCat(key); setSelectedSub(""); }}>
                        {cat.label}
                      </button>
                    ))}
                  </div>
                  {selectedCat && (
                    <div>
                      <label className="nunito" style={{ fontSize: 12, color: S.muted, marginBottom: 7, display: "block", fontWeight: 700, textTransform: "uppercase", letterSpacing: 0.5 }}>Sub-Category</label>
                      <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
                        {EVENT_CATEGORIES[selectedCat].sub.map(s => (
                          <button key={s} className={`tab ${selectedSub === s ? "tab-active" : "tab-inactive"}`} style={{ fontSize: 11, padding: "5px 12px" }} onClick={() => setSelectedSub(s)}>{s}</button>
                        ))}
                      </div>
                    </div>
                  )}
                </div>

                {/* Date, Venue, Capacity, Price */}
                {[["Event Date *", "date", "date", ""], ["Venue / Location", "text", "venue", "Convention Hall, Main Campus"], ["Capacity", "number", "capacity", "500"], ["Ticket Price (₹)", "number", "price", "0 for free"]].map(([label, type, key, ph]) => (
                  <div key={key}>
                    <label className="nunito" style={{ fontSize: 12, color: S.muted, marginBottom: 7, display: "block", fontWeight: 700, textTransform: "uppercase", letterSpacing: 0.5 }}>{label}</label>
                    <input type={type} placeholder={ph} value={formData[key]} onChange={e => setFormData(f => ({ ...f, [key]: e.target.value }))} />
                  </div>
                ))}

                {/* Tags */}
                <div>
                  <label className="nunito" style={{ fontSize: 12, color: S.muted, marginBottom: 7, display: "block", fontWeight: 700, textTransform: "uppercase", letterSpacing: 0.5 }}>Tags (comma-separated)</label>
                  <input placeholder="React, AI, Hackathon, Live Music..." value={formData.tags} onChange={e => setFormData(f => ({ ...f, tags: e.target.value }))} />
                </div>

                {/* Host Email info */}
                <div style={{ background: S.surf, borderRadius: 12, padding: 14, border: `1.5px solid ${S.border}` }}>
                  <div style={{ fontSize: 12, color: S.muted, display: "flex", alignItems: "center", gap: 6 }}>
                    <Icons.Mail size={14} color={S.violet} />
                    <span>Students can contact you for refunds at: <strong style={{ color: S.text }}>{user.email}</strong></span>
                  </div>
                </div>

                <button className="btn btn-violet" style={{ padding: 14, fontSize: 15, display: "flex", alignItems: "center", justifyContent: "center", gap: 8 }} onClick={publishEvent}>
                  <Icons.Satellite size={18} color="#fff" />{publishing ? "Publishing..." : "Publish to AfterCollege"}
                </button>
              </div>
            </Card>
          </div>
        )}

        {/* MY EVENTS */}
        {tab === "events" && (
          <div className="slide-in">
            <div className="nunito" style={{ fontSize: 28, fontWeight: 900, marginBottom: 24, color: S.text, display: "flex", alignItems: "center", gap: 10 }}><Icons.Calendar size={26} color={S.violet} />My Events</div>
            {events.length === 0 ? (
              <Card S={S} style={{ textAlign: "center", padding: 48, border: `2px dashed ${S.border}` }}>
                <div className="float" style={{ display: "flex", justifyContent: "center", marginBottom: 16 }}><Icons.Calendar size={56} color={S.muted} /></div>
                <div className="nunito" style={{ fontSize: 20, fontWeight: 800, marginBottom: 8, color: S.text }}>No events yet</div>
                <div style={{ color: S.muted, marginBottom: 24 }}>Create and publish your first event to see it here with analytics and registrations.</div>
                <button className="btn btn-violet" style={{ display: "inline-flex", alignItems: "center", gap: 6 }} onClick={() => setTab("new")}>
                  <Icons.Add size={15} color="#fff" />Create First Event
                </button>
              </Card>
            ) : (
              <div>
                {events.map((ev, i) => {
                  const catInfo = EVENT_CATEGORIES[ev.category] || EVENT_CATEGORIES.tech;
                  const fill = Math.round((ev.registered / ev.capacity) * 100);
                  return (
                    <Card key={i} S={S} style={{ marginBottom: 16, border: `2px solid ${catInfo.color}33` }}>
                      {ev.images && ev.images[0] && <img src={ev.images[0]} alt="" className="event-img" style={{ marginBottom: 14 }} />}
                      <div style={{ display: "flex", gap: 16, alignItems: "flex-start" }}>
                        <div style={{ width: 56, height: 56, borderRadius: 14, flexShrink: 0, background: `linear-gradient(135deg, ${catInfo.color}, ${S.sky})`, display: "flex", alignItems: "center", justifyContent: "center" }}>
                          <Icons.Calendar size={26} color="#fff" />
                        </div>
                        <div style={{ flex: 1 }}>
                          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 6 }}>
                            <div>
                              <div className="nunito" style={{ fontSize: 17, fontWeight: 800, marginBottom: 2, color: S.text }}>{ev.title}</div>
                              <div style={{ fontSize: 12, color: S.muted }}>{ev.date} · {ev.venue}</div>
                            </div>
                            <div className="nunito" style={{ fontSize: 18, fontWeight: 900, background: ev.price === 0 ? S.grad2 : S.grad1, WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent" }}>{ev.price === 0 ? "FREE" : `₹${ev.price}`}</div>
                          </div>
                          <div style={{ display: "flex", gap: 6, flexWrap: "wrap", marginBottom: 10 }}>
                            <Tag label={catInfo.label} color={catInfo.color} S={S} />
                            {ev.subCategory && <Tag label={ev.subCategory} color={catInfo.color} S={S} />}
                            {ev.tags.map(t => <Tag key={t} label={t} color={S.violet} S={S} />)}
                          </div>
                          <div style={{ marginBottom: 10 }}>
                            <div style={{ display: "flex", justifyContent: "space-between", fontSize: 11, color: S.muted, marginBottom: 5, fontWeight: 600 }}>
                              <span>{ev.registered}/{ev.capacity} registered</span>
                              <span style={{ color: fill > 80 ? S.rose : S.mint, fontWeight: 700 }}>{fill}% full</span>
                            </div>
                            <div style={{ height: 6, background: S.border, borderRadius: 3, overflow: "hidden" }}>
                              <div style={{ height: "100%", width: `${fill}%`, background: fill > 80 ? `linear-gradient(90deg, ${S.rose}, ${S.peach})` : `linear-gradient(90deg, ${S.mint}, ${S.sky})`, borderRadius: 3 }} />
                            </div>
                          </div>
                          <div style={{ display: "flex", gap: 6 }}>
                            <Tag label={`Revenue: ₹${ev.registered * (ev.price || 0)}`} color={S.mint} S={S} />
                            <Tag label={`Published: ${ev.publishedAt}`} color={S.muted} S={S} />
                          </div>
                        </div>
                      </div>
                    </Card>
                  );
                })}
              </div>
            )}
          </div>
        )}

        {/* REFUNDS */}
        {tab === "refunds" && (
          <div className="slide-in">
            <div className="nunito" style={{ fontSize: 28, fontWeight: 900, marginBottom: 24, color: S.text, display: "flex", alignItems: "center", gap: 10 }}><Icons.RefundIcon size={26} color={S.amber} />Refund Requests</div>
            <Card S={S} style={{ marginBottom: 20, border: `2px solid ${S.amber}33` }}>
              <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 16 }}>
                <Icons.Mail size={20} color={S.amber} />
                <div>
                  <div className="nunito" style={{ fontWeight: 800, fontSize: 16, color: S.text }}>Your Refund Email</div>
                  <div style={{ color: S.muted, fontSize: 13 }}>Students will contact you at: <strong style={{ color: S.violet }}>{user.email}</strong></div>
                </div>
              </div>
              <div style={{ fontSize: 13, color: S.muted, lineHeight: 1.7, background: S.surf, borderRadius: 10, padding: 14 }}>
                When students request a refund from "My Events", they are connected to your host email directly. You can also manage and approve refunds here once your payment gateway is connected (Razorpay/Stripe).
              </div>
            </Card>
            <Card S={S} style={{ textAlign: "center", padding: 48, border: `2px dashed ${S.border}` }}>
              <div className="float" style={{ display: "flex", justifyContent: "center", marginBottom: 16 }}><Icons.RefundIcon size={56} color={S.muted} /></div>
              <div className="nunito" style={{ fontSize: 20, fontWeight: 800, marginBottom: 8, color: S.text }}>No Pending Refund Requests</div>
              <div style={{ color: S.muted }}>Refund requests from students will appear here. Connect your payment gateway to process refunds automatically.</div>
            </Card>
          </div>
        )}

        {/* ANALYTICS */}
        {tab === "analytics" && (
          <div className="slide-in">
            <div className="nunito" style={{ fontSize: 28, fontWeight: 900, marginBottom: 24, color: S.text, display: "flex", alignItems: "center", gap: 10 }}><Icons.Analytics size={26} color={S.violet} />Analytics</div>
            {events.length > 0 ? (
              <>
                <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16, marginBottom: 20 }}>
                  <Card S={S}>
                    <div className="nunito" style={{ fontWeight: 800, fontSize: 16, marginBottom: 16, color: S.text }}>Registrations by Event</div>
                    <ResponsiveContainer width="100%" height={200}>
                      <BarChart data={events.map(ev => ({ name: ev.title.slice(0, 12) + "...", value: ev.registered || 0 }))}>
                        <CartesianGrid strokeDasharray="3 3" stroke={S.border} />
                        <XAxis dataKey="name" tick={{ fill: S.muted, fontSize: 11 }} />
                        <YAxis tick={{ fill: S.muted, fontSize: 11 }} />
                        <Tooltip contentStyle={{ background: S.card, border: `1px solid ${S.border}`, color: S.text }} />
                        <Bar dataKey="value" fill={S.violet} radius={[6, 6, 0, 0]} />
                      </BarChart>
                    </ResponsiveContainer>
                  </Card>
                  <Card S={S}>
                    <div className="nunito" style={{ fontWeight: 800, fontSize: 16, marginBottom: 16, color: S.text }}>Revenue by Event</div>
                    <ResponsiveContainer width="100%" height={200}>
                      <BarChart data={events.map(ev => ({ name: ev.title.slice(0, 12) + "...", revenue: (ev.registered || 0) * (ev.price || 0) }))}>
                        <CartesianGrid strokeDasharray="3 3" stroke={S.border} />
                        <XAxis dataKey="name" tick={{ fill: S.muted, fontSize: 11 }} />
                        <YAxis tick={{ fill: S.muted, fontSize: 11 }} />
                        <Tooltip contentStyle={{ background: S.card, border: `1px solid ${S.border}`, color: S.text }} />
                        <Bar dataKey="revenue" fill={S.mint} radius={[6, 6, 0, 0]} />
                      </BarChart>
                    </ResponsiveContainer>
                  </Card>
                </div>
                <Card S={S}>
                  <div className="nunito" style={{ fontWeight: 800, fontSize: 16, marginBottom: 16, color: S.text }}>Events Summary</div>
                  <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 14 }}>
                    {[["Total Events", events.length, S.violet], [`Total Registrations`, totalRegistrations, S.sky], [`Total Revenue`, `₹${totalRevenue}`, S.mint]].map(([label, val, color]) => (
                      <div key={label} style={{ textAlign: "center", padding: 16, background: S.surf, borderRadius: 12, border: `1.5px solid ${S.border}` }}>
                        <div className="nunito" style={{ fontSize: 24, fontWeight: 900, color }}>{val}</div>
                        <div style={{ fontSize: 12, color: S.muted, marginTop: 4 }}>{label}</div>
                      </div>
                    ))}
                  </div>
                </Card>
              </>
            ) : (
              <Card S={S} style={{ textAlign: "center", padding: 48, border: `2px dashed ${S.border}` }}>
                <div className="float" style={{ display: "flex", justifyContent: "center", marginBottom: 16 }}><Icons.Analytics size={56} color={S.muted} /></div>
                <div className="nunito" style={{ fontSize: 20, fontWeight: 800, marginBottom: 8, color: S.text }}>No Analytics Yet</div>
                <div style={{ color: S.muted }}>Create and publish events to see real-time analytics here.</div>
              </Card>
            )}
          </div>
        )}
      </div>
      <ChatBot profileType="host" S={S} />
    </div>
  );
}

// ─── ROOT APP ─────────────────────────────────────────────────────────────────
export default function App() {
  const [screen, setScreen] = useState("landing");
  const [profileType, setProfileType] = useState(null);
  const [dark, setDark] = useState(false);
  const S = dark ? DARK : LIGHT;
  const toggleDark = () => setDark(d => !d);
  const handleAuth = (type, name, email) => {
    setProfileType(type);
    setUser({ name, email });
    setScreen("dashboard");
  };
  return (
    <>
      <style dangerouslySetInnerHTML={{ __html: buildCss(S) }} />
      <Show when="signed-out">
        {<LandingPage onEnter={setScreen} dark={dark} onToggleDark={toggleDark} S={S} />}
      </Show>
      {/* {(screen==="login"||screen==="signup") && <AuthPage mode={screen} onSuccess={handleAuth} dark={dark} onToggleDark={toggleDark} S={S} />} */}
      <Show when="signed-in">
        {<StudentDashboard onLogout={() => setScreen("landing")} dark={dark} onToggleDark={toggleDark} S={S} />}
      </Show>
      {/* {screen==="dashboard" && profileType==="host" && <HostDashboard user={user} onLogout={() => setScreen("landing")} dark={dark} onToggleDark={toggleDark} S={S} />} */}
    </>
  );
}
