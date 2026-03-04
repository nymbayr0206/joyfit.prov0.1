"use client"
import { useState } from "react"
import { formatDateLong, formatDateShort } from "@/lib/format"

// ── Daily Dozen items ──────────────────────────────────────────────────────────
const DAILY_DOZEN = [
  { key: "beans",       label: "Буурцаг",       emoji: "🫘" },
  { key: "berries",     label: "Жимсгэнэ",      emoji: "🫐" },
  { key: "fruits",      label: "Жимс",          emoji: "🍎" },
  { key: "cruciferous", label: "Хоолой ногоо",  emoji: "🥦" },
  { key: "greens",      label: "Навч ногоо",    emoji: "🥬" },
  { key: "vegetables",  label: "Ногоо",         emoji: "🥕" },
  { key: "flaxseeds",   label: "Маалинга",      emoji: "🌱" },
  { key: "nuts",        label: "Самар",         emoji: "🥜" },
  { key: "spices",      label: "Ургамал хурц",  emoji: "🌿" },
  { key: "grains",      label: "Бүтэн тариалан",emoji: "🌾" },
  { key: "beverages",   label: "Ус / Ундаа",   emoji: "💧" },
  { key: "exercise",    label: "Дасгал",        emoji: "🏃" },
]

const MOODS = [
  { val: 1, emoji: "😫", label: "Ядарсан" },
  { val: 2, emoji: "😟", label: "Муу" },
  { val: 3, emoji: "😐", label: "Хэвийн" },
  { val: 4, emoji: "😊", label: "Сайн" },
  { val: 5, emoji: "😄", label: "Маш сайн" },
]

interface WeightEntry {
  id: string
  weight: number
  createdAt: string
}

interface Props {
  initialEntry: any
  recentWeights?: WeightEntry[]
}

export function JournalScreen({ initialEntry, recentWeights = [] }: Props) {
  const [entry, setEntry] = useState(initialEntry || {})
  const [saving, setSaving] = useState(false)
  const [saved, setSaved] = useState(false)

  // Weight section
  const [weightInput, setWeightInput] = useState("")
  const [savingWeight, setSavingWeight] = useState(false)
  const [weightSaved, setWeightSaved] = useState(false)
  const [weights, setWeights] = useState<WeightEntry[]>(recentWeights)

  const toggle = (key: string) => {
    setEntry((prev: any) => ({ ...prev, [key]: !prev[key] }))
  }

  const saveJournal = async () => {
    setSaving(true)
    await fetch("/api/journal", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ...entry, date: new Date().toISOString() }),
    })
    setSaving(false)
    setSaved(true)
    setTimeout(() => setSaved(false), 2500)
  }

  const saveWeight = async () => {
    if (!weightInput || isNaN(parseFloat(weightInput))) return
    setSavingWeight(true)
    const res = await fetch("/api/weight", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ weight: parseFloat(weightInput) }),
    })
    if (res.ok) {
      const newEntry = await res.json()
      setWeights(prev => [newEntry, ...prev].slice(0, 5))
      setWeightInput("")
      setWeightSaved(true)
      setTimeout(() => setWeightSaved(false), 2500)
    }
    setSavingWeight(false)
  }

  const doneCount = DAILY_DOZEN.filter(d => entry[d.key]).length
  const stepsGoal = 10000
  const stepsProgress = Math.min(((entry.steps || 0) / stepsGoal) * 100, 100)

  return (
    <div className="screen active animate-fade-in flex-col" style={{ background: "#F9FAFB" }}>

      {/* ── HEADER ── */}
      <div style={{ padding: "20px 16px 0", background: "#F9FAFB" }}>
        <h1 style={{ fontSize: "1.5rem", fontWeight: 900, color: "#111827", margin: 0 }}>
          Өдрийн тэмдэглэл
        </h1>
        <p style={{ fontSize: 12, color: "#6B7280", margin: "4px 0 0" }}>
          {formatDateLong(new Date())}
        </p>
      </div>

      <div style={{ display: "flex", flexDirection: "column", gap: 14, padding: "14px 16px 100px", overflowY: "auto" }}>

        {/* ══ SECTION 1: Daily Dozen ══════════════════════════════════════════ */}
        <div style={{ background: "white", borderRadius: 20, padding: "20px 16px", border: "1px solid #F3F4F6", boxShadow: "0 1px 6px rgba(0,0,0,0.04)" }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 12 }}>
            <div>
              <h2 style={{ fontSize: 16, fontWeight: 800, color: "#111827", margin: 0 }}>🌿 Daily Dozen</h2>
              <p style={{ fontSize: 11, color: "#6B7280", margin: "2px 0 0" }}>Өдрийн 12 эрүүл зорилт</p>
            </div>
            <div style={{ textAlign: "right" }}>
              <span style={{ fontSize: "1.6rem", fontWeight: 900, color: doneCount === 12 ? "#22C55E" : "#111827", lineHeight: 1 }}>{doneCount}</span>
              <span style={{ fontSize: 16, fontWeight: 700, color: "#D1D5DB" }}>/12</span>
            </div>
          </div>

          {/* Progress bar */}
          <div style={{ background: "#F3F4F6", borderRadius: 999, height: 8, overflow: "hidden", marginBottom: 14 }}>
            <div style={{
              height: "100%", borderRadius: 999,
              background: doneCount === 12 ? "linear-gradient(90deg, #22C55E, #86EFAC)" : "linear-gradient(90deg, #22C55E, #4ADE80)",
              width: `${(doneCount / 12) * 100}%`,
              transition: "width 400ms cubic-bezier(0.4,0,0.2,1)",
            }} />
          </div>

          {/* Toggle buttons grid */}
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 8 }}>
            {DAILY_DOZEN.map(item => {
              const done = !!entry[item.key]
              return (
                <button
                  key={item.key}
                  onClick={() => toggle(item.key)}
                  style={{
                    display: "flex",
                    flexDirection: "column",
                    alignItems: "center",
                    gap: 4,
                    padding: "12px 8px",
                    borderRadius: 14,
                    border: `2px solid ${done ? "#22C55E" : "#F3F4F6"}`,
                    background: done ? "#F0FDF4" : "#F9FAFB",
                    cursor: "pointer",
                    transition: "all 200ms",
                  }}
                >
                  <span style={{ fontSize: 22 }}>{item.emoji}</span>
                  <span style={{
                    fontSize: 10,
                    fontWeight: 700,
                    color: done ? "#15803D" : "#6B7280",
                    textAlign: "center",
                    lineHeight: 1.2,
                  }}>{item.label}</span>
                  {done && (
                    <div style={{
                      width: 16, height: 16, borderRadius: "50%", background: "#22C55E",
                      display: "flex", alignItems: "center", justifyContent: "center",
                    }}>
                      <svg width="8" height="6" viewBox="0 0 10 8" fill="none">
                        <path d="M1 4L3.5 6.5L9 1" stroke="white" strokeWidth="1.8" strokeLinecap="round"/>
                      </svg>
                    </div>
                  )}
                </button>
              )
            })}
          </div>
        </div>

        {/* ══ SECTION 2: Mood ═════════════════════════════════════════════════ */}
        <div style={{ background: "white", borderRadius: 20, padding: "20px 16px", border: "1px solid #F3F4F6", boxShadow: "0 1px 6px rgba(0,0,0,0.04)" }}>
          <h2 style={{ fontSize: 16, fontWeight: 800, color: "#111827", margin: "0 0 14px" }}>
            😊 Өнөөдрийн сэтгэл санаа
          </h2>
          <div style={{ display: "flex", gap: 8 }}>
            {MOODS.map(m => {
              const selected = entry.mood === m.val
              return (
                <button
                  key={m.val}
                  onClick={() => setEntry((prev: any) => ({ ...prev, mood: m.val }))}
                  style={{
                    flex: 1,
                    display: "flex",
                    flexDirection: "column",
                    alignItems: "center",
                    gap: 3,
                    padding: "8px 2px",
                    borderRadius: 14,
                    border: `2px solid ${selected ? "#22C55E" : "#F3F4F6"}`,
                    background: selected ? "#F0FDF4" : "#F9FAFB",
                    cursor: "pointer",
                    transition: "all 200ms",
                    minHeight: 44,
                    minWidth: 0,
                  }}
                >
                  <span style={{ fontSize: 22 }}>{m.emoji}</span>
                  <span style={{
                    fontSize: 8, fontWeight: 700,
                    color: selected ? "#15803D" : "#9CA3AF",
                    textAlign: "center",
                    lineHeight: 1.1,
                  }}>{m.label}</span>
                </button>
              )
            })}
          </div>
        </div>

        {/* ══ SECTION 3: Weight ═══════════════════════════════════════════════ */}
        <div style={{ background: "white", borderRadius: 20, padding: "20px 16px", border: "1px solid #F3F4F6", boxShadow: "0 1px 6px rgba(0,0,0,0.04)" }}>
          <h2 style={{ fontSize: 16, fontWeight: 800, color: "#111827", margin: "0 0 14px" }}>
            ⚖️ Жин хэмжилт
          </h2>

          <div style={{ display: "flex", gap: 10, marginBottom: 14 }}>
            <div style={{ position: "relative", flex: 1 }}>
              <input
                type="number"
                placeholder="74.5"
                value={weightInput}
                onChange={e => setWeightInput(e.target.value)}
                step="0.1"
                style={{
                  width: "100%",
                  padding: "14px 50px 14px 16px",
                  borderRadius: 14,
                  border: "1.5px solid #E5E7EB",
                  fontSize: 18,
                  fontWeight: 800,
                  color: "#111827",
                  background: "#F9FAFB",
                  outline: "none",
                  boxSizing: "border-box",
                }}
              />
              <span style={{
                position: "absolute", right: 14, top: "50%", transform: "translateY(-50%)",
                fontSize: 13, fontWeight: 700, color: "#9CA3AF",
              }}>кг</span>
            </div>
            <button
              onClick={saveWeight}
              disabled={savingWeight || !weightInput}
              style={{
                padding: "14px 20px",
                borderRadius: 14,
                border: "none",
                background: weightSaved ? "#F0FDF4" : (!weightInput ? "#E5E7EB" : "linear-gradient(135deg, #22C55E, #15803D)"),
                color: weightSaved ? "#22C55E" : (!weightInput ? "#9CA3AF" : "white"),
                fontSize: 14,
                fontWeight: 800,
                cursor: weightInput ? "pointer" : "not-allowed",
                flexShrink: 0,
                border: weightSaved ? "2px solid #22C55E" : "none",
                transition: "all 200ms",
              } as any}
            >
              {savingWeight ? "⏳" : weightSaved ? "✓" : "Хадгалах"}
            </button>
          </div>

          {/* Last 5 weight entries */}
          {weights.length > 0 && (
            <div>
              <p style={{ fontSize: 11, fontWeight: 700, color: "#9CA3AF", textTransform: "uppercase", letterSpacing: "0.05em", marginBottom: 8 }}>
                Сүүлийн жингүүд
              </p>
              <div style={{ display: "flex", flexDirection: "column", gap: 4 }}>
                {weights.slice(0, 5).map((w, i) => (
                  <div key={w.id || i} style={{
                    display: "flex", justifyContent: "space-between", alignItems: "center",
                    padding: "8px 12px",
                    background: i === 0 ? "#F0FDF4" : "#F9FAFB",
                    borderRadius: 10,
                    border: i === 0 ? "1px solid #BBF7D0" : "1px solid transparent",
                  }}>
                    <span style={{ fontSize: 13, color: "#6B7280" }}>
                      {formatDateShort(w.createdAt)}
                    </span>
                    <span style={{ fontSize: 15, fontWeight: 800, color: i === 0 ? "#22C55E" : "#111827" }}>
                      {w.weight} кг
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* ══ SECTION 4: Steps ════════════════════════════════════════════════ */}
        <div style={{ background: "white", borderRadius: 20, padding: "20px 16px", border: "1px solid #F3F4F6", boxShadow: "0 1px 6px rgba(0,0,0,0.04)" }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 14 }}>
            <h2 style={{ fontSize: 16, fontWeight: 800, color: "#111827", margin: 0 }}>
              👟 Алхам тоолуур
            </h2>
            <span style={{ fontSize: 12, fontWeight: 700, color: "#6B7280" }}>
              Зорилго: {stepsGoal.toLocaleString()}
            </span>
          </div>

          <div style={{ display: "flex", gap: 10, marginBottom: 12 }}>
            <div style={{ position: "relative", flex: 1 }}>
              <input
                type="number"
                placeholder="8000"
                value={entry.steps || ""}
                onChange={e => setEntry((prev: any) => ({ ...prev, steps: parseInt(e.target.value) || 0 }))}
                style={{
                  width: "100%",
                  padding: "14px 60px 14px 16px",
                  borderRadius: 14,
                  border: "1.5px solid #E5E7EB",
                  fontSize: 18,
                  fontWeight: 800,
                  color: "#111827",
                  background: "#F9FAFB",
                  outline: "none",
                  boxSizing: "border-box",
                }}
              />
              <span style={{
                position: "absolute", right: 14, top: "50%", transform: "translateY(-50%)",
                fontSize: 11, fontWeight: 700, color: "#9CA3AF",
              }}>алхам</span>
            </div>
          </div>

          {/* Progress bar */}
          <div style={{ background: "#F3F4F6", borderRadius: 999, height: 10, overflow: "hidden", marginBottom: 8 }}>
            <div style={{
              height: "100%", borderRadius: 999,
              background: stepsProgress >= 100
                ? "linear-gradient(90deg, #22C55E, #86EFAC)"
                : "linear-gradient(90deg, #3B82F6, #93C5FD)",
              width: `${stepsProgress}%`,
              transition: "width 400ms",
            }} />
          </div>

          <div style={{ display: "flex", justifyContent: "space-between" }}>
            <span style={{ fontSize: 12, fontWeight: 600, color: "#6B7280" }}>
              {(entry.steps || 0).toLocaleString()} алхам
            </span>
            <span style={{
              fontSize: 12, fontWeight: 700,
              color: stepsProgress >= 100 ? "#22C55E" : "#6B7280",
            }}>
              {stepsProgress >= 100 ? "🎉 Зорилго биелсэн!" : `${Math.round(stepsProgress)}%`}
            </span>
          </div>
        </div>

        {/* ══ SECTION 5: Notes ════════════════════════════════════════════════ */}
        <div style={{ background: "white", borderRadius: 20, padding: "20px 16px", border: "1px solid #F3F4F6", boxShadow: "0 1px 6px rgba(0,0,0,0.04)" }}>
          <h2 style={{ fontSize: 16, fontWeight: 800, color: "#111827", margin: "0 0 12px" }}>
            📝 Тэмдэглэл
          </h2>
          <textarea
            placeholder="Өнөөдөр юу мэдэрсэн? Хоол, сэтгэл санаа, ахиц дэвшлийн талаар..."
            value={entry.notes || ""}
            onChange={e => setEntry((prev: any) => ({ ...prev, notes: e.target.value }))}
            rows={4}
            style={{
              width: "100%",
              padding: "14px 16px",
              borderRadius: 14,
              border: "1.5px solid #E5E7EB",
              fontSize: 14,
              color: "#374151",
              background: "#F9FAFB",
              outline: "none",
              resize: "none",
              lineHeight: 1.6,
              fontFamily: "inherit",
              boxSizing: "border-box",
            }}
          />
        </div>

        {/* ══ SAVE BUTTON ════════════════════════════════════════════════════ */}
        <button
          onClick={saveJournal}
          disabled={saving}
          style={{
            width: "100%",
            padding: "18px",
            borderRadius: 999,
            border: saved ? "2px solid #22C55E" : "none",
            background: saved
              ? "#F0FDF4"
              : "linear-gradient(135deg, #22C55E, #15803D)",
            color: saved ? "#22C55E" : "white",
            fontSize: 16,
            fontWeight: 800,
            cursor: saving ? "not-allowed" : "pointer",
            boxShadow: saved ? "none" : "0 8px 24px rgba(34,197,94,0.35)",
            transition: "all 200ms",
          }}
        >
          {saving ? "Хадгалж байна..." : saved ? "✓ Хадгалагдлаа!" : "Хадгалах"}
        </button>

      </div>
    </div>
  )
}
