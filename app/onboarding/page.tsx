"use client"
import { useState } from "react"
import { useRouter } from "next/navigation"

// Step 1: Goal + current weight + height
// Step 2: Target weight (dedicated)
// Step 3: Food restrictions
// Step 4: AI generating animation

const GOALS = [
  { val: "LOSE",     emoji: "🔥", label: "Жин хасах",  desc: "Calories хянаж, идэвхтэй байх" },
  { val: "MAINTAIN", emoji: "⚡", label: "Эрүүл байх",  desc: "Тэнцвэртэй хооллолт, эрүүл мэнд" },
  { val: "GAIN",     emoji: "💪", label: "Масс нэмэх",  desc: "Уураг нэмж, булчин хөгжүүлэх" },
]

const RESTRICTION_OPTIONS = [
  { val: "сонгино",     label: "🧅 Сонгино" },
  { val: "загас",       label: "🐟 Загас" },
  { val: "мах",         label: "🥩 Улаан мах" },
  { val: "тахиа",       label: "🍗 Тахиа" },
  { val: "сүү",         label: "🥛 Сүүн бүтээгдэхүүн" },
  { val: "өндөг",       label: "🥚 Өндөг" },
  { val: "буурцаг",     label: "🫘 Буурцаг" },
  { val: "самар",       label: "🥜 Самар" },
  { val: "улаан буудай",label: "🌾 Глютен/Буудай" },
  { val: "далайн хоол", label: "🦐 Далайн хоол" },
  { val: "тархи",       label: "🥦 Нийлэг хоол" },
  { val: "цайр",        label: "🌶️ Халуун ногоо" },
]

const TOTAL_STEPS = 3 // visible progress steps (1–3); step 4 = generating

const inputStyle: React.CSSProperties = {
  display: "block",
  width: "100%",
  padding: "14px 16px",
  borderRadius: 14,
  border: "1.5px solid #E5E7EB",
  fontSize: 20,
  fontWeight: 800,
  color: "#111827",
  background: "#F9FAFB",
  outline: "none",
  boxSizing: "border-box",
}

const btnPrimary: React.CSSProperties = {
  width: "100%",
  padding: "16px",
  borderRadius: 999,
  border: "none",
  background: "linear-gradient(135deg, #22C55E, #15803D)",
  color: "white",
  fontSize: 15,
  fontWeight: 800,
  cursor: "pointer",
  boxShadow: "0 6px 20px rgba(34,197,94,0.35)",
  transition: "all 200ms",
}

const btnDisabled: React.CSSProperties = {
  ...btnPrimary,
  background: "#E5E7EB",
  color: "#9CA3AF",
  cursor: "not-allowed",
  boxShadow: "none",
}

const btnBack: React.CSSProperties = {
  flex: "0 0 auto",
  padding: "14px 20px",
  borderRadius: 999,
  border: "1.5px solid #E5E7EB",
  background: "white",
  fontSize: 14,
  fontWeight: 700,
  color: "#374151",
  cursor: "pointer",
}

export default function OnboardingPage() {
  const router = useRouter()
  const [step, setStep] = useState(1)
  const [goal, setGoal] = useState("")
  const [weight, setWeight] = useState("")
  const [height, setHeight] = useState("")
  const [targetWeight, setTargetWeight] = useState("")
  const [restrictions, setRestrictions] = useState<string[]>([])
  const [customRestriction, setCustomRestriction] = useState("")
  const [error, setError] = useState("")

  const toggleRestriction = (val: string) => {
    setRestrictions(prev =>
      prev.includes(val) ? prev.filter(r => r !== val) : [...prev, val]
    )
  }

  const handleSubmit = async () => {
    setError("")

    const allRestrictions = [
      ...restrictions,
      ...(customRestriction.trim()
        ? customRestriction.split(",").map(s => s.trim()).filter(Boolean)
        : []),
    ]

    try {
      // Save profile data — meal plan is generated later from the welcome popup
      await fetch("/api/user/me", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          goal,
          currentWeight: parseFloat(weight) || undefined,
          height: parseFloat(height) || undefined,
          targetWeight: parseFloat(targetWeight) || undefined,
          foodRestrictions: allRestrictions.join(", "),
        }),
      })

      router.push("/")
    } catch {
      setError("Алдаа гарлаа. Дахин оролдоно уу.")
    }
  }

  const canStep1 = goal !== ""
  const canStep2 = targetWeight !== ""

  // Motivational target-weight copy based on goal
  const targetCopy: Record<string, { headline: string; sub: string; emoji: string }> = {
    LOSE:     { emoji: "🏆", headline: "Таны зорилтот жин хэд вэ?", sub: "Аажмаар, тогтвортой бууруулах нь хамгийн зөв арга юм" },
    MAINTAIN: { emoji: "⚖️", headline: "Таны зорилтот жин хэд вэ?", sub: "Одоогийн жингийн орчинд хэвийн байх зорилго тавина уу" },
    GAIN:     { emoji: "💪", headline: "Таны зорилтот жин хэд вэ?", sub: "Булчин нэмснээр жин нь эрүүлээр нэмэгдэнэ" },
  }
  const tc = targetCopy[goal] || targetCopy["LOSE"]

  const weightDiff = (() => {
    const w = parseFloat(weight)
    const tw = parseFloat(targetWeight)
    if (!isNaN(w) && !isNaN(tw) && tw > 0) return Math.round((tw - w) * 10) / 10
    return null
  })()

  return (
    <div style={{
      minHeight: "100vh",
      background: "#F9FAFB",
      display: "flex",
      flexDirection: "column",
      alignItems: "center",
      justifyContent: "center",
      padding: "24px 20px",
      fontFamily: "'Inter', sans-serif",
    }}>
      <div style={{ width: "100%", maxWidth: 420 }}>

        {/* Logo */}
        <div style={{ textAlign: "center", marginBottom: 28 }}>
          <div style={{ fontSize: 40, marginBottom: 6 }}>🌿</div>
          <h1 style={{ fontSize: "1.6rem", fontWeight: 900, color: "#111827", margin: 0 }}>JoyFit</h1>
          <p style={{ fontSize: 13, color: "#6B7280", margin: "4px 0 0" }}>Таны эрүүл мэндийн туслагч</p>
        </div>

        {/* Progress bar — visible for steps 1–3 */}
        {step <= TOTAL_STEPS && (
          <div style={{ display: "flex", gap: 6, justifyContent: "center", marginBottom: 28 }}>
            {[1, 2, 3].map(s => (
              <div key={s} style={{
                height: 6,
                width: s === step ? 40 : 20,
                borderRadius: 999,
                background: s < step ? "#22C55E" : s === step ? "#22C55E" : "#E5E7EB",
                opacity: s < step ? 0.45 : 1,
                transition: "all 300ms",
              }} />
            ))}
          </div>
        )}

        {/* ── STEP 1: Goal + current weight + height ─────────────────────── */}
        {step === 1 && (
          <div style={{ background: "white", borderRadius: 24, padding: "28px 24px", boxShadow: "0 4px 20px rgba(0,0,0,0.06)" }}>
            <div style={{ textAlign: "center", marginBottom: 22 }}>
              <div style={{ fontSize: 40, marginBottom: 8 }}>🎯</div>
              <h2 style={{ fontSize: "1.2rem", fontWeight: 800, color: "#111827", margin: "0 0 4px" }}>Таны зорилго</h2>
              <p style={{ fontSize: 13, color: "#6B7280", margin: 0 }}>AI нь таны мэдээлэлд тулгуурлан хоолны төлөвлөгөө гаргана</p>
            </div>

            {/* Goal selection */}
            <div style={{ display: "flex", flexDirection: "column", gap: 10, marginBottom: 20 }}>
              {GOALS.map(g => (
                <button key={g.val} onClick={() => setGoal(g.val)} style={{
                  display: "flex", alignItems: "center", gap: 14,
                  padding: "14px 16px", borderRadius: 16, textAlign: "left", cursor: "pointer",
                  border: `2px solid ${goal === g.val ? "#22C55E" : "#E5E7EB"}`,
                  background: goal === g.val ? "#F0FDF4" : "white",
                  transition: "all 200ms",
                }}>
                  <span style={{ fontSize: 28, flexShrink: 0 }}>{g.emoji}</span>
                  <div style={{ flex: 1 }}>
                    <p style={{ margin: 0, fontSize: 15, fontWeight: 700, color: goal === g.val ? "#15803D" : "#111827" }}>{g.label}</p>
                    <p style={{ margin: "2px 0 0", fontSize: 12, color: "#6B7280" }}>{g.desc}</p>
                  </div>
                  {goal === g.val && (
                    <div style={{ width: 22, height: 22, borderRadius: "50%", background: "#22C55E", display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
                      <svg width="10" height="8" viewBox="0 0 12 10" fill="none"><path d="M1 5L4.5 8.5L11 1.5" stroke="white" strokeWidth="2" strokeLinecap="round"/></svg>
                    </div>
                  )}
                </button>
              ))}
            </div>

            {/* Body metrics — weight + height side by side */}
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12, marginBottom: 20 }}>
              {[
                { label: "Одоогийн жин", unit: "кг", placeholder: "78", value: weight, set: setWeight },
                { label: "Өндөр", unit: "см", placeholder: "175", value: height, set: setHeight },
              ].map(f => (
                <div key={f.label}>
                  <label style={{ fontSize: 11, fontWeight: 700, color: "#6B7280", textTransform: "uppercase", letterSpacing: "0.05em" }}>
                    {f.label}
                  </label>
                  <div style={{ position: "relative", marginTop: 6 }}>
                    <input
                      type="number"
                      placeholder={f.placeholder}
                      value={f.value}
                      onChange={e => f.set(e.target.value)}
                      style={{ ...inputStyle, paddingRight: 36, fontSize: 18 }}
                    />
                    <span style={{ position: "absolute", right: 12, top: "50%", transform: "translateY(-50%)", fontSize: 12, fontWeight: 700, color: "#9CA3AF" }}>
                      {f.unit}
                    </span>
                  </div>
                </div>
              ))}
            </div>

            <button
              onClick={() => canStep1 && setStep(2)}
              disabled={!canStep1}
              style={canStep1 ? btnPrimary : btnDisabled}
            >
              Үргэлжлүүлэх →
            </button>
          </div>
        )}

        {/* ── STEP 2: Target weight ────────────────────────────────────────── */}
        {step === 2 && (
          <div style={{ background: "white", borderRadius: 24, padding: "28px 24px", boxShadow: "0 4px 20px rgba(0,0,0,0.06)" }}>
            <div style={{ textAlign: "center", marginBottom: 28 }}>
              <div style={{ fontSize: 44, marginBottom: 10 }}>{tc.emoji}</div>
              <h2 style={{ fontSize: "1.2rem", fontWeight: 800, color: "#111827", margin: "0 0 6px" }}>{tc.headline}</h2>
              <p style={{ fontSize: 13, color: "#6B7280", margin: 0 }}>{tc.sub}</p>
            </div>

            {/* Current weight reminder chip */}
            {weight && (
              <div style={{
                display: "flex", justifyContent: "center", marginBottom: 20,
              }}>
                <div style={{
                  background: "#F9FAFB", border: "1px solid #E5E7EB",
                  borderRadius: 999, padding: "6px 16px",
                  fontSize: 13, fontWeight: 600, color: "#6B7280",
                }}>
                  Одоогийн жин: <strong style={{ color: "#111827" }}>{weight} кг</strong>
                </div>
              </div>
            )}

            {/* Target weight big input */}
            <div style={{ position: "relative", marginBottom: weightDiff !== null ? 14 : 20 }}>
              <input
                type="number"
                placeholder="70"
                value={targetWeight}
                onChange={e => setTargetWeight(e.target.value)}
                style={{ ...inputStyle, textAlign: "center", fontSize: 32, paddingRight: 48 }}
                autoFocus
              />
              <span style={{ position: "absolute", right: 18, top: "50%", transform: "translateY(-50%)", fontSize: 16, fontWeight: 800, color: "#22C55E" }}>
                кг
              </span>
            </div>

            {/* Live diff feedback */}
            {weightDiff !== null && (
              <div style={{
                textAlign: "center", marginBottom: 20,
                padding: "10px 16px", borderRadius: 12,
                background: weightDiff < 0 ? "#FEF2F2" : weightDiff > 0 ? "#F0FDF4" : "#F9FAFB",
              }}>
                {weightDiff === 0 ? (
                  <p style={{ margin: 0, fontSize: 13, color: "#6B7280", fontWeight: 600 }}>Одоогийн жинтэйгээ адил</p>
                ) : weightDiff < 0 ? (
                  <p style={{ margin: 0, fontSize: 13, color: "#DC2626", fontWeight: 700 }}>
                    🔥 {Math.abs(weightDiff)} кг хасах зорилго
                  </p>
                ) : (
                  <p style={{ margin: 0, fontSize: 13, color: "#15803D", fontWeight: 700 }}>
                    💪 {weightDiff} кг нэмэх зорилго
                  </p>
                )}
              </div>
            )}

            <div style={{ display: "flex", gap: 10 }}>
              <button onClick={() => setStep(1)} style={btnBack}>← Буцах</button>
              <button
                onClick={() => canStep2 && setStep(3)}
                disabled={!canStep2}
                style={{ ...(canStep2 ? btnPrimary : btnDisabled), flex: 1, width: "auto" }}
              >
                Үргэлжлүүлэх →
              </button>
            </div>
          </div>
        )}

        {/* ── STEP 3: Food restrictions ────────────────────────────────────── */}
        {step === 3 && (
          <div style={{ background: "white", borderRadius: 24, padding: "28px 24px", boxShadow: "0 4px 20px rgba(0,0,0,0.06)" }}>
            <div style={{ textAlign: "center", marginBottom: 22 }}>
              <div style={{ fontSize: 40, marginBottom: 8 }}>🚫</div>
              <h2 style={{ fontSize: "1.2rem", fontWeight: 800, color: "#111827", margin: "0 0 4px" }}>Хоолны хязгаарлалт</h2>
              <p style={{ fontSize: 13, color: "#6B7280", margin: 0 }}>Харшил, таалагдахгүй хоолоо сонгоно уу (заавал биш)</p>
            </div>

            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8, marginBottom: 16 }}>
              {RESTRICTION_OPTIONS.map(r => {
                const selected = restrictions.includes(r.val)
                return (
                  <button
                    key={r.val}
                    onClick={() => toggleRestriction(r.val)}
                    style={{
                      padding: "10px 12px", borderRadius: 12, textAlign: "left",
                      cursor: "pointer", fontSize: 13, fontWeight: 600, transition: "all 200ms",
                      border: `2px solid ${selected ? "#EF4444" : "#E5E7EB"}`,
                      background: selected ? "#FEF2F2" : "white",
                      color: selected ? "#DC2626" : "#374151",
                    }}
                  >
                    {r.label}
                  </button>
                )
              })}
            </div>

            <div style={{ marginBottom: 20 }}>
              <label style={{ fontSize: 12, fontWeight: 700, color: "#6B7280", marginBottom: 6, display: "block" }}>
                Бусад (таслалаар тусгаарлана уу)
              </label>
              <input
                type="text"
                placeholder="жишээ: нухаш, манжин, ..."
                value={customRestriction}
                onChange={e => setCustomRestriction(e.target.value)}
                style={{
                  width: "100%", padding: "12px 14px", borderRadius: 12,
                  border: "1.5px solid #E5E7EB", fontSize: 14, color: "#111827",
                  background: "#F9FAFB", outline: "none", boxSizing: "border-box",
                }}
              />
            </div>

            {error && (
              <p style={{ color: "#EF4444", fontSize: 13, textAlign: "center", marginBottom: 12 }}>{error}</p>
            )}

            <div style={{ display: "flex", gap: 10 }}>
              <button onClick={() => setStep(2)} style={btnBack}>← Буцах</button>
              <button onClick={handleSubmit} style={{ ...btnPrimary, flex: 1, width: "auto" }}>
                Эхлэх →
              </button>
            </div>
          </div>
        )}

      </div>
    </div>
  )
}
