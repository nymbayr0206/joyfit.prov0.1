"use client"
import { useState } from "react"
import { signOut } from "next-auth/react"
import Link from "next/link"

export function SettingsScreen({ user }: { user: any }) {
  const [form, setForm] = useState(user || {})
  const [saving, setSaving] = useState(false)
  const [saved, setSaved] = useState(false)

  const update = (key: string, value: any) => setForm((prev: any) => ({ ...prev, [key]: value }))

  const save = async () => {
    setSaving(true)
    await fetch("/api/user/me", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(form),
    })
    setSaving(false)
    setSaved(true)
    setTimeout(() => setSaved(false), 2000)
  }

  return (
    <div className="screen active animate-fade-in" style={{ display: "flex", flexDirection: "column" }}>
      <div className="screen-header">
        <div>
          <h1 style={{ fontSize: "2rem", fontWeight: "800" }}>Тохиргоо</h1>
          <p style={{ color: "var(--text-second)", marginTop: "4px" }}>Профайл & тохиргоо</p>
        </div>
      </div>

      <div className="screen-body" style={{ display: "flex", flexDirection: "column", gap: 24 }}>

        {/* Profile card */}
        <div style={{ background: "var(--bg-surface)", borderRadius: "24px", padding: "24px", boxShadow: "0 2px 8px rgba(0,0,0,.07)" }}>
          <div style={{ fontSize: "17px", fontWeight: "800", marginBottom: "20px" }}>👤 Профайл</div>
          <div style={{ display: "flex", flexDirection: "column", gap: "14px" }}>
            {[
              { key: "name", label: "Нэр", type: "text", placeholder: "Болд" },
              { key: "age", label: "Нас", type: "number", placeholder: "28" },
              { key: "height", label: "Өндөр (см)", type: "number", placeholder: "175" },
              { key: "currentWeight", label: "Одоогийн жин (кг)", type: "number", placeholder: "80" },
              { key: "targetWeight", label: "Зорилтын жин (кг)", type: "number", placeholder: "72" },
              { key: "calorieGoal", label: "Ккалорийн зорилт", type: "number", placeholder: "2100" },
            ].map(field => (
              <div key={field.key}>
                <label style={{ fontSize: "13px", fontWeight: "600", display: "block", marginBottom: "6px" }}>{field.label}</label>
                <input type={field.type} value={form[field.key] || ""} onChange={e => update(field.key, field.type === "number" ? parseFloat(e.target.value) : e.target.value)} placeholder={field.placeholder}
                  style={{ width: "100%", padding: "12px 16px", background: "var(--neutral-100,#f1f5f9)", border: "1.5px solid transparent", borderRadius: "16px", fontSize: "15px", outline: "none", fontFamily: "inherit" }} />
              </div>
            ))}
          </div>
        </div>

        {/* Goal */}
        <div style={{ background: "var(--bg-surface)", borderRadius: "24px", padding: "24px", boxShadow: "0 2px 8px rgba(0,0,0,.07)" }}>
          <div style={{ fontSize: "17px", fontWeight: "800", marginBottom: "16px" }}>🎯 Зорилго</div>
          <div style={{ display: "flex", gap: "10px" }}>
            {[
              { val: "LOSE", label: "🔥 Жин хасах" },
              { val: "MAINTAIN", label: "⚡ Хадгалах" },
              { val: "GAIN", label: "💪 Булчин нэмэх" },
            ].map(g => (
              <button key={g.val} onClick={() => update("goal", g.val)} style={{ flex: 1, padding: "12px 8px", borderRadius: "16px", border: `2px solid ${form.goal === g.val ? "var(--brand)" : "var(--border)"}`, background: form.goal === g.val ? "#f0fdf4" : "var(--bg-surface)", fontSize: "12px", fontWeight: "700", cursor: "pointer", transition: "all 200ms", color: form.goal === g.val ? "var(--brand-dk,#15a34a)" : "var(--text-second)" }}>
                {g.label}
              </button>
            ))}
          </div>
        </div>

        {/* Subscription / Payment */}
        <Link href="/payment" style={{ background: "linear-gradient(135deg,#f0fdf4,#dcfce7)", border: "1.5px solid var(--green-200)", borderRadius: "var(--r-2xl)", padding: 20, display: "flex", alignItems: "center", justifyContent: "space-between", textDecoration: "none", color: "inherit" }}>
          <div>
            <div style={{ fontSize: 11, fontWeight: 700, color: "var(--brand-dk)", textTransform: "uppercase", letterSpacing: ".08em" }}>Захиалга</div>
            <div style={{ fontSize: 17, fontWeight: 800, marginTop: 4 }}>Сар бүрийн багц · 89,000 ₮</div>
            <div style={{ fontSize: 13, color: "var(--text-second)", marginTop: 4 }}>Төлбөр төлөх →</div>
          </div>
          <div style={{ fontSize: 36 }}>⭐</div>
        </Link>

        {/* Buttons */}
        <div style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
          <button onClick={save} disabled={saving} style={{ padding: "16px", borderRadius: "9999px", fontSize: "15px", fontWeight: "700", background: saved ? "#f0fdf4" : "var(--brand)", color: saved ? "var(--brand)" : "white", border: saved ? "2px solid var(--brand)" : "none", cursor: "pointer", transition: "all 200ms" }}>
            {saving ? "Хадгалж байна..." : saved ? "✓ Хадгалагдлаа!" : "Хадгалах"}
          </button>
          <button onClick={() => signOut({ callbackUrl: "/login" })} style={{ padding: "14px", borderRadius: "9999px", fontSize: "14px", fontWeight: "700", background: "#fee2e2", color: "#ef4444", border: "none", cursor: "pointer" }}>
            Гарах
          </button>
        </div>

        {/* App info */}
        <div style={{ textAlign: "center", fontSize: "12px", color: "var(--text-hint)", paddingTop: "8px" }}>
          <div style={{ fontWeight: "800", fontSize: "16px", letterSpacing: "-0.5px" }}>JOYFIT</div>
          <div style={{ marginTop: "4px" }}>v0.1.0 · Next.js + PostgreSQL + Prisma</div>
          {user?.phone && <div style={{ marginTop: "4px" }}>{user.phone}</div>}
        </div>
      </div>
    </div>
  )
}