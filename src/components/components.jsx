import { useState, useEffect, useRef, useCallback } from "react";
import { LineChart, Line, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, RadarChart, Radar, PolarGrid, PolarAngleAxis, PolarRadiusAxis } from "recharts";
import Icons from "./Icons";

export function KolamPattern({ S, opacity=0.04 }) {
  return (
    <svg style={{ position:"absolute",inset:0,width:"100%",height:"100%",pointerEvents:"none" }} xmlns="http://www.w3.org/2000/svg">
      <defs><pattern id="kolam" x="0" y="0" width="80" height="80" patternUnits="userSpaceOnUse">
        <g opacity={opacity} stroke={S.violet} strokeWidth="0.6" fill="none">
          <circle cx="40" cy="40" r="18"/><circle cx="40" cy="40" r="10"/><circle cx="40" cy="40" r="3" fill={S.violet}/>
          <line x1="22" y1="40" x2="58" y2="40"/><line x1="40" y1="22" x2="40" y2="58"/>
          <line x1="27.3" y1="27.3" x2="52.7" y2="52.7"/><line x1="52.7" y1="27.3" x2="27.3" y2="52.7"/>
          <circle cx="40" cy="22" r="1.5" fill={S.violet}/><circle cx="40" cy="58" r="1.5" fill={S.violet}/>
          <circle cx="22" cy="40" r="1.5" fill={S.violet}/><circle cx="58" cy="40" r="1.5" fill={S.violet}/>
        </g>
      </pattern></defs>
      <rect width="100%" height="100%" fill="url(#kolam)" />
    </svg>
  );
}

export function CircuitParticles({ S }) {
  const techSymbols = ["⬡","◈","⊞","⊛","◎","⊗","⊕","◉","⬣","⊘","⌬","⎔"];
  return (
    <div style={{ position:"fixed",inset:0,pointerEvents:"none",overflow:"hidden",zIndex:0 }}>
      {Array.from({length:14},(_,i) => (
        <div key={i} className="tech-drift" style={{
          position:"absolute", left:`${(i*7.3)%100}%`, top:"-30px",
          animationDelay:`${(i*0.7)%8}s`, animationDuration:`${7+(i*1.3)%8}s`,
          fontSize: 10+(i*3)%12,
          color: i%3===0 ? S.sky : i%3===1 ? S.violet : S.rose,
          filter:"drop-shadow(0 0 4px currentColor)", opacity:0.3, fontFamily:"monospace",
        }}>{techSymbols[i%techSymbols.length]}</div>
      ))}
    </div>
  );
}

export function Avatar({ initials, size=36, gradient, S }) {
  const g = gradient || `linear-gradient(135deg, ${S.rose}, ${S.peach})`;
  return (
    <div style={{ width:size, height:size, borderRadius:"50%", background:g, display:"flex", alignItems:"center", justifyContent:"center", fontSize:size*0.36, fontWeight:800, color:"#fff", flexShrink:0, fontFamily:"'Nunito',sans-serif", boxShadow:`0 4px 12px ${S.rose}44` }}>{initials}</div>
  );
}

export function Card({ children, style, className="", onClick, S }) {
  const cardBg = S.isDark
    ? "linear-gradient(135deg, #161D2F 0%, #1a2236 100%)"
    : "linear-gradient(135deg, #FFFFFF 0%, #EEF2FF 100%)";
  return (
    <div className={`card-shadow hover-lift ${className}`} onClick={onClick} style={{ background:S.card, border:`1.5px solid ${S.border}`, borderRadius:18, padding:"18px 20px", position:"relative", overflow:"hidden", transition:"background 0.3s, border-color 0.3s", ...style }}>
      <div style={{ position:"absolute",inset:0,background:cardBg,borderRadius:18,zIndex:0 }} />
      <div style={{ position:"relative",zIndex:1 }}>{children}</div>
    </div>
  );
}

export function Tag({ label, color, S }) {
  const c = color || S.rose;
  return <span className="badge" style={{ background:c+"22",color:c,border:`1.5px solid ${c}55`,fontFamily:"'Nunito',sans-serif" }}>{label}</span>;
}

export function StatCard({ icon:Icon, iconColor, value, label, color, gradient, S }) {
  return (
    <Card S={S} style={{ textAlign:"center", padding:"20px 14px" }}>
      <div style={{ display:"flex",justifyContent:"center",marginBottom:10 }} className="float">
        {Icon ? <Icon size={28} color={iconColor||color} /> : null}
      </div>
      <div className="nunito" style={{ fontSize:26,fontWeight:900,marginBottom:4,background:gradient||color,WebkitBackgroundClip:gradient?"text":undefined,WebkitTextFillColor:gradient?"transparent":color,color:gradient?undefined:color }}>{value}</div>
      <div style={{ fontSize:12,color:S.muted,fontWeight:600 }}>{label}</div>
    </Card>
  );
}

export function CrowdDot({ level, S }) {
  const map = { low:S.mint, medium:S.amber, high:S.rose };
  const c = map[level];
  return <span className="pulse" style={{ display:"inline-block",width:9,height:9,borderRadius:"50%",background:c,marginRight:5,boxShadow:`0 0 6px ${c}88` }} />;
}

export function MusicBars({ color, S: theme }) {
  const c = color || theme.rose;
  return (
    <div style={{ display:"flex",gap:2,alignItems:"flex-end",height:18 }}>
      {[0.6,1,0.4,0.8,0.5].map((h,i) => (
        <div key={i} className="music-bar" style={{ height:`${h*18}px`,animationDelay:`${i*0.15}s`,animationDuration:`${0.6+i*0.1}s`,background:c }} />
      ))}
    </div>
  );
}

export function ThemeToggle({ dark, onToggle, S }) {
  return (
    <button className="theme-toggle" onClick={onToggle} title={dark?"Switch to Light":"Switch to Dark"}>
      {dark ? <Icons.Sun size={16} color={S.amber} /> : <Icons.Moon size={16} color={S.violet} />}
      <span>{dark ? "Light" : "Dark"}</span>
    </button>
  );
}

export function Notification({ msg, onClose }) {
  useEffect(() => { const t = setTimeout(onClose, 3500); return () => clearTimeout(t); }, []);
  return <div className="notification">✅ {msg}</div>;
}
