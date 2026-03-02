"use client"
import { useState } from "react"

const DAILY_DOZEN = [
  { key: "beans", label: "Буурцаг", emoji: "🫘" },
  { key: "berries", label: "Жимс (жимсгэнэ)", emoji: "🫐" },
  { key: "fruits", label: "Жимс", emoji: "🍎" },
  { key: "cruciferous", label: "Хоолой ногоо", emoji: "🥦" },
  { key: "greens", label: "Навч ногоо", emoji: "🥬" },
  { key: "vegetables", label: "Ногоо", emoji: "🥕" },
  { key: "flaxseeds", label: "Маалинга", emoji: "🌱" },
  { key: "nuts", label: "Самар", emoji: "🥜" },
  { key: "spices", label: "Ургамал хурц", emoji: "🌿" },
  { key: "grains", label: "Бүтэн тариалан", emoji: "🌾" },
  { key: "beverages", label: "Ус / Ундаа", emoji: "💧" },
  { key: "exercise", label: "Дасгал", emoji: "🏃" },
]

export function JournalScreen({ initialEntry }: { initialEntry: any }) {
  const [entry, setEntry] = useState(initialEntry || {})
  const [saving, setSaving] = useState(false)
  const [saved, setSaved] = useState(false)

  const toggle = (key: string) => {
    setEntry((prev: any) => ({ ...prev, [key]: !prev[key] }))
  }

  const save = async () => {
    setSaving(true)
    await fetch("/api/journal", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ...entry, date: new Date().toISOString() }),
    })
    setSaving(false)
    setSaved(true)
    setTimeout(() => setSaved(false), 2000)
  }

  const doneCount = DAILY_DOZEN.filter(d => entry[d.key]).length

  return (
    <div className="screen active animate-fade-in flex-col">
      <div className="screen-header">
        <div>
          <h1 style={{ fontSize: "2rem", fontWeight: "800" }}>Өдрийн тэмдэглэл</h1>
          <p style={{ color: "var(--text-second)", marginTop: "4px" }}>
          {new Date().toLocaleDateString("mn-MN", { weekday: "long", year: "numeric", month: "long", day: "numeric" })}
        </p>
        </div>
      </div>

      <div className="screen-body flex-col gap-5">

        {/* Daily Dozen */}
        <div className="graph-container">
          <div className="section-hd">
            <span className="section-title">🌿 Daily Dozen</span>
            <span style={{ fontSize: "14px", fontWeight: "700", color: doneCount === 12 ? "var(--brand)" : "var(--text-second)" }}>{doneCount} / 12</span>
          </div>
          <div className="progress-track" style={{ marginBottom: 16 }}>
            <div className="progress-fill" style={{ width: `${doneCount/12*100}%` }} />
          </div>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "10px" }}>
            {DAILY_DOZEN.map(item => {
              const done = !!entry[item.key]
              return (
                <div key={item.key} onClick={() => toggle(item.key)}
                  style={{ display: "flex", alignItems: "center", gap: "12px", padding: "12px 16px", borderRadius: "16px", cursor: "pointer", background: done ? "#f0fdf4" : "var(--bg-surface)", border: `1.5px solid ${done ? "#86efac" : "var(--border)"}`, transition: "all 200ms" }}>
                  <span style={{ fontSize: "22px" }}>{item.emoji}</span>
                  <span style={{ fontSize: "13px", fontWeight: "600", flex: 1, color: done ? "var(--brand-dk,#15a34a)" : "var(--text-primary)" }}>{item.label}</span>
                  <div style={{ width: "22px", height: "22px", borderRadius: "9999px", background: done ? "var(--brand)" : "transparent", border: done ? "none" : "2px solid var(--neutral-300,#cbd5e1)", display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
                    {done && <svg width="10" height="8" viewBox="0 0 12 10" fill="none"><path d="M1 5L4.5 8.5L11 1.5" stroke="white" strokeWidth="2" strokeLinecap="round"/></svg>}
                  </div>
                </div>
              )
            })}
          </div>
        </div>

        {/* Mood */}
        <div>
          <div style={{ fontSize: "16px", fontWeight: "700", marginBottom: "12px" }}>😊 Өнөөдрийн сэтгэл санаа</div>
          <div style={{ display: "flex", gap: "12px" }}>
            {[
              { val: 1, emoji: "😞" }, { val: 2, emoji: "😕" }, { val: 3, emoji: "😐" },
              { val: 4, emoji: "😊" }, { val: 5, emoji: "😄" },
            ].map(m => (
              <div key={m.val} onClick={() => setEntry((prev: any) => ({ ...prev, mood: m.val }))}
                style={{ flex: 1, textAlign: "center", padding: "12px", borderRadius: "16px", cursor: "pointer", background: entry.mood === m.val ? "#f0fdf4" : "var(--neutral-100,#f1f5f9)", border: `2px solid ${entry.mood === m.val ? "var(--brand)" : "transparent"}`, fontSize: "28px", transition: "all 200ms" }}>
                {m.emoji}
              </div>
            ))}
          </div>
        </div>

        {/* Notes */}
        <div>
          <div className="section-hd"><span className="section-title">📝 Тэмдэглэл</span></div>
          <textarea
            className="notes-input"
            placeholder="Өнөөдөр юу мэдэрсэн? Хоол, сэтгэл санаа, ахиц дэвшлийн талаар..."
            value={entry.notes || ""}
            onChange={e => setEntry((prev: any) => ({ ...prev, notes: e.target.value }))}
          />
        </div>

        {/* Steps */}
        <div style={{ display: "flex", gap: "12px", alignItems: "center" }}>
          <span style={{ fontSize: "16px", fontWeight: "700" }}>👟 Алхам</span>
          <input type="number" placeholder="8000" value={entry.steps || ""} onChange={e => setEntry((prev: any) => ({ ...prev, steps: parseInt(e.target.value) || 0 }))}
            style={{ flex: 1, padding: "12px 16px", background: "var(--neutral-100,#f1f5f9)", border: "1.5px solid transparent", borderRadius: "16px", fontSize: "15px", outline: "none", fontFamily: "inherit" }} />
          <span style={{ fontSize: "14px", color: "var(--text-second)" }}>алхам</span>
        </div>

        {/* Save button */}
        <button onClick={save} disabled={saving} className={`btn btn-lg ${saved ? "btn-secondary" : "btn-primary"}`} style={{ background: saved ? "#f0fdf4" : undefined, color: saved ? "var(--brand)" : undefined, border: saved ? "2px solid var(--brand)" : undefined }}>
          {saving ? "Хадгалж байна..." : saved ? "✓ Хадгалагдлаа!" : "Хадгалах"}
        </button>
      </div>
    </div>
  )
}