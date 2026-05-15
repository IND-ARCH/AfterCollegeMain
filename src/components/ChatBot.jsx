import { useEffect, useRef, useState } from "react";
import Icons from "./Icons";
import useLocationTracker from "../hooks/useLocationTracker.js";


export default function ChatBot({ profileType, S }) {
    const [open, setOpen] = useState(false);
    const [msgs, setMsgs] = useState([]);
    const [input, setInput] = useState("");
    const [typing, setTyping] = useState(false);
    const isHost = profileType === "host";
    const name = isHost ? "Jarvis" : "Nova";
    const color = isHost ? S.violet : S.rose;
    const bottomRef = useRef(null);

    const { location, error: locError, loading: locLoading, city, nearbyEvents, requestLocation } = useLocationTracker();

    const [systemPrompt, setSystemPrompt] = useState(
        isHost
            ?
            "You are Jarvis, an AI assistant for AfterCollege event hosts. Help with event creation, pricing strategies, managing registrations, refund policies, and growing events. Be concise and professional."
            : "You are Nova, an AI assistant for AfterCollege students. Help with discovering events, hackathon tips, team-building, refund requests, aura points, and navigating the platform. Be friendly and energetic. \n\n Here's some more context for you to help users - use this only when they need it : \n\n # Nearby Events \n```json" + JSON.stringify(nearbyEvents) + "``` \n\n User's current city: " + city + ""
    );

    const defaults = {
        student: "Hey! I'm Nova, your AfterCollege AI co-pilot ⚡ Ask me about hackathons, team-up tips, refunds, or how to crush the leaderboard!",
        host: "Greetings. I'm Jarvis, your intelligent host assistant. I can help you analyze event performance, suggest pricing strategies, and draft event descriptions.",
    };

    useEffect(() => {
        if (open && msgs.length === 0) setMsgs([{ from: "ai", text: defaults[profileType] }]);
        if (!location) requestLocation();
    }, [open]);
    useEffect(() => {
        if (location || city) {
            setSystemPrompt(
                isHost
                    ?
                    "You are Jarvis, an AI assistant for AfterCollege event hosts. Help with event creation, pricing strategies, managing registrations, refund policies, and growing events. Be concise and professional."
                    : "You are Nova, an AI assistant for AfterCollege students. Help with discovering events, hackathon tips, team-building, refund requests, aura points, and navigating the platform. Be friendly and energetic. \n\n Here's some more context for you to help users - use this only when they need it : \n\n # Nearby Events \n```json" + JSON.stringify(nearbyEvents) + "``` \n\n User's current city: " + city + ""
            )
        }
    }, [location, city])


    useEffect(() => { bottomRef.current?.scrollIntoView({ behavior: "smooth" }); }, [msgs]);

    const send = async () => {
        if (!input.trim()) return;

        const userMsg = input;

        setMsgs(m => [...m, { from: "user", text: userMsg }]);
        setInput("");
        setTyping(true);

        try {
            // :)
            const api_key = "AIzaSyCv1eOS8ginORtpUlAV7XMPxQc-kpQenFM";

            const api_url =
                "https://generativelanguage.googleapis.com/v1beta/models/gemini-3-flash-preview:generateContent";

            const res = await fetch(api_url, {
                method: "POST",
                headers: {
                    "x-goog-api-key": api_key,
                    "Content-Type": "application/json",
                },
                body: JSON.stringify({
                    contents: [
                        ...msgs
                            .filter(m => m.from === "user")
                            .map(m => ({
                                role: "user",
                                parts: [{ text: m.text }],
                            })),

                        {
                            role: "user",
                            parts: [{ text: userMsg }],
                        },
                    ],

                    systemInstruction: {
                        parts: [
                            {
                                text: systemPrompt,
                            },
                        ],
                    },

                    generationConfig: {
                        temperature: 0.8,
                        maxOutputTokens: 1000,
                    },
                }),
            });

            const data = await res.json();

            const reply =
                data.candidates?.[0]?.content?.parts?.[0]?.text ||
                "I'm having trouble connecting. Please try again!";

            setTyping(false);

            setMsgs(m => [...m, { from: "ai", text: reply }]);
        } catch (err) {
            console.error(err);

            setTyping(false);

            setMsgs(m => [
                ...m,
                {
                    from: "ai",
                    text: "Network error — please check your connection and try again.",
                },
            ]);
        }
    };


    return (
        <div style={{ position: "fixed", bottom: 24, right: 24, zIndex: 1000 }}>
            {open && (
                <div className="bounce" style={{ width: 340, height: 500, background: S.card, border: `2px solid ${color}44`, borderRadius: 20, display: "flex", flexDirection: "column", marginBottom: 12, overflow: "hidden", boxShadow: `0 20px 60px ${color}33` }}>
                    <div style={{ padding: "14px 16px", background: `linear-gradient(135deg, ${color}22, ${color}11)`, borderBottom: `2px solid ${color}22`, display: "flex", alignItems: "center", justifyContent: "space-between" }}>
                        <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                            <div style={{ width: 38, height: 38, borderRadius: "50%", background: `linear-gradient(135deg, ${color}, ${isHost ? S.sky : S.violet})`, display: "flex", alignItems: "center", justifyContent: "center" }}>
                                {isHost ? <Icons.Neural size={20} color="#fff" /> : <Icons.Bolt size={18} color="#fff" />}
                            </div>
                            <div>
                                <div className="nunito" style={{ fontSize: 15, fontWeight: 800, color }}>{name}</div>
                                <div style={{ display: "flex", alignItems: "center", gap: 6, fontSize: 11, color: S.mint }}>
                                    <span>● Online (AI-powered)</span>
                                </div>
                            </div>
                        </div>
                        <button className="btn btn-outline" style={{ padding: "4px 10px", fontSize: 12, borderRadius: 8 }} onClick={() => setOpen(false)}>✕</button>
                    </div>
                    <div style={{ flex: 1, overflowY: "auto", padding: 14, display: "flex", flexDirection: "column", gap: 10 }}>
                        {msgs.map((m, i) => (
                            <div key={i} className="chat-bubble" style={{ display: "flex", justifyContent: m.from === "user" ? "flex-end" : "flex-start" }}>
                                <div style={{ maxWidth: "80%", background: m.from === "user" ? `linear-gradient(135deg, ${color}, ${color}CC)` : S.surf, border: m.from === "user" ? "none" : `2px solid ${S.border}`, borderRadius: m.from === "user" ? "18px 18px 4px 18px" : "18px 18px 18px 4px", padding: "10px 14px", fontSize: 13, lineHeight: 1.6, color: m.from === "user" ? "#fff" : S.text, fontWeight: 500 }}>{m.text}</div>
                            </div>
                        ))}
                        {typing && <div style={{ display: "flex", gap: 4, padding: "10px 14px", background: S.surf, borderRadius: "18px 18px 18px 4px", width: "fit-content", border: `2px solid ${S.border}` }}>
                            {[0, 1, 2].map(i => <div key={i} className="pulse" style={{ width: 7, height: 7, borderRadius: "50%", background: color, animationDelay: `${i * 0.2}s` }} />)}
                        </div>}
                        <div ref={bottomRef} />
                    </div>
                    <div style={{ padding: 12, borderTop: `2px solid ${S.border}`, display: "flex", gap: 8 }}>
                        <input placeholder={`Ask ${name}...`} value={input} onChange={e => setInput(e.target.value)} onKeyDown={e => e.key === "Enter" && send()} style={{ flex: 1, padding: "9px 13px", fontSize: 13 }} />
                        <button className="btn btn-rose" style={{ padding: "9px 14px", fontSize: 13, flexShrink: 0, background: `linear-gradient(135deg, ${color}, ${color}CC)` }} onClick={send}>→</button>
                    </div>
                </div>
            )}
            <button onClick={() => setOpen(o => !o)} style={{ width: 58, height: 58, borderRadius: "50%", background: `linear-gradient(135deg, ${color}, ${isHost ? S.sky : S.violet})`, border: "none", cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center", marginLeft: "auto", boxShadow: `0 8px 24px ${color}55`, transition: "all 0.3s" }}>
                {
                    (locError || !location) ?
                        (
                            <span style={{ color: "#fff", fontSize: 18, fontWeight: 700 }}>...</span>
                        ) :
                        (
                            open ? <span style={{ color: "#fff", fontSize: 18, fontWeight: 700 }}>✕</span> : isHost ? <Icons.Neural size={24} color="#fff" /> : <Icons.Bolt size={22} color="#fff" />
                        )

                }
            </button>
        </div>
    );
}
