import React from 'react';
import { useState, useEffect, useRef } from "react";

// ── Palette & global style ──────────────────────────────────────────────────
const C = {
  saffron: "#E8793A",
  saffronLight: "#FFF0E8",
  saffronMid: "#F4A06A",
  green: "#3DAD6E",
  greenLight: "#EBF7F1",
  red: "#E85454",
  redLight: "#FEF0F0",
  blue: "#3B7DD8",
  blueLight: "#EBF2FD",
  amber: "#F0A500",
  amberLight: "#FEF7E6",
  purple: "#7C5CBF",
  purpleLight: "#F3EFFE",
  bg: "#FFFDF9",
  card: "#FFFFFF",
  border: "#F0EBE3",
  text: "#2C1A0E",
  textMid: "#6B4E38",
  textLight: "#9E7E6A",
  textTiny: "#C4A899",
};

const globalStyle = `
  @import url('https://fonts.googleapis.com/css2?family=Baloo+2:wght@400;500;600;700;800&family=Noto+Sans+Devanagari:wght@400;500;600;700&display=swap');
  * { box-sizing: border-box; margin: 0; padding: 0; }
  body { background: ${C.bg}; font-family: 'Baloo 2', 'Noto Sans Devanagari', sans-serif; color: ${C.text}; }
  ::-webkit-scrollbar { width: 4px; } ::-webkit-scrollbar-track { background: transparent; } ::-webkit-scrollbar-thumb { background: ${C.border}; border-radius: 4px; }
  @keyframes fadeUp { from { opacity:0; transform:translateY(16px); } to { opacity:1; transform:translateY(0); } }
  @keyframes pulse { 0%,100%{transform:scale(1);} 50%{transform:scale(1.06);} }
  @keyframes breatheIn { 0%{transform:scale(0.6);opacity:.4;} 100%{transform:scale(1);opacity:1;} }
  @keyframes breatheOut { 0%{transform:scale(1);opacity:1;} 100%{transform:scale(0.6);opacity:.4;} }
  @keyframes spin { to { transform:rotate(360deg); } }
  @keyframes slideIn { from{transform:translateX(100%);} to{transform:translateX(0);} }
  @keyframes ripple { 0%{transform:scale(0);opacity:.4;} 100%{transform:scale(4);opacity:0;} }
`;

// ── Tiny helpers ────────────────────────────────────────────────────────────
const Card = ({ children, style, onClick }) => (
  <div onClick={onClick} style={{
    background: C.card, borderRadius: 20, border: `1px solid ${C.border}`,
    padding: "16px 18px", ...(onClick ? { cursor: "pointer" } : {}), ...style
  }}>{children}</div>
);

const Pill = ({ label, color = C.saffron, bg = C.saffronLight }) => (
  <span style={{ background: bg, color, fontSize: 11, fontWeight: 700, padding: "3px 10px", borderRadius: 20, letterSpacing: .4 }}>{label}</span>
);

const SectionHeader = ({ emoji, title, subtitle, color = C.saffron }) => (
  <div style={{ display: "flex", alignItems: "flex-start", gap: 12, marginBottom: 20 }}>
    <div style={{ width: 48, height: 48, borderRadius: 16, background: color + "20", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 24, flexShrink: 0 }}>{emoji}</div>
    <div>
      <div style={{ fontSize: 20, fontWeight: 800, color: C.text, lineHeight: 1.2 }}>{title}</div>
      {subtitle && <div style={{ fontSize: 13, color: C.textLight, marginTop: 3, lineHeight: 1.4 }}>{subtitle}</div>}
    </div>
  </div>
);

const BigBtn = ({ label, sub, emoji, color, bg, onClick }) => (
  <button onClick={onClick} style={{
    background: bg, border: `1.5px solid ${color}30`, borderRadius: 20, padding: "18px 16px",
    display: "flex", alignItems: "center", gap: 14, width: "100%", cursor: "pointer",
    transition: "transform .15s, box-shadow .15s", textAlign: "left",
  }}
    onMouseDown={e => e.currentTarget.style.transform = "scale(.97)"}
    onMouseUp={e => e.currentTarget.style.transform = "scale(1)"}
    onTouchStart={e => e.currentTarget.style.transform = "scale(.97)"}
    onTouchEnd={e => e.currentTarget.style.transform = "scale(1)"}
  >
    <span style={{ fontSize: 32, lineHeight: 1 }}>{emoji}</span>
    <div>
      <div style={{ fontSize: 16, fontWeight: 700, color }}>{label}</div>
      {sub && <div style={{ fontSize: 12, color: C.textLight, marginTop: 2 }}>{sub}</div>}
    </div>
    <span style={{ marginLeft: "auto", color: color + "80", fontSize: 20 }}>›</span>
  </button>
);

// ── DATA ────────────────────────────────────────────────────────────────────
const TIPS = [
  { hi: "अपना PF बैलेंस EPFO ऐप से मुफ़्त में चेक करें।", en: "Check your PF balance free on the EPFO app." },
  { hi: "Ayushman Bharat से ₹5 लाख तक का मुफ़्त इलाज मिल सकता है।", en: "Ayushman Bharat gives free treatment up to ₹5 lakh." },
  { hi: "OTP कभी किसी को न बताएं — बैंक भी नहीं माँगती।", en: "Never share your OTP — not even with bank calls." },
  { hi: "रोज़ 8 गिलास पानी पिएं — ख़ासकर गर्मियों में।", en: "Drink 8 glasses of water daily, especially in summers." },
  { hi: "e-Shram कार्ड बनवाएं — दुर्घटना में ₹2 लाख का बीमा मिलता है।", en: "Register for e-Shram card — get ₹2 lakh accident insurance." },
];

const SCHEMES = [
  { name: "PM Awas Yojana", desc: "पक्का घर बनाने के लिए सरकारी मदद", tags: ["Housing", "Central"], color: C.blue },
  { name: "Ayushman Bharat", desc: "₹5 लाख तक का मुफ़्त इलाज", tags: ["Health", "Central"], color: C.green },
  { name: "Laadli Behna Yojana", desc: "मध्यप्रदेश की महिलाओं को ₹1250/माह", tags: ["Women", "MP"], color: C.purple },
  { name: "e-Shram Card", desc: "असंगठित क्षेत्र के मज़दूरों के लिए बीमा", tags: ["Insurance", "Central"], color: C.saffron },
  { name: "ESIC Benefits", desc: "कर्मचारी बीमा — इलाज और मुआवज़ा", tags: ["Health", "Work"], color: C.red },
  { name: "Mukhyamantri Jan Arogya", desc: "MP के लिए अतिरिक्त स्वास्थ्य कवर", tags: ["Health", "MP"], color: C.green },
  { name: "Pratibha Kiran Scholarship", desc: "बच्चों की पढ़ाई के लिए MP स्कॉलरशिप", tags: ["Education", "MP"], color: C.amber },
  { name: "Pension Scheme (NPS)", desc: "वृद्धावस्था के लिए बचत योजना", tags: ["Pension", "Central"], color: C.textMid },
];

const EMERGENCY = [
  { label: "Security / Emergency", hi: "सुरक्षा / आपातकाल", num: "0731-2439777", icon: "🛡️", color: C.red },
  { label: "Help Desk", hi: "हेल्प डेस्क", num: "0731-2439718", icon: "📞", color: C.saffron },
  { label: "IT Help Desk", hi: "IT हेल्प डेस्क", num: "0731-2439443", icon: "💻", color: C.blue },
  { label: "Ambulance", hi: "एम्बुलेंस", num: "108", icon: "🚑", color: C.red },
  { label: "Police", hi: "पुलिस", num: "100", icon: "👮", color: C.blue },
  { label: "Women's Helpline", hi: "महिला हेल्पलाइन", num: "181", icon: "🤝", color: C.purple },
  { label: "PM Helpline", hi: "PM हेल्पलाइन", num: "14566", icon: "🏛️", color: C.green },
];

const EMAILS = [
  { label: "IT Help Desk", email: "ithelpdesk@iimidr.ac.in", icon: "💻" },
  { label: "Help Desk / Outsource", email: "outsourcedept@iimidr.ac.in", icon: "📋" },
  { label: "Gate Entry/Exit Issues", email: "securitygate@iimidr.ac.in", icon: "🚪" },
];

const RIGHTS = [
  { q: "Leave entitlement", hi: "छुट्टी का हक़", body: "हर कर्मचारी को साल में कम से कम 12 दिन की Earned Leave मिलती है। Sick Leave और Casual Leave अलग होती हैं।" },
  { q: "Overtime rules", hi: "ओवरटाइम", body: "8 घंटे से ज़्यादा काम करने पर ओवरटाइम देना ज़रूरी है — नियमित वेतन का 2x।" },
  { q: "PF rights", hi: "PF का हक़", body: "अगर salary ₹15,000 से कम है तो PF कटना ज़रूरी है। आप EPFO पोर्टल पर balance देख सकते हैं।" },
  { q: "ESIC rights", hi: "ESIC का हक़", body: "ESIC कार्ड से आप और आपके परिवार को मुफ़्त इलाज मिलता है। ESIC अस्पताल Indore (Rau area) में है।" },
  { q: "Gratuity", hi: "ग्रेच्युटी", body: "5 साल की सेवा के बाद ग्रेच्युटी का हक़ है — हर पूरे साल के लिए 15 दिन की salary।" },
];

const FAQS = [
  { q: "Mera PF kaise check karein?", a: "EPFO की वेबसाइट epfindia.gov.in पर जाएं। 'Member Passbook' में UAN और password से login करें। अपना UAN HR से लें।" },
  { q: "ESIC card kaise banayein?", a: "अपने HR/outsource department से ESIC registration के बारे में पूछें। एक बार register होने पर ESIC card 2-3 हफ्ते में मिलता है।" },
  { q: "Leave kaise apply karein?", a: "अपने supervisor को लिखित में या HR portal पर leave application दें। Sick leave के लिए doctor का certificate लग सकता है।" },
  { q: "Complaint kahan karein?", a: "SAHAARA complaint box में anonymous complaint करें — हमारा coordinator संपर्क करेगा। या सीधे Help Desk: 0731-2439718 पर call करें।" },
  { q: "Salary slip kaise milegi?", a: "अपने supervisor या outsource department (outsourcedept@iimidr.ac.in) से salary slip मांगें। यह आपका अधिकार है।" },
];

const MOODS = [
  { emoji: "😄", hi: "बहुत अच्छा", en: "Very good", val: 5, color: C.green },
  { emoji: "🙂", hi: "ठीक है", en: "Okay", val: 4, color: C.saffron },
  { emoji: "😐", hi: "थोड़ा थका हुआ", en: "A bit tired", val: 3, color: C.amber },
  { emoji: "😔", hi: "परेशान हूं", en: "Feeling troubled", val: 2, color: C.red },
  { emoji: "😞", hi: "बहुत मुश्किल", en: "Very difficult", val: 1, color: "#9B59B6" },
];

const SCAM_QUIZ = [
  { img: "📱", scenario: "\"नमस्ते, मैं SBI बैंक से बोल रहा हूं। आपका account block हो रहा है। OTP बताएं।\"", answer: false, explain: "बैंक कभी OTP नहीं माँगती। यह scam है। फ़ोन काट दें।" },
  { img: "📷", scenario: "दोस्त ने WhatsApp पर QR code भेजा: \"इसे scan करो, ₹500 मिलेंगे।\"", answer: false, explain: "QR scan से पैसे जाते हैं, आते नहीं। कभी अनजान QR scan न करें।" },
  { img: "💸", scenario: "UPI notification: \"आपको ₹1000 मिले हैं, accept करें।\" — UPI request आई।", answer: false, explain: "UPI में पैसे 'accept' नहीं होते। Request आई है मतलब आपसे पैसे माँगे जा रहे हैं।" },
  { img: "✅", scenario: "आपने ख़ुद अपने दोस्त को UPI से ₹200 भेजे और उसने confirm किया।", answer: true, explain: "यह बिल्कुल सुरक्षित है। आपने ख़ुद transaction शुरू की।" },
];

const TRANSPORT = [
  { from: "IIM Indore (Simrol)", to: "Rajwada", bus: "iBus Route 1 / Share auto", time: "~45 min", fare: "~₹30-50" },
  { from: "IIM Indore (Simrol)", to: "Vijay Nagar", bus: "iBus Route 2", time: "~35 min", fare: "~₹25-40" },
  { from: "IIM Indore (Simrol)", to: "Pardeshipura", bus: "iBus / Auto", time: "~40 min", fare: "~₹30-45" },
  { from: "IIM Indore (Simrol)", to: "Palasia", bus: "iBus Route 3", time: "~50 min", fare: "~₹35-55" },
];

// ── SCREENS ─────────────────────────────────────────────────────────────────

function HomeScreen({ onNav }) {
  const [tipIdx, setTipIdx] = useState(0);
  const [showSOS, setShowSOS] = useState(false);
  const tip = TIPS[tipIdx % TIPS.length];

  useEffect(() => {
    const t = setInterval(() => setTipIdx(i => i + 1), 6000);
    return () => clearInterval(t);
  }, []);

  return (
    <div style={{ paddingBottom: 24, animation: "fadeUp .4s ease" }}>
      {/* Header */}
      <div style={{
        background: `linear-gradient(135deg, ${C.saffron} 0%, #D4612A 100%)`,
        borderRadius: "0 0 32px 32px", padding: "48px 20px 28px", marginBottom: 24, position: "relative", overflow: "hidden"
      }}>
        <div style={{ position: "absolute", top: -20, right: -20, width: 120, height: 120, borderRadius: "50%", background: "rgba(255,255,255,.08)" }} />
        <div style={{ position: "absolute", bottom: -30, left: -10, width: 80, height: 80, borderRadius: "50%", background: "rgba(255,255,255,.06)" }} />
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 12 }}>
          <div>
            <div style={{ fontSize: 13, color: "rgba(255,255,255,.8)", fontWeight: 500, marginBottom: 4 }}>IIM Indore Campus</div>
            <div style={{ fontSize: 26, fontWeight: 800, color: "#fff", lineHeight: 1.2 }}>🙏 Namaste!</div>
            <div style={{ fontSize: 14, color: "rgba(255,255,255,.9)", marginTop: 6, lineHeight: 1.5 }}>
              आज हम कैसे मदद कर सकते हैं?<br />
              <span style={{ fontSize: 12, opacity: .8 }}>How can we help you today?</span>
            </div>
          </div>
          <div style={{ background: "rgba(255,255,255,.2)", borderRadius: 14, padding: "8px 12px", fontSize: 12, color: "#fff", fontWeight: 600, textAlign: "center" }}>
            <div>SAHAARA</div>
            <div style={{ fontSize: 10, opacity: .8 }}>सहारा</div>
          </div>
        </div>
      </div>

      <div style={{ padding: "0 16px" }}>
        {/* SOS Button */}
        <button onClick={() => setShowSOS(true)} style={{
          width: "100%", background: C.red, border: "none", borderRadius: 20, padding: "16px 20px",
          display: "flex", alignItems: "center", gap: 12, cursor: "pointer", marginBottom: 20,
          animation: "pulse 2.5s ease-in-out infinite", color: "#fff"
        }}>
          <span style={{ fontSize: 28 }}>🆘</span>
          <div style={{ textAlign: "left" }}>
            <div style={{ fontSize: 17, fontWeight: 800 }}>Emergency Help / आपातकाल</div>
            <div style={{ fontSize: 12, opacity: .9 }}>Tap for instant contacts • तुरंत संपर्क</div>
          </div>
          <span style={{ marginLeft: "auto", fontSize: 22 }}>›</span>
        </button>

        {/* 4 Pillars */}
        <div style={{ fontSize: 13, color: C.textLight, fontWeight: 600, marginBottom: 12, textTransform: "uppercase", letterSpacing: .8 }}>सेवाएं • Services</div>
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12, marginBottom: 20 }}>
          {[
            { emoji: "🏛️", hi: "सरकारी सहायता", en: "Govt Schemes", tab: 1, color: C.blue, bg: C.blueLight },
            { emoji: "💰", hi: "पैसा समझो", en: "Finance Help", tab: 2, color: C.green, bg: C.greenLight },
            { emoji: "❤️", hi: "सेहत की बात", en: "Health & Wellbeing", tab: 3, color: C.red, bg: C.redLight },
            { emoji: "🙋", hi: "रोज़ाना के सवाल", en: "Daily Help", tab: 4, color: C.saffron, bg: C.saffronLight },
          ].map(p => (
            <button key={p.tab} onClick={() => onNav(p.tab)} style={{
              background: p.bg, border: `1.5px solid ${p.color}25`, borderRadius: 20, padding: "18px 14px",
              cursor: "pointer", textAlign: "left", transition: "transform .12s"
            }}
              onMouseDown={e => e.currentTarget.style.transform = "scale(.96)"}
              onMouseUp={e => e.currentTarget.style.transform = "scale(1)"}
              onTouchStart={e => e.currentTarget.style.transform = "scale(.96)"}
              onTouchEnd={e => e.currentTarget.style.transform = "scale(1)"}
            >
              <div style={{ fontSize: 30, marginBottom: 8 }}>{p.emoji}</div>
              <div style={{ fontSize: 15, fontWeight: 700, color: p.color, lineHeight: 1.2 }}>{p.hi}</div>
              <div style={{ fontSize: 11, color: C.textLight, marginTop: 3 }}>{p.en}</div>
            </button>
          ))}
        </div>

        {/* Daily Tip */}
        <Card style={{ background: C.amberLight, border: `1px solid ${C.amber}30`, marginBottom: 16 }}>
          <div style={{ display: "flex", alignItems: "flex-start", gap: 10 }}>
            <span style={{ fontSize: 22 }}>💡</span>
            <div>
              <div style={{ fontSize: 11, fontWeight: 700, color: C.amber, textTransform: "uppercase", letterSpacing: .6, marginBottom: 4 }}>आज का सुझाव • Daily Tip</div>
              <div style={{ fontSize: 14, fontWeight: 600, color: C.text, lineHeight: 1.5 }}>{tip.hi}</div>
              <div style={{ fontSize: 12, color: C.textLight, marginTop: 4 }}>{tip.en}</div>
            </div>
          </div>
        </Card>

        {/* Event Banner */}
        <Card style={{ background: C.purpleLight, border: `1px solid ${C.purple}25` }}>
          <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
            <span style={{ fontSize: 22 }}>📅</span>
            <div>
              <div style={{ fontSize: 11, fontWeight: 700, color: C.purple, textTransform: "uppercase", letterSpacing: .6 }}>आगामी कार्यक्रम</div>
              <div style={{ fontSize: 14, fontWeight: 600, color: C.text, marginTop: 2 }}>Financial Literacy Workshop</div>
              <div style={{ fontSize: 12, color: C.textLight }}>🗓 [PLACEHOLDER — Add date] • Campus Hall</div>
            </div>
          </div>
        </Card>
      </div>

      {/* SOS Modal */}
      {showSOS && (
        <div onClick={() => setShowSOS(false)} style={{
          position: "fixed", inset: 0, background: "rgba(0,0,0,.6)", zIndex: 100, display: "flex", alignItems: "flex-end"
        }}>
          <div onClick={e => e.stopPropagation()} style={{
            background: C.card, borderRadius: "28px 28px 0 0", padding: "24px 20px 40px", width: "100%",
            animation: "slideIn .3s ease", maxHeight: "85vh", overflowY: "auto"
          }}>
            <div style={{ width: 40, height: 4, background: C.border, borderRadius: 4, margin: "0 auto 20px" }} />
            <div style={{ fontSize: 18, fontWeight: 800, marginBottom: 4 }}>🆘 Emergency Contacts</div>
            <div style={{ fontSize: 13, color: C.textLight, marginBottom: 20 }}>आपातकालीन संपर्क — Tap to call</div>
            {EMERGENCY.map(e => (
              <a key={e.num} href={`tel:${e.num}`} style={{ textDecoration: "none" }}>
                <div style={{
                  display: "flex", alignItems: "center", gap: 14, padding: "14px 16px", marginBottom: 10,
                  background: e.color + "12", border: `1.5px solid ${e.color}30`, borderRadius: 16
                }}>
                  <span style={{ fontSize: 24 }}>{e.icon}</span>
                  <div style={{ flex: 1 }}>
                    <div style={{ fontSize: 14, fontWeight: 700, color: C.text }}>{e.hi}</div>
                    <div style={{ fontSize: 12, color: C.textLight }}>{e.label}</div>
                  </div>
                  <div style={{ fontSize: 17, fontWeight: 800, color: e.color }}>{e.num}</div>
                </div>
              </a>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

function SarkariScreen() {
  const [step, setStep] = useState("menu");
  const [answers, setAnswers] = useState({});
  const [qIdx, setQIdx] = useState(0);
  const [selected, setSelected] = useState(null);
  const [docStatus, setDocStatus] = useState({ aadhaar: null, pan: null, bank: null, ration: null, esic: null, eshram: null });

  const questions = [
    { key: "age", hi: "आपकी आयु?", opts: ["18–30 साल", "31–45 साल", "46–60 साल", "60+ साल"] },
    { key: "gender", hi: "आप?", opts: ["महिला", "पुरुष", "अन्य"] },
    { key: "income", hi: "मासिक आय?", opts: ["₹10,000 से कम", "₹10,000–₹25,000", "₹25,000 से ज़्यादा"] },
    { key: "bpl", hi: "BPL / राशन कार्ड है?", opts: ["हाँ", "नहीं", "पता नहीं"] },
    { key: "children", hi: "आपके बच्चे हैं?", opts: ["हाँ", "नहीं"] },
  ];

  const docKeys = [
    { k: "aadhaar", label: "आधार कार्ड", en: "Aadhaar Card" },
    { k: "pan", label: "PAN कार्ड", en: "PAN Card" },
    { k: "bank", label: "बैंक खाता", en: "Bank Account" },
    { k: "ration", label: "राशन कार्ड", en: "Ration Card" },
    { k: "esic", label: "ESIC कार्ड", en: "ESIC Card" },
    { k: "eshram", label: "e-Shram कार्ड", en: "e-Shram Card" },
  ];

  const statusColors = { "✅ है": C.green, "❌ नहीं है": C.red, "⚠️ एक्सपायर्ड": C.amber };

  const handleQ = (opt) => {
    const newA = { ...answers, [questions[qIdx].key]: opt };
    setAnswers(newA);
    if (qIdx < questions.length - 1) setQIdx(qIdx + 1);
    else setStep("results");
  };

  if (step === "menu") return (
    <div style={{ padding: "0 16px 24px", animation: "fadeUp .4s ease" }}>
      <SectionHeader emoji="🏛️" title="सरकारी सहायता" subtitle="Government Scheme Assistance" color={C.blue} />
      <BigBtn emoji="🔍" label="योजना खोजें" sub="Find schemes you qualify for" color={C.blue} bg={C.blueLight} onClick={() => { setStep("quiz"); setQIdx(0); setAnswers({}); }} />
      <div style={{ height: 12 }} />
      <BigBtn emoji="📋" label="मेरे दस्तावेज़" sub="Document checklist & status" color={C.green} bg={C.greenLight} onClick={() => setStep("docs")} />
      <div style={{ height: 12 }} />
      <BigBtn emoji="🗺️" label="नज़दीकी केंद्र" sub="Jan Seva Kendra near Simrol" color={C.saffron} bg={C.saffronLight} onClick={() => setStep("offices")} />
      <div style={{ height: 12 }} />
      <BigBtn emoji="📖" label="सभी योजनाएं" sub="Browse all schemes" color={C.purple} bg={C.purpleLight} onClick={() => setStep("allschemes")} />
    </div>
  );

  if (step === "quiz") {
    const q = questions[qIdx];
    return (
      <div style={{ padding: "0 16px 24px", animation: "fadeUp .3s ease" }}>
        <button onClick={() => qIdx === 0 ? setStep("menu") : setQIdx(qIdx - 1)} style={{ background: "none", border: "none", color: C.textLight, fontSize: 14, cursor: "pointer", marginBottom: 20 }}>← वापस जाएं</button>
        <div style={{ background: C.blueLight, borderRadius: 16, padding: "8px 14px", marginBottom: 20, display: "inline-block" }}>
          <span style={{ fontSize: 12, color: C.blue, fontWeight: 700 }}>प्रश्न {qIdx + 1} / {questions.length}</span>
        </div>
        <div style={{ fontSize: 22, fontWeight: 800, marginBottom: 24, lineHeight: 1.3 }}>{q.hi}</div>
        <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
          {q.opts.map(o => (
            <button key={o} onClick={() => handleQ(o)} style={{
              background: C.card, border: `1.5px solid ${C.border}`, borderRadius: 16, padding: "16px 20px",
              fontSize: 16, fontWeight: 600, color: C.text, cursor: "pointer", textAlign: "left", transition: "all .12s"
            }}
              onMouseEnter={e => { e.currentTarget.style.borderColor = C.blue; e.currentTarget.style.background = C.blueLight; }}
              onMouseLeave={e => { e.currentTarget.style.borderColor = C.border; e.currentTarget.style.background = C.card; }}
            >{o}</button>
          ))}
        </div>
      </div>
    );
  }

  if (step === "results") return (
    <div style={{ padding: "0 16px 24px", animation: "fadeUp .3s ease" }}>
      <button onClick={() => setStep("menu")} style={{ background: "none", border: "none", color: C.textLight, fontSize: 14, cursor: "pointer", marginBottom: 16 }}>← वापस जाएं</button>
      <div style={{ background: C.greenLight, border: `1px solid ${C.green}30`, borderRadius: 16, padding: "14px 16px", marginBottom: 20 }}>
        <div style={{ fontSize: 15, fontWeight: 700, color: C.green }}>✅ आपके लिए ये योजनाएं मिली!</div>
        <div style={{ fontSize: 13, color: C.textLight }}>You qualify for these schemes</div>
      </div>
      {SCHEMES.map(s => (
        <Card key={s.name} style={{ marginBottom: 12 }} onClick={() => setSelected(s)}>
          <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", gap: 10 }}>
            <div style={{ flex: 1 }}>
              <div style={{ fontSize: 15, fontWeight: 700, color: C.text }}>{s.name}</div>
              <div style={{ fontSize: 13, color: C.textMid, marginTop: 4 }}>{s.desc}</div>
              <div style={{ display: "flex", gap: 6, marginTop: 8, flexWrap: "wrap" }}>
                {s.tags.map(t => <Pill key={t} label={t} color={s.color} bg={s.color + "18"} />)}
              </div>
            </div>
            <span style={{ color: C.textLight, fontSize: 20, flexShrink: 0 }}>›</span>
          </div>
        </Card>
      ))}
      {selected && (
        <div onClick={() => setSelected(null)} style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,.5)", zIndex: 100, display: "flex", alignItems: "flex-end" }}>
          <div onClick={e => e.stopPropagation()} style={{ background: C.card, borderRadius: "28px 28px 0 0", padding: "24px 20px 40px", width: "100%", animation: "slideIn .3s ease" }}>
            <div style={{ width: 40, height: 4, background: C.border, borderRadius: 4, margin: "0 auto 20px" }} />
            <div style={{ fontSize: 20, fontWeight: 800, marginBottom: 6 }}>{selected.name}</div>
            <div style={{ fontSize: 14, color: C.textMid, marginBottom: 16 }}>{selected.desc}</div>
            <div style={{ background: C.saffronLight, borderRadius: 12, padding: 14, marginBottom: 12 }}>
              <div style={{ fontSize: 13, fontWeight: 700, color: C.saffron, marginBottom: 6 }}>📋 ज़रूरी दस्तावेज़</div>
              <div style={{ fontSize: 13, color: C.textMid, lineHeight: 1.6 }}>• आधार कार्ड<br />• बैंक पासबुक<br />• राशन कार्ड (यदि लागू)<br />• पासपोर्ट साइज़ फोटो</div>
            </div>
            <div style={{ background: C.blueLight, borderRadius: 12, padding: 14, marginBottom: 16 }}>
              <div style={{ fontSize: 13, fontWeight: 700, color: C.blue, marginBottom: 6 }}>🗺️ कहाँ जाएं?</div>
              <div style={{ fontSize: 13, color: C.textMid, lineHeight: 1.6 }}>Jan Seva Kendra, Simrol या नज़दीकी CSC<br />[PLACEHOLDER — add exact address]</div>
            </div>
            <button onClick={() => setSelected(null)} style={{ width: "100%", background: C.saffron, color: "#fff", border: "none", borderRadius: 14, padding: "14px", fontSize: 15, fontWeight: 700, cursor: "pointer" }}>समझ गया / Got it</button>
          </div>
        </div>
      )}
    </div>
  );

  if (step === "docs") return (
    <div style={{ padding: "0 16px 24px", animation: "fadeUp .3s ease" }}>
      <button onClick={() => setStep("menu")} style={{ background: "none", border: "none", color: C.textLight, fontSize: 14, cursor: "pointer", marginBottom: 16 }}>← वापस जाएं</button>
      <SectionHeader emoji="📋" title="मेरे दस्तावेज़" subtitle="Document Checklist" color={C.green} />
      {docKeys.map(d => (
        <Card key={d.k} style={{ marginBottom: 10 }}>
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 12 }}>
            <div>
              <div style={{ fontSize: 15, fontWeight: 700 }}>{d.label}</div>
              <div style={{ fontSize: 12, color: C.textLight }}>{d.en}</div>
            </div>
            <div style={{ display: "flex", gap: 6 }}>
              {["✅ है", "❌ नहीं है", "⚠️ एक्सपायर्ड"].map(s => (
                <button key={s} onClick={() => setDocStatus(p => ({ ...p, [d.k]: s }))} style={{
                  background: docStatus[d.k] === s ? (statusColors[s] + "20") : C.bg,
                  border: `1px solid ${docStatus[d.k] === s ? statusColors[s] : C.border}`,
                  borderRadius: 8, padding: "4px 6px", fontSize: 11, fontWeight: 600,
                  color: docStatus[d.k] === s ? statusColors[s] : C.textLight, cursor: "pointer"
                }}>{s}</button>
              ))}
            </div>
          </div>
        </Card>
      ))}
    </div>
  );

  if (step === "offices") return (
    <div style={{ padding: "0 16px 24px", animation: "fadeUp .3s ease" }}>
      <button onClick={() => setStep("menu")} style={{ background: "none", border: "none", color: C.textLight, fontSize: 14, cursor: "pointer", marginBottom: 16 }}>← वापस जाएं</button>
      <SectionHeader emoji="🗺️" title="नज़दीकी सरकारी केंद्र" subtitle="Nearest offices from IIM Indore Simrol" color={C.saffron} />
      {[
        { name: "Jan Seva Kendra, Simrol", type: "All scheme applications", dist: "~3 km from campus", route: "Auto from main gate", placeholder: true },
        { name: "CSC Center, Simrol", type: "DigiLocker, certificates, Aadhaar", dist: "~4 km", route: "Auto / iBus", placeholder: true },
        { name: "Labour Office, Indore", type: "Labour complaints, ESIC", dist: "~28 km", route: "iBus to Vijay Nagar + auto", placeholder: false },
        { name: "ESIC Hospital, Rau", type: "Free treatment with ESIC card", dist: "~15 km from campus", route: "Auto / iBus Route 1", placeholder: false },
      ].map(o => (
        <Card key={o.name} style={{ marginBottom: 12 }}>
          <div style={{ fontSize: 15, fontWeight: 700 }}>{o.name}</div>
          <div style={{ fontSize: 13, color: C.textMid, marginTop: 4 }}>{o.type}</div>
          <div style={{ display: "flex", gap: 16, marginTop: 10, flexWrap: "wrap" }}>
            <span style={{ fontSize: 12, color: C.textLight }}>📍 {o.dist}</span>
            <span style={{ fontSize: 12, color: C.textLight }}>🚌 {o.route}</span>
          </div>
          {o.placeholder && <div style={{ fontSize: 11, color: C.amber, marginTop: 6 }}>⚠️ [PLACEHOLDER — verify address & timing]</div>}
        </Card>
      ))}
    </div>
  );

  if (step === "allschemes") return (
    <div style={{ padding: "0 16px 24px", animation: "fadeUp .3s ease" }}>
      <button onClick={() => setStep("menu")} style={{ background: "none", border: "none", color: C.textLight, fontSize: 14, cursor: "pointer", marginBottom: 16 }}>← वापस जाएं</button>
      <SectionHeader emoji="📖" title="सभी योजनाएं" subtitle="All available schemes" color={C.purple} />
      {SCHEMES.map(s => (
        <Card key={s.name} style={{ marginBottom: 12 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 8 }}>
            <div style={{ width: 10, height: 10, borderRadius: "50%", background: s.color, flexShrink: 0 }} />
            <div style={{ fontSize: 15, fontWeight: 700 }}>{s.name}</div>
          </div>
          <div style={{ fontSize: 13, color: C.textMid }}>{s.desc}</div>
          <div style={{ display: "flex", gap: 6, marginTop: 8, flexWrap: "wrap" }}>
            {s.tags.map(t => <Pill key={t} label={t} color={s.color} bg={s.color + "18"} />)}
          </div>
        </Card>
      ))}
    </div>
  );

  return null;
}

function PaisaScreen() {
  const [step, setStep] = useState("menu");
  const [quizIdx, setQuizIdx] = useState(0);
  const [quizScore, setQuizScore] = useState(0);
  const [quizDone, setQuizDone] = useState(false);
  const [quizAns, setQuizAns] = useState(null);
  const [emi, setEmi] = useState({ principal: 50000, rate: 12, tenure: 24 });
  const [expenses, setExpenses] = useState({ kiryana: 3000, bijli: 800, padhai: 1000, medical: 500, emi: 2000 });
  const [income, setIncome] = useState(15000);

  const emiCalc = () => {
    const r = emi.rate / 12 / 100;
    const n = emi.tenure;
    return Math.round((emi.principal * r * Math.pow(1 + r, n)) / (Math.pow(1 + r, n) - 1));
  };

  const totalExp = Object.values(expenses).reduce((a, b) => a + Number(b), 0);
  const savings = income - totalExp;

  const handleQuiz = (ans) => {
    const q = SCAM_QUIZ[quizIdx];
    setQuizAns({ ans, correct: q.answer, explain: q.explain });
    if (ans === q.answer) setQuizScore(s => s + 1);
  };

  const nextQuiz = () => {
    setQuizAns(null);
    if (quizIdx < SCAM_QUIZ.length - 1) setQuizIdx(i => i + 1);
    else setQuizDone(true);
  };

  const LESSONS = [
    { emoji: "🏦", title: "Emergency Fund क्या होता है?", body: "कम से कम 3 महीने की salary बचाकर रखें। अचानक बीमारी या नौकरी जाने पर काम आती है।" },
    { emoji: "📮", title: "Post Office RD कैसे खोलें?", body: "₹100/माह से शुरू। नज़दीकी post office जाएं, Aadhaar + photo लेकर। सरकारी गारंटी।" },
    { emoji: "⚠️", title: "Loan trap से कैसे बचें?", body: "Private app से loan मत लें। Post office, bank, या cooperative society से लें। Interest rate ज़रूर पूछें।" },
    { emoji: "📱", title: "UPI safely कैसे use करें?", body: "किसी को UPI PIN मत बताएं। अनजान request approve मत करें। केवल trusted apps use करें।" },
  ];

  if (step === "menu") return (
    <div style={{ padding: "0 16px 24px", animation: "fadeUp .4s ease" }}>
      <SectionHeader emoji="💰" title="पैसा समझो" subtitle="Financial Literacy & Safety" color={C.green} />
      <BigBtn emoji="🎯" label="ASLI या NAKLI?" sub="UPI scam awareness quiz" color={C.red} bg={C.redLight} onClick={() => { setStep("quiz"); setQuizIdx(0); setQuizScore(0); setQuizDone(false); setQuizAns(null); }} />
      <div style={{ height: 12 }} />
      <BigBtn emoji="🧾" label="Salary Slip समझाएं" sub="Understand your payslip" color={C.green} bg={C.greenLight} onClick={() => setStep("salary")} />
      <div style={{ height: 12 }} />
      <BigBtn emoji="🔢" label="Calculator" sub="EMI, savings, expense planner" color={C.blue} bg={C.blueLight} onClick={() => setStep("calc")} />
      <div style={{ height: 12 }} />
      <BigBtn emoji="📚" label="Savings Corner" sub="Short money lessons in Hindi" color={C.amber} bg={C.amberLight} onClick={() => setStep("lessons")} />
    </div>
  );

  if (step === "quiz") {
    if (quizDone) return (
      <div style={{ padding: "0 16px 24px", animation: "fadeUp .3s ease" }}>
        <button onClick={() => setStep("menu")} style={{ background: "none", border: "none", color: C.textLight, fontSize: 14, cursor: "pointer", marginBottom: 20 }}>← वापस जाएं</button>
        <div style={{ textAlign: "center", padding: "32px 20px" }}>
          <div style={{ fontSize: 64, marginBottom: 16 }}>{quizScore >= 3 ? "🏆" : "💪"}</div>
          <div style={{ fontSize: 24, fontWeight: 800, marginBottom: 8 }}>आपका score: {quizScore}/{SCAM_QUIZ.length}</div>
          <div style={{ fontSize: 15, color: C.textMid, lineHeight: 1.6, marginBottom: 24 }}>
            {quizScore === SCAM_QUIZ.length ? "बढ़िया! आप UPI scam से पूरी तरह सुरक्षित हैं।" : "थोड़ी और जानकारी से आप और safe रह सकते हैं।"}
          </div>
          <button onClick={() => { setQuizIdx(0); setQuizScore(0); setQuizDone(false); setQuizAns(null); }} style={{ background: C.green, color: "#fff", border: "none", borderRadius: 14, padding: "14px 32px", fontSize: 15, fontWeight: 700, cursor: "pointer" }}>फिर से खेलें</button>
        </div>
      </div>
    );

    const q = SCAM_QUIZ[quizIdx];
    return (
      <div style={{ padding: "0 16px 24px", animation: "fadeUp .3s ease" }}>
        <button onClick={() => setStep("menu")} style={{ background: "none", border: "none", color: C.textLight, fontSize: 14, cursor: "pointer", marginBottom: 16 }}>← वापस जाएं</button>
        <div style={{ background: C.redLight, borderRadius: 14, padding: "8px 14px", marginBottom: 20, display: "inline-block" }}>
          <span style={{ fontSize: 12, color: C.red, fontWeight: 700 }}>प्रश्न {quizIdx + 1}/{SCAM_QUIZ.length} • Score: {quizScore}</span>
        </div>
        <div style={{ textAlign: "center", fontSize: 48, marginBottom: 16 }}>{q.img}</div>
        <Card style={{ marginBottom: 20, background: C.saffronLight }}>
          <div style={{ fontSize: 11, fontWeight: 700, color: C.saffron, marginBottom: 8 }}>यह situation देखें:</div>
          <div style={{ fontSize: 15, color: C.text, lineHeight: 1.6, fontWeight: 500 }}>{q.scenario}</div>
        </Card>
        {!quizAns ? (
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
            <button onClick={() => handleQuiz(true)} style={{ background: C.greenLight, border: `2px solid ${C.green}40`, borderRadius: 16, padding: "18px", fontSize: 15, fontWeight: 700, color: C.green, cursor: "pointer" }}>✅ असली है</button>
            <button onClick={() => handleQuiz(false)} style={{ background: C.redLight, border: `2px solid ${C.red}40`, borderRadius: 16, padding: "18px", fontSize: 15, fontWeight: 700, color: C.red, cursor: "pointer" }}>❌ नकली है</button>
          </div>
        ) : (
          <div>
            <Card style={{ background: quizAns.ans === quizAns.correct ? C.greenLight : C.redLight, border: `1.5px solid ${quizAns.ans === quizAns.correct ? C.green : C.red}40`, marginBottom: 16 }}>
              <div style={{ fontSize: 16, fontWeight: 800, color: quizAns.ans === quizAns.correct ? C.green : C.red, marginBottom: 8 }}>
                {quizAns.ans === quizAns.correct ? "✅ सही जवाब!" : "❌ गलत जवाब"}
              </div>
              <div style={{ fontSize: 14, color: C.text, lineHeight: 1.6 }}>{quizAns.explain}</div>
            </Card>
            <button onClick={nextQuiz} style={{ width: "100%", background: C.saffron, color: "#fff", border: "none", borderRadius: 14, padding: "14px", fontSize: 15, fontWeight: 700, cursor: "pointer" }}>
              {quizIdx < SCAM_QUIZ.length - 1 ? "अगला सवाल →" : "Result देखें"}
            </button>
          </div>
        )}
      </div>
    );
  }

  if (step === "salary") return (
    <div style={{ padding: "0 16px 24px", animation: "fadeUp .3s ease" }}>
      <button onClick={() => setStep("menu")} style={{ background: "none", border: "none", color: C.textLight, fontSize: 14, cursor: "pointer", marginBottom: 16 }}>← वापस जाएं</button>
      <SectionHeader emoji="🧾" title="Salary Slip समझाएं" subtitle="Sample payslip explained in Hindi" color={C.green} />
      <Card style={{ marginBottom: 16 }}>
        <div style={{ fontSize: 14, fontWeight: 800, marginBottom: 12, paddingBottom: 10, borderBottom: `1px solid ${C.border}` }}>📄 Sample Salary Slip — [PLACEHOLDER: Add real slip photo upload]</div>
        {[
          { label: "Basic Salary", hi: "मूल वेतन", amount: "₹12,000", color: C.green, explain: "यह आपकी असली salary है जो तय होती है।" },
          { label: "HRA", hi: "मकान भत्ता", amount: "+₹1,500", color: C.blue, explain: "घर के किराए के लिए मिलने वाला भत्ता।" },
          { label: "PF Deduction", hi: "PF कटौती", amount: "-₹1,440", color: C.red, explain: "Basic का 12% — आपके retirement के लिए बचता है। EPFO में जमा होता है।" },
          { label: "ESIC Deduction", hi: "ESIC कटौती", amount: "-₹165", color: C.red, explain: "Gross का 0.75% — आपको और परिवार को free इलाज मिलता है।" },
          { label: "TDS", hi: "आयकर कटौती", amount: "-₹0", color: C.textLight, explain: "₹2.5 लाख सालाना से कम income पर TDS नहीं।" },
        ].map(r => (
          <div key={r.label} style={{ padding: "12px 0", borderBottom: `1px solid ${C.border}` }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 4 }}>
              <div>
                <span style={{ fontSize: 14, fontWeight: 700 }}>{r.hi}</span>
                <span style={{ fontSize: 12, color: C.textLight, marginLeft: 8 }}>{r.label}</span>
              </div>
              <span style={{ fontSize: 15, fontWeight: 700, color: r.color }}>{r.amount}</span>
            </div>
            <div style={{ fontSize: 12, color: C.textMid, lineHeight: 1.5 }}>{r.explain}</div>
          </div>
        ))}
        <div style={{ display: "flex", justifyContent: "space-between", marginTop: 12, padding: "12px 0", background: C.greenLight, borderRadius: 10, paddingLeft: 12, paddingRight: 12 }}>
          <span style={{ fontSize: 16, fontWeight: 800 }}>Net Salary (हाथ में)</span>
          <span style={{ fontSize: 18, fontWeight: 800, color: C.green }}>₹11,895</span>
        </div>
      </Card>
    </div>
  );

  if (step === "calc") return (
    <div style={{ padding: "0 16px 24px", animation: "fadeUp .3s ease" }}>
      <button onClick={() => setStep("menu")} style={{ background: "none", border: "none", color: C.textLight, fontSize: 14, cursor: "pointer", marginBottom: 16 }}>← वापस जाएं</button>
      <SectionHeader emoji="🔢" title="Financial Calculator" subtitle="EMI & Expense Planner" color={C.blue} />
      <Card style={{ marginBottom: 16 }}>
        <div style={{ fontSize: 15, fontWeight: 700, marginBottom: 14 }}>📊 EMI Calculator</div>
        {[
          { label: "Loan Amount (₹)", key: "principal", min: 5000, max: 500000, step: 1000 },
          { label: "Interest Rate (%/year)", key: "rate", min: 6, max: 36, step: 0.5 },
          { label: "Tenure (months)", key: "tenure", min: 6, max: 60, step: 1 },
        ].map(f => (
          <div key={f.key} style={{ marginBottom: 14 }}>
            <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 6 }}>
              <span style={{ fontSize: 13, color: C.textMid }}>{f.label}</span>
              <span style={{ fontSize: 14, fontWeight: 700, color: C.blue }}>
                {f.key === "principal" ? "₹" + emi[f.key].toLocaleString("en-IN") : emi[f.key] + (f.key === "rate" ? "%" : " माह")}
              </span>
            </div>
            <input type="range" min={f.min} max={f.max} step={f.step} value={emi[f.key]}
              onChange={e => setEmi(p => ({ ...p, [f.key]: Number(e.target.value) }))}
              style={{ width: "100%", accentColor: C.blue }} />
          </div>
        ))}
        <div style={{ background: C.blueLight, borderRadius: 12, padding: "14px 16px", textAlign: "center" }}>
          <div style={{ fontSize: 13, color: C.textLight }}>मासिक EMI बनेगी</div>
          <div style={{ fontSize: 28, fontWeight: 800, color: C.blue }}>₹{emiCalc().toLocaleString("en-IN")}</div>
          <div style={{ fontSize: 12, color: C.textLight }}>Total payback: ₹{(emiCalc() * emi.tenure).toLocaleString("en-IN")}</div>
        </div>
      </Card>
      <Card>
        <div style={{ fontSize: 15, fontWeight: 700, marginBottom: 14 }}>📅 Monthly Expense Planner</div>
        <div style={{ marginBottom: 12 }}>
          <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 6 }}>
            <span style={{ fontSize: 13, color: C.textMid }}>मासिक आय (Income)</span>
            <span style={{ fontSize: 14, fontWeight: 700, color: C.green }}>₹{income.toLocaleString("en-IN")}</span>
          </div>
          <input type="range" min={5000} max={50000} step={500} value={income}
            onChange={e => setIncome(Number(e.target.value))} style={{ width: "100%", accentColor: C.green }} />
        </div>
        {Object.entries(expenses).map(([k, v]) => {
          const labels = { kiryana: "🛒 किराना", bijli: "💡 बिजली/पानी", padhai: "📚 बच्चों की पढ़ाई", medical: "💊 दवाई/इलाज", emi: "🏦 EMI/क़र्ज़" };
          return (
            <div key={k} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 8 }}>
              <span style={{ fontSize: 13, color: C.textMid }}>{labels[k]}</span>
              <span style={{ fontSize: 13, fontWeight: 700 }}>₹{v}</span>
            </div>
          );
        })}
        <div style={{ height: 1, background: C.border, margin: "12px 0" }} />
        <div style={{ display: "flex", justifyContent: "space-between" }}>
          <span style={{ fontSize: 14, fontWeight: 700 }}>बचत (Savings)</span>
          <span style={{ fontSize: 16, fontWeight: 800, color: savings >= 0 ? C.green : C.red }}>
            {savings >= 0 ? "+" : ""}₹{savings.toLocaleString("en-IN")}
          </span>
        </div>
      </Card>
    </div>
  );

  if (step === "lessons") return (
    <div style={{ padding: "0 16px 24px", animation: "fadeUp .3s ease" }}>
      <button onClick={() => setStep("menu")} style={{ background: "none", border: "none", color: C.textLight, fontSize: 14, cursor: "pointer", marginBottom: 16 }}>← वापस जाएं</button>
      <SectionHeader emoji="📚" title="Savings Corner" subtitle="Short money lessons in Hindi" color={C.amber} />
      {LESSONS.map((l, i) => (
        <Card key={i} style={{ marginBottom: 12 }}>
          <div style={{ display: "flex", gap: 12, alignItems: "flex-start" }}>
            <span style={{ fontSize: 28 }}>{l.emoji}</span>
            <div>
              <div style={{ fontSize: 15, fontWeight: 700, marginBottom: 6 }}>{l.title}</div>
              <div style={{ fontSize: 14, color: C.textMid, lineHeight: 1.6 }}>{l.body}</div>
            </div>
          </div>
        </Card>
      ))}
      <Card style={{ background: C.amberLight, border: `1px solid ${C.amber}30` }}>
        <div style={{ fontSize: 14, fontWeight: 700, marginBottom: 6 }}>🎬 2-Minute Videos</div>
        {["PF kaise withdraw karein?", "Post office mein paise kaise bachayein?", "Salary slip kaise padhen?"].map(v => (
          <div key={v} style={{ padding: "10px 0", borderBottom: `1px solid ${C.amber}20`, display: "flex", alignItems: "center", gap: 10 }}>
            <span style={{ fontSize: 20 }}>▶️</span>
            <div>
              <div style={{ fontSize: 13, fontWeight: 600 }}>{v}</div>
              <div style={{ fontSize: 11, color: C.amber }}>[PLACEHOLDER — Video coming soon]</div>
            </div>
          </div>
        ))}
      </Card>
    </div>
  );

  return null;
}

function SehatScreen() {
  const [step, setStep] = useState("menu");
  const [moodDone, setMoodDone] = useState(false);
  const [breathPhase, setBreathPhase] = useState("ready");
  const [breathCount, setBreathCount] = useState(0);
  const [chatMsg, setChatMsg] = useState("");
  const [chatHistory, setChatHistory] = useState([{ from: "bot", text: "Namaste 🙏 यहाँ आप बिना डर के बात कर सकते हैं। आज कैसा महसूस हो रहा है?" }]);
  const chatRef = useRef(null);
  const breathRef = useRef(null);

  useEffect(() => { if (chatRef.current) chatRef.current.scrollTop = chatRef.current.scrollHeight; }, [chatHistory]);

  const startBreath = () => {
    setBreathPhase("in"); setBreathCount(0);
    const cycle = () => {
      setBreathPhase("in");
      setTimeout(() => { setBreathPhase("hold"); }, 4000);
      setTimeout(() => { setBreathPhase("out"); }, 11000);
      setTimeout(() => { setBreathCount(c => c + 1); }, 19000);
    };
    cycle();
    breathRef.current = setInterval(cycle, 19000);
  };

  useEffect(() => { return () => { if (breathRef.current) clearInterval(breathRef.current); }; }, []);

  const stopBreath = () => { clearInterval(breathRef.current); setBreathPhase("ready"); setBreathCount(0); };

  const sendChat = () => {
    if (!chatMsg.trim()) return;
    setChatHistory(h => [...h, { from: "user", text: chatMsg }]);
    setChatMsg("");
    setTimeout(() => {
      setChatHistory(h => [...h, { from: "bot", text: "आपकी बात सुन ली। 🙏 SAHAARA volunteer जल्द संपर्क करेगा। आप अकेले नहीं हैं।" }]);
    }, 1200);
  };

  const WOMEN_HEALTH = [
    { emoji: "🥗", title: "Poshan (पोषण)", body: "हरी सब्ज़ियां, दाल, और दूध रोज़ खाएं। iron से भरपूर खाना जैसे पालक, चुकंदर खाएं।" },
    { emoji: "🩺", title: "Mahvari Swasthya", body: "दर्द, irregular periods, या ज़्यादा bleeding हो तो campus medical centre ज़रूर जाएं।" },
    { emoji: "💊", title: "Anemia Prevention", body: "थकान, चक्कर, सांस फूलना — ये anemia के लक्षण हो सकते हैं। IFA tablets free में मिलती हैं।" },
    { emoji: "😴", title: "Neend aur Stress", body: "रोज़ 7-8 घंटे की नींद लें। सोने से पहले फ़ोन बंद करें। गहरी सांस लें।" },
  ];

  const HEALTH_TIPS = [
    { emoji: "💧", tip: "रोज़ 8-10 गिलास पानी पिएं — गर्मियों में और ज़्यादा।" },
    { emoji: "🌙", tip: "रात में 7-8 घंटे की नींद लें। यह आपके स्वास्थ्य के लिए सबसे ज़रूरी है।" },
    { emoji: "🪑", tip: "लंबे समय तक खड़े रहने पर हर घंटे 5 मिनट बैठें।" },
    { emoji: "🍱", tip: "ORS (oral rehydration salts) घर पर तैयार रखें — 1 लीटर पानी, 6 चम्मच चीनी, आधा चम्मच नमक।" },
  ];

  if (step === "menu") return (
    <div style={{ padding: "0 16px 24px", animation: "fadeUp .4s ease" }}>
      <SectionHeader emoji="❤️" title="सेहत की बात" subtitle="Health & Wellbeing" color={C.red} />
      <BigBtn emoji="😊" label="Aaj Kaisa Lag Raha Hai?" sub="Anonymous weekly mood check-in" color={C.saffron} bg={C.saffronLight} onClick={() => { setStep("mood"); setMoodDone(false); }} />
      <div style={{ height: 12 }} />
      <BigBtn emoji="💬" label="Safe Talk" sub="Anonymous chat — no judgment" color={C.blue} bg={C.blueLight} onClick={() => setStep("chat")} />
      <div style={{ height: 12 }} />
      <BigBtn emoji="🌬️" label="थकान मिटाएं" sub="Guided breathing & calm tools" color={C.green} bg={C.greenLight} onClick={() => setStep("breathe")} />
      <div style={{ height: 12 }} />
      <BigBtn emoji="🌸" label="Women's Health Corner" sub="Poshan, sehat, stress" color={C.purple} bg={C.purpleLight} onClick={() => setStep("women")} />
      <div style={{ height: 12 }} />
      <BigBtn emoji="🙌" label="Shukriya Wall" sub="Worker appreciation & recognition" color={C.amber} bg={C.amberLight} onClick={() => setStep("shukriya")} />
      <div style={{ height: 12 }} />
      <BigBtn emoji="🏥" label="Campus Health Resources" sub="Medical centre & hospitals" color={C.red} bg={C.redLight} onClick={() => setStep("health")} />
    </div>
  );

  if (step === "mood") {
    if (moodDone) return (
      <div style={{ padding: "0 16px 24px", animation: "fadeUp .3s ease" }}>
        <div style={{ textAlign: "center", padding: "60px 20px" }}>
          <div style={{ fontSize: 60, marginBottom: 20 }}>🙏</div>
          <div style={{ fontSize: 22, fontWeight: 800, marginBottom: 10 }}>Shukriya!</div>
          <div style={{ fontSize: 16, color: C.textMid, lineHeight: 1.7, marginBottom: 24 }}>आपकी बात सुन ली गई।<br /><strong>आप अकेले नहीं हैं।</strong></div>
          <button onClick={() => setStep("menu")} style={{ background: C.saffron, color: "#fff", border: "none", borderRadius: 14, padding: "14px 32px", fontSize: 15, fontWeight: 700, cursor: "pointer" }}>वापस जाएं</button>
        </div>
      </div>
    );
    return (
      <div style={{ padding: "0 16px 24px", animation: "fadeUp .3s ease" }}>
        <button onClick={() => setStep("menu")} style={{ background: "none", border: "none", color: C.textLight, fontSize: 14, cursor: "pointer", marginBottom: 20 }}>← वापस जाएं</button>
        <div style={{ textAlign: "center", marginBottom: 28 }}>
          <div style={{ fontSize: 20, fontWeight: 800, marginBottom: 6 }}>आज कैसा feel हो रहा है?</div>
          <div style={{ fontSize: 13, color: C.textLight }}>यह 100% anonymous है • completely private</div>
        </div>
        <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
          {MOODS.map(m => (
            <button key={m.val} onClick={() => setMoodDone(true)} style={{
              background: m.color + "12", border: `1.5px solid ${m.color}30`, borderRadius: 18,
              padding: "16px 20px", display: "flex", alignItems: "center", gap: 16, cursor: "pointer"
            }}>
              <span style={{ fontSize: 36 }}>{m.emoji}</span>
              <div style={{ textAlign: "left" }}>
                <div style={{ fontSize: 16, fontWeight: 700, color: m.color }}>{m.hi}</div>
                <div style={{ fontSize: 13, color: C.textLight }}>{m.en}</div>
              </div>
            </button>
          ))}
        </div>
      </div>
    );
  }

  if (step === "chat") return (
    <div style={{ padding: "0 0 24px", animation: "fadeUp .3s ease", display: "flex", flexDirection: "column", height: "calc(100vh - 160px)" }}>
      <div style={{ padding: "0 16px 12px" }}>
        <button onClick={() => setStep("menu")} style={{ background: "none", border: "none", color: C.textLight, fontSize: 14, cursor: "pointer", marginBottom: 12 }}>← वापस जाएं</button>
        <div style={{ display: "flex", alignItems: "center", gap: 10, padding: "10px 14px", background: C.blueLight, borderRadius: 14 }}>
          <div style={{ width: 10, height: 10, background: C.green, borderRadius: "50%", animation: "pulse 2s infinite" }} />
          <span style={{ fontSize: 13, color: C.blue, fontWeight: 600 }}>SAHAARA volunteer online • 100% anonymous</span>
        </div>
      </div>
      <div ref={chatRef} style={{ flex: 1, overflowY: "auto", padding: "0 16px", display: "flex", flexDirection: "column", gap: 10 }}>
        {chatHistory.map((m, i) => (
          <div key={i} style={{ display: "flex", justifyContent: m.from === "user" ? "flex-end" : "flex-start" }}>
            <div style={{
              maxWidth: "78%", background: m.from === "user" ? C.saffron : C.card,
              color: m.from === "user" ? "#fff" : C.text,
              border: m.from === "bot" ? `1px solid ${C.border}` : "none",
              borderRadius: m.from === "user" ? "18px 18px 4px 18px" : "18px 18px 18px 4px",
              padding: "12px 14px", fontSize: 14, lineHeight: 1.5
            }}>{m.text}</div>
          </div>
        ))}
      </div>
      <div style={{ padding: "12px 16px 0", display: "flex", gap: 10 }}>
        <input value={chatMsg} onChange={e => setChatMsg(e.target.value)}
          onKeyDown={e => e.key === "Enter" && sendChat()}
          placeholder="अपनी बात लिखें... (Type your message)"
          style={{ flex: 1, border: `1.5px solid ${C.border}`, borderRadius: 14, padding: "12px 16px", fontSize: 14, outline: "none", fontFamily: "inherit" }} />
        <button onClick={sendChat} style={{ background: C.saffron, border: "none", borderRadius: 14, width: 48, height: 48, fontSize: 20, cursor: "pointer" }}>→</button>
      </div>
    </div>
  );

  if (step === "breathe") {
    const phaseText = { ready: { hi: "शुरू करें", en: "Press start", color: C.textLight }, in: { hi: "सांस लें", en: "Breathe IN — 4 sec", color: C.blue }, hold: { hi: "रोकें", en: "HOLD — 7 sec", color: C.amber }, out: { hi: "छोड़ें", en: "Breathe OUT — 8 sec", color: C.green } };
    const ph = phaseText[breathPhase];
    const circleSize = breathPhase === "in" ? 200 : breathPhase === "hold" ? 200 : 100;
    return (
      <div style={{ padding: "0 16px 24px", animation: "fadeUp .3s ease" }}>
        <button onClick={() => { setStep("menu"); stopBreath(); }} style={{ background: "none", border: "none", color: C.textLight, fontSize: 14, cursor: "pointer", marginBottom: 20 }}>← वापस जाएं</button>
        <SectionHeader emoji="🌬️" title="थकान मिटाएं" subtitle="4-7-8 Breathing Exercise" color={C.green} />
        <div style={{ display: "flex", flexDirection: "column", alignItems: "center", padding: "20px 0" }}>
          <div style={{
            width: circleSize, height: circleSize, borderRadius: "50%", background: ph.color + "20",
            border: `3px solid ${ph.color}`, display: "flex", alignItems: "center", justifyContent: "center",
            transition: "all 2s ease", marginBottom: 24
          }}>
            <div style={{ textAlign: "center" }}>
              <div style={{ fontSize: 22, fontWeight: 800, color: ph.color }}>{ph.hi}</div>
              <div style={{ fontSize: 13, color: C.textLight, marginTop: 4 }}>{ph.en}</div>
            </div>
          </div>
          {breathPhase !== "ready" && <div style={{ fontSize: 14, color: C.textLight, marginBottom: 20 }}>Cycle {breathCount + 1} of 4</div>}
          <button onClick={breathPhase === "ready" ? startBreath : stopBreath} style={{
            background: breathPhase === "ready" ? C.green : C.red, color: "#fff",
            border: "none", borderRadius: 14, padding: "14px 32px", fontSize: 15, fontWeight: 700, cursor: "pointer"
          }}>{breathPhase === "ready" ? "शुरू करें • Start" : "रुकें • Stop"}</button>
          <div style={{ marginTop: 24, textAlign: "center" }}>
            <div style={{ fontSize: 13, color: C.textLight, lineHeight: 1.8 }}>
              4 सेकंड सांस लें → 7 सेकंड रोकें → 8 सेकंड छोड़ें<br />
              <span style={{ fontSize: 12 }}>Breathe in 4s → Hold 7s → Breathe out 8s</span>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (step === "women") return (
    <div style={{ padding: "0 16px 24px", animation: "fadeUp .3s ease" }}>
      <button onClick={() => setStep("menu")} style={{ background: "none", border: "none", color: C.textLight, fontSize: 14, cursor: "pointer", marginBottom: 16 }}>← वापस जाएं</button>
      <SectionHeader emoji="🌸" title="Women's Health Corner" subtitle="महिलाओं के लिए" color={C.purple} />
      {WOMEN_HEALTH.map((w, i) => (
        <Card key={i} style={{ marginBottom: 12 }}>
          <div style={{ display: "flex", gap: 12, alignItems: "flex-start" }}>
            <span style={{ fontSize: 28 }}>{w.emoji}</span>
            <div>
              <div style={{ fontSize: 15, fontWeight: 700, marginBottom: 6 }}>{w.title}</div>
              <div style={{ fontSize: 14, color: C.textMid, lineHeight: 1.6 }}>{w.body}</div>
            </div>
          </div>
        </Card>
      ))}
      <Card style={{ background: C.purpleLight, border: `1px solid ${C.purple}25` }}>
        <div style={{ fontSize: 13, fontWeight: 700, color: C.purple, marginBottom: 4 }}>🔊 Audio Support</div>
        <div style={{ fontSize: 13, color: C.textMid }}>[PLACEHOLDER — Add Hindi audio recordings by a doctor or health worker]</div>
      </Card>
    </div>
  );

  if (step === "shukriya") return (
    <div style={{ padding: "0 16px 24px", animation: "fadeUp .3s ease" }}>
      <button onClick={() => setStep("menu")} style={{ background: "none", border: "none", color: C.textLight, fontSize: 14, cursor: "pointer", marginBottom: 16 }}>← वापस जाएं</button>
      <SectionHeader emoji="🙌" title="Shukriya Wall" subtitle="Worker Appreciation & Recognition" color={C.amber} />
      <Card style={{ background: C.amberLight, border: `1px solid ${C.amber}30`, marginBottom: 16 }}>
        <div style={{ fontSize: 15, fontWeight: 700, marginBottom: 8 }}>🎉 आज का Appreciation</div>
        <div style={{ fontSize: 14, color: C.textMid, lineHeight: 1.6 }}>किसी ने आज Mess Team का काम appreciate किया! 💛<br /><span style={{ fontSize: 13, fontStyle: "italic" }}>"Someone appreciated your work today."</span></div>
      </Card>
      {[
        { role: "🍽️ Mess Team", msg: "Khana bahut accha tha aaj!", date: "Aaj" },
        { role: "🧹 Housekeeping", msg: "Campus itna saaf rakhtey hain, shukriya!", date: "Kal" },
        { role: "🛡️ Security Team", msg: "Hamesha sahi time pe duty — respect!", date: "2 din pehle" },
      ].map((c, i) => (
        <Card key={i} style={{ marginBottom: 10 }}>
          <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 6 }}>
            <span style={{ fontSize: 14, fontWeight: 700 }}>{c.role}</span>
            <span style={{ fontSize: 12, color: C.textLight }}>{c.date}</span>
          </div>
          <div style={{ fontSize: 13, color: C.textMid, fontStyle: "italic" }}>"{c.msg}"</div>
        </Card>
      ))}
      <Card style={{ marginBottom: 10 }}>
        <div style={{ fontSize: 14, fontWeight: 700, marginBottom: 6 }}>🎂 Birthdays this week</div>
        <div style={{ fontSize: 13, color: C.textMid }}>[PLACEHOLDER — Add worker birthday list with permission]</div>
      </Card>
    </div>
  );

  if (step === "health") return (
    <div style={{ padding: "0 16px 24px", animation: "fadeUp .3s ease" }}>
      <button onClick={() => setStep("menu")} style={{ background: "none", border: "none", color: C.textLight, fontSize: 14, cursor: "pointer", marginBottom: 16 }}>← वापस जाएं</button>
      <SectionHeader emoji="🏥" title="Campus Health Resources" subtitle="Medical help near IIM Indore" color={C.red} />
      {[
        { name: "IIM Indore Medical Centre", sub: "On-campus", timing: "[PLACEHOLDER — Add timing]", note: "Free for campus staff", color: C.green },
        { name: "ESIC Hospital, Rau", sub: "~15 km from campus", timing: "Mon–Sat, 8am–2pm", note: "Free with ESIC card", color: C.blue },
        { name: "MY Hospital, Indore", sub: "~28 km", timing: "24x7 Emergency", note: "Government hospital — free OPD", color: C.saffron },
        { name: "Bombay Hospital, Indore", sub: "~26 km", timing: "24x7", note: "Private — paid", color: C.textLight },
      ].map(h => (
        <Card key={h.name} style={{ marginBottom: 12 }}>
          <div style={{ display: "flex", gap: 12 }}>
            <div style={{ width: 12, height: 12, borderRadius: "50%", background: h.color, flexShrink: 0, marginTop: 4 }} />
            <div>
              <div style={{ fontSize: 15, fontWeight: 700 }}>{h.name}</div>
              <div style={{ fontSize: 12, color: C.textLight, marginTop: 2 }}>{h.sub}</div>
              <div style={{ display: "flex", gap: 12, marginTop: 8, flexWrap: "wrap" }}>
                <span style={{ fontSize: 12, color: C.textMid }}>🕐 {h.timing}</span>
                <span style={{ fontSize: 12, color: h.color, fontWeight: 600 }}>{h.note}</span>
              </div>
            </div>
          </div>
        </Card>
      ))}
      <div style={{ background: C.saffronLight, borderRadius: 14, padding: 14, marginTop: 4 }}>
        <div style={{ fontSize: 13, fontWeight: 700, color: C.saffron, marginBottom: 6 }}>Simrol dispensary</div>
        <div style={{ fontSize: 13, color: C.textMid }}>[PLACEHOLDER — Add nearest Simrol govt dispensary address]</div>
      </div>
    </div>
  );

  return null;
}

function RozanaScreen() {
  const [step, setStep] = useState("menu");
  const [complaint, setComplaint] = useState({ category: "", text: "" });
  const [caseNum, setCaseNum] = useState(null);
  const [activeRight, setActiveRight] = useState(null);
  const [faqOpen, setFaqOpen] = useState(null);
  const [chatMsg, setChatMsg] = useState("");
  const [chatH, setChatH] = useState([{ from: "bot", text: "नमस्ते! 🙏 मैं SAHAARA का FAQ chatbot हूं। नीचे से कोई सवाल चुनें या अपना सवाल टाइप करें।" }]);

  const sendFaq = (q) => {
    const ans = FAQS.find(f => f.q === q)?.a || "इस सवाल का जवाब हमारे पास जल्द आएगा। Help Desk को call करें: 0731-2439718";
    setChatH(h => [...h, { from: "user", text: q }, { from: "bot", text: ans }]);
  };

  if (step === "menu") return (
    <div style={{ padding: "0 16px 24px", animation: "fadeUp .4s ease" }}>
      <SectionHeader emoji="🙋" title="रोज़ाना के सवाल" subtitle="Everyday Problem Solving" color={C.saffron} />
      <BigBtn emoji="📞" label="Emergency Contacts" sub="All important numbers in one place" color={C.red} bg={C.redLight} onClick={() => setStep("emergency")} />
      <div style={{ height: 12 }} />
      <BigBtn emoji="⚖️" label="Aapka Haq" sub="Know your rights as a worker" color={C.blue} bg={C.blueLight} onClick={() => setStep("rights")} />
      <div style={{ height: 12 }} />
      <BigBtn emoji="📝" label="Anonymous Complaint" sub="File a grievance safely" color={C.purple} bg={C.purpleLight} onClick={() => { setStep("complaint"); setCaseNum(null); setComplaint({ category: "", text: "" }); }} />
      <div style={{ height: 12 }} />
      <BigBtn emoji="🚌" label="Indore Transport Guide" sub="iBus routes from Simrol campus" color={C.green} bg={C.greenLight} onClick={() => setStep("transport")} />
      <div style={{ height: 12 }} />
      <BigBtn emoji="🎓" label="Bachon ki Padhai" sub="Schools & scholarships near Simrol" color={C.amber} bg={C.amberLight} onClick={() => setStep("edu")} />
      <div style={{ height: 12 }} />
      <BigBtn emoji="🤖" label="FAQ Chatbot" sub="Common questions answered in Hindi" color={C.textMid} bg={C.bg} onClick={() => setStep("faq")} />
    </div>
  );

  if (step === "emergency") return (
    <div style={{ padding: "0 16px 24px", animation: "fadeUp .3s ease" }}>
      <button onClick={() => setStep("menu")} style={{ background: "none", border: "none", color: C.textLight, fontSize: 14, cursor: "pointer", marginBottom: 16 }}>← वापस जाएं</button>
      <SectionHeader emoji="📞" title="Emergency Contacts" subtitle="एक tap में call करें" color={C.red} />
      {EMERGENCY.map(e => (
        <a key={e.num} href={`tel:${e.num}`} style={{ textDecoration: "none" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 14, padding: "14px 16px", marginBottom: 10, background: e.color + "10", border: `1.5px solid ${e.color}25`, borderRadius: 18, cursor: "pointer" }}>
            <span style={{ fontSize: 26 }}>{e.icon}</span>
            <div style={{ flex: 1 }}>
              <div style={{ fontSize: 14, fontWeight: 700, color: C.text }}>{e.hi}</div>
              <div style={{ fontSize: 12, color: C.textLight }}>{e.label}</div>
            </div>
            <div style={{ fontSize: 17, fontWeight: 800, color: e.color }}>{e.num}</div>
          </div>
        </a>
      ))}
      <div style={{ marginTop: 20 }}>
        <div style={{ fontSize: 14, fontWeight: 700, marginBottom: 12 }}>📧 Email Contacts</div>
        {EMAILS.map(e => (
          <a key={e.email} href={`mailto:${e.email}`} style={{ textDecoration: "none" }}>
            <div style={{ display: "flex", alignItems: "center", gap: 12, padding: "12px 14px", marginBottom: 8, background: C.blueLight, border: `1px solid ${C.blue}20`, borderRadius: 14 }}>
              <span style={{ fontSize: 20 }}>{e.icon}</span>
              <div style={{ flex: 1 }}>
                <div style={{ fontSize: 13, fontWeight: 700, color: C.text }}>{e.label}</div>
                <div style={{ fontSize: 12, color: C.blue }}>{e.email}</div>
              </div>
            </div>
          </a>
        ))}
      </div>
    </div>
  );

  if (step === "rights") return (
    <div style={{ padding: "0 16px 24px", animation: "fadeUp .3s ease" }}>
      <button onClick={() => setStep("menu")} style={{ background: "none", border: "none", color: C.textLight, fontSize: 14, cursor: "pointer", marginBottom: 16 }}>← वापस जाएं</button>
      <SectionHeader emoji="⚖️" title="आपका हक़" subtitle="Your rights as a campus worker" color={C.blue} />
      {RIGHTS.map((r, i) => (
        <div key={i}>
          <button onClick={() => setActiveRight(activeRight === i ? null : i)} style={{
            width: "100%", background: C.card, border: `1px solid ${C.border}`, borderRadius: 16,
            padding: "16px", display: "flex", justifyContent: "space-between", alignItems: "center",
            cursor: "pointer", marginBottom: activeRight === i ? 0 : 10, borderBottomLeftRadius: activeRight === i ? 0 : 16, borderBottomRightRadius: activeRight === i ? 0 : 16,
          }}>
            <div style={{ textAlign: "left" }}>
              <div style={{ fontSize: 15, fontWeight: 700 }}>{r.hi}</div>
              <div style={{ fontSize: 12, color: C.textLight }}>{r.q}</div>
            </div>
            <span style={{ color: C.textLight, fontSize: 20, transition: "transform .2s", transform: activeRight === i ? "rotate(90deg)" : "none" }}>›</span>
          </button>
          {activeRight === i && (
            <div style={{ background: C.blueLight, border: `1px solid ${C.border}`, borderTop: "none", borderRadius: "0 0 16px 16px", padding: "14px 16px", marginBottom: 10 }}>
              <div style={{ fontSize: 14, color: C.text, lineHeight: 1.7 }}>{r.body}</div>
              <button onClick={() => setStep("complaint")} style={{ marginTop: 10, background: C.blue, color: "#fff", border: "none", borderRadius: 10, padding: "8px 16px", fontSize: 13, fontWeight: 700, cursor: "pointer" }}>Complaint karein →</button>
            </div>
          )}
        </div>
      ))}
    </div>
  );

  if (step === "complaint") {
    if (caseNum) return (
      <div style={{ padding: "0 16px 24px", animation: "fadeUp .3s ease" }}>
        <div style={{ textAlign: "center", padding: "48px 20px" }}>
          <div style={{ fontSize: 56, marginBottom: 16 }}>✅</div>
          <div style={{ fontSize: 20, fontWeight: 800, marginBottom: 8 }}>Complaint दर्ज हो गई!</div>
          <div style={{ background: C.purpleLight, border: `1px solid ${C.purple}30`, borderRadius: 14, padding: 16, margin: "16px 0" }}>
            <div style={{ fontSize: 12, color: C.purple, fontWeight: 700 }}>Case Number</div>
            <div style={{ fontSize: 24, fontWeight: 800, color: C.purple, letterSpacing: 4 }}>{caseNum}</div>
          </div>
          <div style={{ fontSize: 14, color: C.textMid, lineHeight: 1.7, marginBottom: 24 }}>आपकी complaint SAHAARA coordinator को भेज दी गई है।<br />Status check करने के लिए यह case number save करें।</div>
          <button onClick={() => { setStep("menu"); setCaseNum(null); }} style={{ background: C.saffron, color: "#fff", border: "none", borderRadius: 14, padding: "14px 32px", fontSize: 15, fontWeight: 700, cursor: "pointer" }}>वापस जाएं</button>
        </div>
      </div>
    );
    return (
      <div style={{ padding: "0 16px 24px", animation: "fadeUp .3s ease" }}>
        <button onClick={() => setStep("menu")} style={{ background: "none", border: "none", color: C.textLight, fontSize: 14, cursor: "pointer", marginBottom: 16 }}>← वापस जाएं</button>
        <SectionHeader emoji="📝" title="Anonymous Complaint" subtitle="आपकी पहचान गुप्त रहेगी" color={C.purple} />
        <Card style={{ background: C.purpleLight, border: `1px solid ${C.purple}25`, marginBottom: 16 }}>
          <div style={{ fontSize: 13, color: C.purple, lineHeight: 1.6 }}>🔒 यह complaint सीधे SAHAARA coordinator को जाएगी — आपके supervisor को नहीं।</div>
        </Card>
        <div style={{ marginBottom: 16 }}>
          <div style={{ fontSize: 14, fontWeight: 600, marginBottom: 8 }}>Category चुनें:</div>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8 }}>
            {["Wage Issue", "Leave Denied", "Harassment", "Poor Facilities", "Safety Issue", "Other"].map(c => (
              <button key={c} onClick={() => setComplaint(p => ({ ...p, category: c }))} style={{
                background: complaint.category === c ? C.purple + "20" : C.bg,
                border: `1.5px solid ${complaint.category === c ? C.purple : C.border}`,
                borderRadius: 12, padding: "10px 12px", fontSize: 13, fontWeight: 600,
                color: complaint.category === c ? C.purple : C.textMid, cursor: "pointer"
              }}>{c}</button>
            ))}
          </div>
        </div>
        <div style={{ marginBottom: 20 }}>
          <div style={{ fontSize: 14, fontWeight: 600, marginBottom: 8 }}>अपनी बात लिखें: (Hindi या English)</div>
          <textarea value={complaint.text} onChange={e => setComplaint(p => ({ ...p, text: e.target.value }))}
            placeholder="जो हुआ वो यहाँ लिखें... What happened?"
            style={{ width: "100%", minHeight: 120, border: `1.5px solid ${C.border}`, borderRadius: 14, padding: "12px 14px", fontSize: 14, fontFamily: "inherit", outline: "none", resize: "vertical", lineHeight: 1.6 }} />
        </div>
        <button disabled={!complaint.category || !complaint.text.trim()} onClick={() => setCaseNum("SAH" + Math.random().toString(36).substr(2, 6).toUpperCase())} style={{
          width: "100%", background: complaint.category && complaint.text.trim() ? C.purple : C.border,
          color: "#fff", border: "none", borderRadius: 14, padding: "14px", fontSize: 15, fontWeight: 700, cursor: "pointer"
        }}>Submit (Anonymous) →</button>
      </div>
    );
  }

  if (step === "transport") return (
    <div style={{ padding: "0 16px 24px", animation: "fadeUp .3s ease" }}>
      <button onClick={() => setStep("menu")} style={{ background: "none", border: "none", color: C.textLight, fontSize: 14, cursor: "pointer", marginBottom: 16 }}>← वापस जाएं</button>
      <SectionHeader emoji="🚌" title="Indore Transport Guide" subtitle="IIM Indore (Simrol) से" color={C.green} />
      {TRANSPORT.map(t => (
        <Card key={t.to} style={{ marginBottom: 12 }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
            <div>
              <div style={{ fontSize: 15, fontWeight: 700 }}>📍 {t.to}</div>
              <div style={{ fontSize: 13, color: C.textMid, marginTop: 4 }}>🚌 {t.bus}</div>
              <div style={{ display: "flex", gap: 14, marginTop: 8 }}>
                <span style={{ fontSize: 12, color: C.textLight }}>⏱ {t.time}</span>
                <span style={{ fontSize: 12, color: C.green, fontWeight: 700 }}>{t.fare}</span>
              </div>
            </div>
          </div>
        </Card>
      ))}
      <Card style={{ background: C.amberLight, border: `1px solid ${C.amber}30` }}>
        <div style={{ fontSize: 14, fontWeight: 700, marginBottom: 6 }}>🛺 Auto Fare Estimator</div>
        <div style={{ fontSize: 13, color: C.textMid }}>Simrol से Indore city centre: approx. ₹200–₹280<br />iBus Day Pass: ₹30 (approx.)</div>
      </Card>
    </div>
  );

  if (step === "edu") return (
    <div style={{ padding: "0 16px 24px", animation: "fadeUp .3s ease" }}>
      <button onClick={() => setStep("menu")} style={{ background: "none", border: "none", color: C.textLight, fontSize: 14, cursor: "pointer", marginBottom: 16 }}>← वापस जाएं</button>
      <SectionHeader emoji="🎓" title="बच्चों की पढ़ाई" subtitle="Schools & scholarships near Simrol" color={C.amber} />
      {[
        { name: "RTE Admission", desc: "निजी स्कूलों में 25% सीटें मुफ़्त। EWS category के लिए। दाखिले मार्च–अप्रैल में होते हैं।", color: C.green },
        { name: "Govt Schools near Simrol", desc: "[PLACEHOLDER — Add nearest govt school name, class range, address]", color: C.blue, ph: true },
        { name: "Mid-Day Meal Schools", desc: "[PLACEHOLDER — List Simrol area schools with mid-day meal]", color: C.saffron, ph: true },
        { name: "MP Pratibha Kiran Scholarship", desc: "12वीं में 70%+ marks पर ₹5000/साल। Apply: scholarshipportal.mp.nic.in", color: C.purple },
        { name: "National Scholarship Portal", desc: "scholarships.gov.in पर सभी केंद्रीय scholarship मिलती हैं। Aadhaar link ज़रूरी।", color: C.red },
      ].map(s => (
        <Card key={s.name} style={{ marginBottom: 12 }}>
          <div style={{ display: "flex", gap: 12, alignItems: "flex-start" }}>
            <div style={{ width: 10, height: 10, borderRadius: "50%", background: s.color, marginTop: 5, flexShrink: 0 }} />
            <div>
              <div style={{ fontSize: 15, fontWeight: 700, marginBottom: 4 }}>{s.name}</div>
              <div style={{ fontSize: 13, color: C.textMid, lineHeight: 1.6 }}>{s.desc}</div>
              {s.ph && <div style={{ fontSize: 11, color: C.amber, marginTop: 4 }}>⚠️ [PLACEHOLDER]</div>}
            </div>
          </div>
        </Card>
      ))}
    </div>
  );

  if (step === "faq") return (
    <div style={{ padding: "0 0 24px", animation: "fadeUp .3s ease" }}>
      <div style={{ padding: "0 16px 12px" }}>
        <button onClick={() => setStep("menu")} style={{ background: "none", border: "none", color: C.textLight, fontSize: 14, cursor: "pointer", marginBottom: 12 }}>← वापस जाएं</button>
        <div style={{ fontSize: 18, fontWeight: 800, marginBottom: 4 }}>🤖 FAQ Chatbot</div>
        <div style={{ fontSize: 12, color: C.textLight, marginBottom: 12 }}>Common questions in Hindi — नीचे से चुनें</div>
      </div>
      <div style={{ maxHeight: 300, overflowY: "auto", padding: "0 16px", display: "flex", flexDirection: "column", gap: 8, marginBottom: 12 }}>
        {chatH.map((m, i) => (
          <div key={i} style={{ display: "flex", justifyContent: m.from === "user" ? "flex-end" : "flex-start" }}>
            <div style={{
              maxWidth: "82%", background: m.from === "user" ? C.saffron : C.card,
              color: m.from === "user" ? "#fff" : C.text, border: m.from === "bot" ? `1px solid ${C.border}` : "none",
              borderRadius: m.from === "user" ? "16px 16px 4px 16px" : "16px 16px 16px 4px",
              padding: "10px 14px", fontSize: 13, lineHeight: 1.5
            }}>{m.text}</div>
          </div>
        ))}
      </div>
      <div style={{ padding: "0 16px", marginBottom: 12 }}>
        <div style={{ fontSize: 13, fontWeight: 600, color: C.textLight, marginBottom: 8 }}>🔽 Quick Questions:</div>
        <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
          {FAQS.map(f => (
            <button key={f.q} onClick={() => sendFaq(f.q)} style={{
              background: C.saffronLight, border: `1px solid ${C.saffron}30`, borderRadius: 12,
              padding: "10px 14px", fontSize: 13, fontWeight: 600, color: C.saffron, cursor: "pointer", textAlign: "left"
            }}>{f.q}</button>
          ))}
        </div>
      </div>
      <div style={{ display: "flex", gap: 10, padding: "0 16px" }}>
        <input value={chatMsg} onChange={e => setChatMsg(e.target.value)} placeholder="अपना सवाल लिखें..."
          onKeyDown={e => { if (e.key === "Enter" && chatMsg.trim()) { sendFaq(chatMsg); setChatMsg(""); } }}
          style={{ flex: 1, border: `1.5px solid ${C.border}`, borderRadius: 12, padding: "10px 14px", fontSize: 13, fontFamily: "inherit", outline: "none" }} />
        <button onClick={() => { if (chatMsg.trim()) { sendFaq(chatMsg); setChatMsg(""); } }} style={{ background: C.saffron, border: "none", borderRadius: 12, width: 44, height: 44, fontSize: 18, cursor: "pointer" }}>→</button>
      </div>
    </div>
  );

  return null;
}

// ── MAIN APP ────────────────────────────────────────────────────────────────
export default function App() {
  const [tab, setTab] = useState(0);

  const tabs = [
    { icon: "🏠", label: "Home" },
    { icon: "🏛️", label: "सरकारी" },
    { icon: "💰", label: "पैसा" },
    { icon: "❤️", label: "सेहत" },
    { icon: "🙋", label: "मदद" },
  ];

  const screens = [
    <HomeScreen key={0} onNav={setTab} />,
    <SarkariScreen key={1} />,
    <PaisaScreen key={2} />,
    <SehatScreen key={3} />,
    <RozanaScreen key={4} />,
  ];

  return (
    <>
      <style>{globalStyle}</style>
      <div style={{ maxWidth: 420, margin: "0 auto", minHeight: "100vh", background: C.bg, position: "relative", display: "flex", flexDirection: "column" }}>
        {/* Status bar */}
        <div style={{ background: C.saffron, height: 4, width: "100%" }} />
        {/* Scrollable content */}
        <div style={{ flex: 1, overflowY: "auto", paddingTop: 8, paddingBottom: 70 }}>
          {screens[tab]}
        </div>
        {/* Bottom Nav */}
        <div style={{
          position: "fixed", bottom: 0, left: "50%", transform: "translateX(-50%)",
          width: "100%", maxWidth: 420, background: C.card,
          borderTop: `1px solid ${C.border}`, display: "flex", zIndex: 50,
          paddingBottom: "env(safe-area-inset-bottom, 8px)"
        }}>
          {tabs.map((t, i) => (
            <button key={i} onClick={() => setTab(i)} style={{
              flex: 1, background: "none", border: "none", padding: "10px 4px 8px",
              display: "flex", flexDirection: "column", alignItems: "center", gap: 3, cursor: "pointer"
            }}>
              <span style={{ fontSize: 20, transition: "transform .15s", transform: tab === i ? "scale(1.2)" : "scale(1)" }}>{t.icon}</span>
              <span style={{ fontSize: 10, fontWeight: tab === i ? 700 : 400, color: tab === i ? C.saffron : C.textLight }}>{t.label}</span>
              {tab === i && <div style={{ width: 16, height: 3, background: C.saffron, borderRadius: 2 }} />}
            </button>
          ))}
        </div>
      </div>
    </>
  );
}
