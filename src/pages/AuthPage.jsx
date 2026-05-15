import { useState, useEffect, useRef, useCallback } from "react";
import { LineChart, Line, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, RadarChart, Radar, PolarGrid, PolarAngleAxis, PolarRadiusAxis } from "recharts";
import { CircuitParticles, KolamPattern, Avatar, Card, Tag, StatCard, CrowdDot, MusicBars, ThemeToggle, Notification } from "../components/components.jsx";
import Icons from "../components/Icons.jsx";
import { Show, SignInButton, SignUpButton, UserButton } from "@clerk/react";


export default function AuthPage({ mode, onSuccess, dark, onToggleDark, S }) {
    const [step, setStep] = useState(mode === "login" ? "login" : "email");
    const [profileType, setProfileType] = useState(null);
    const [email, setEmail] = useState("");
    const [otp, setOtp] = useState("");
    const [pwd, setPwd] = useState("");
    const [name, setName] = useState("");
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");


    const renderForm = () => (
        <>
            <header>
                <Show when="signed-out">
                    <SignInButton />
                    <SignUpButton />
                </Show>
                <Show when="signed-in">
                    <UserButton />
                </Show>
            </header>
        </>
    )



    const sendOtp = () => {
        if (!email || !name) { setError("Please fill in all fields."); return; }
        setError(""); setLoading(true);
        setTimeout(() => { setLoading(false); setStep("otp"); }, 1200);
    };
    const verifyOtp = () => {
        if (otp.length < 4) { setError("Please enter a valid 4-digit OTP."); return; }
        setError(""); setLoading(true);
        setTimeout(() => { setLoading(false); if (!profileType) setStep("type"); else onSuccess(profileType, name || "Student", email); }, 1000);
    };
    const doLogin = () => {
        if (!email || !name) { setError("Please fill in all fields."); return; }
        setError(""); setLoading(true);
        setTimeout(() => { setLoading(false); onSuccess("student", name || "AfterColleger", email); }, 1200);
    };

    const FieldGroup = ({ label, children }) => (
        <div style={{ marginBottom: 16 }}>
            <label className="nunito" style={{ fontSize: 12, color: S.muted, marginBottom: 7, display: "block", fontWeight: 700, letterSpacing: 0.5, textTransform: "uppercase" }}>{label}</label>
            {children}
        </div>
    );

    if (step === "type") return (
        <div style={{ minHeight: "100vh", background: S.gradBg, display: "flex", alignItems: "center", justifyContent: "center", padding: 24, position: "relative", overflow: "hidden" }}>
            <KolamPattern S={S} opacity={0.04} />
            <CircuitParticles S={S} />
            <div style={{ position: "absolute", top: 20, right: 24 }}><ThemeToggle dark={dark} onToggle={onToggleDark} S={S} /></div>
            <div className="bounce" style={{ width: "100%", maxWidth: 480, position: "relative", zIndex: 1 }}>
                <div className="nunito" style={{ fontSize: 32, fontWeight: 900, textAlign: "center", marginBottom: 6, background: S.grad1, WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent" }}>Pick Your Vibe</div>
                <div style={{ color: S.muted, textAlign: "center", marginBottom: 32, fontWeight: 600 }}>How are you using AfterCollege?</div>
                <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 20 }}>
                    {[["student", Icons.User, "Student", "Discover hackathons, earn Aura points, build your portfolio!", S.rose], ["host", Icons.Server, "Event Host", "Create epic events, track registrations, and grow your community.", S.violet]].map(([val, Icon, label, desc, color]) => (
                        <Card key={val} S={S} className="hover-lift" onClick={() => onSuccess(val, name || "User", email)} style={{ cursor: "pointer", textAlign: "center", padding: 28, border: `2px solid ${color}33` }}>
                            <div style={{ display: "flex", justifyContent: "center", marginBottom: 14 }} className="float"><Icon size={44} color={color} /></div>
                            <div className="nunito" style={{ fontSize: 18, fontWeight: 900, marginBottom: 10, color }}>{label}</div>
                            <div style={{ fontSize: 12, color: S.muted, lineHeight: 1.6 }}>{desc}</div>
                        </Card>
                    ))}
                </div>
            </div>
        </div>
    );






    return (
        <div style={{ minHeight: "100vh", background: S.gradBg, display: "flex", alignItems: "center", justifyContent: "center", padding: 24, position: "relative", overflow: "hidden" }}>
            <KolamPattern S={S} opacity={0.04} />
            <CircuitParticles S={S} />
            <div style={{ position: "absolute", top: 20, right: 24 }}><ThemeToggle dark={dark} onToggle={onToggleDark} S={S} /></div>
            <div className="bounce" style={{ width: "100%", maxWidth: 400, position: "relative", zIndex: 1 }}>
                <div style={{ textAlign: "center", marginBottom: 32 }}>
                    <div className="float" style={{ display: "flex", justifyContent: "center", marginBottom: 12 }}>
                        <div style={{ width: 60, height: 60, borderRadius: "50%", background: `linear-gradient(135deg, ${S.rose}, ${S.violet})`, display: "flex", alignItems: "center", justifyContent: "center", boxShadow: `0 0 20px ${S.rose}44` }}>
                            {step === "otp" ? <Icons.Satellite size={28} color="#fff" /> : <Icons.Fingerprint size={28} color="#fff" />}
                        </div>
                    </div>
                    <div className="nunito" style={{ fontSize: 30, fontWeight: 900, background: S.grad1, WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent" }}>
                        {step === "otp" ? "Check your inbox!" : mode === "login" ? "Welcome back!" : "Join AfterCollege!"}
                    </div>
                    <div style={{ color: S.muted, marginTop: 6, fontWeight: 500 }}>hack · build · ship it</div>
                </div>
                {renderForm()}
            </div>
        </div>
    );
}
