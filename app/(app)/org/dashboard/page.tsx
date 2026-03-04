"use client"
import { useState, useEffect } from "react"

interface Member {
  name: string
  streakDays: number
  lastActive: string | null
  weightLoss: number
  hasMealPlan: boolean
}

interface OrgData {
  org: { name: string; code: string; logoUrl: string | null }
  totalUsers: number
  activeUsers: number
  avgStreak: number
  avgWeightLoss: number
  mealPlanUsage: number
  dailyDozenAvg: number
  members: Member[]
}

export default function OrgDashboardPage() {
  const [data, setData] = useState<OrgData | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState("")

  useEffect(() => {
    fetch("/api/org/report")
      .then(r => {
        if (!r.ok) throw new Error("Байгууллагад бүртгэлгүй")
        return r.json()
      })
      .then(setData)
      .catch(e => setError(e.message))
      .finally(() => setLoading(false))
  }, [])

  const downloadCSV = () => {
    if (!data) return
    const header = "Нэр,Streak (хоног),Сүүлд идэвхтэй,Жин хасалт (кг),Meal plan,Daily Dozen"
    const rows = data.members.map(m =>
      `"${m.name}",${m.streakDays},"${m.lastActive ? new Date(m.lastActive).toISOString().slice(0, 10) : "—"}",${m.weightLoss},${m.hasMealPlan ? "Тийм" : "Үгүй"},-`
    )
    const csv = "\uFEFF" + [header, ...rows].join("\n")
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" })
    const url = URL.createObjectURL(blob)
    const a = document.createElement("a")
    a.href = url
    a.download = `${data.org.code}_report_${new Date().toISOString().slice(0, 7)}.csv`
    a.click()
    URL.revokeObjectURL(url)
  }

  const printReport = () => {
    if (!data) return
    const w = window.open("", "_blank")
    if (!w) return
    const activePercent = data.totalUsers > 0 ? Math.round((data.activeUsers / data.totalUsers) * 100) : 0
    w.document.write(`<!DOCTYPE html><html><head><meta charset="utf-8"><title>${data.org.name} — Тайлан</title>
    <style>body{font-family:Inter,sans-serif;padding:40px;color:#111827}h1{color:#22C55E}table{width:100%;border-collapse:collapse;margin-top:20px}th,td{border:1px solid #E5E7EB;padding:8px 12px;text-align:left;font-size:14px}th{background:#F9FAFB;font-weight:700}.stats{display:grid;grid-template-columns:repeat(3,1fr);gap:16px;margin:20px 0}.stat{background:#F9FAFB;border-radius:12px;padding:16px;text-align:center}.stat-val{font-size:24px;font-weight:900}.stat-lbl{font-size:12px;color:#6B7280;margin-top:4px}</style></head><body>
    <h1>${data.org.name}</h1><p style="color:#6B7280">Код: ${data.org.code} · Тайлан: ${new Date().toISOString().slice(0, 10)}</p>
    <div class="stats">
      <div class="stat"><div class="stat-val">${data.totalUsers}</div><div class="stat-lbl">Нийт ажилтан</div></div>
      <div class="stat"><div class="stat-val">${data.activeUsers} (${activePercent}%)</div><div class="stat-lbl">Идэвхтэй (7 хоног)</div></div>
      <div class="stat"><div class="stat-val">${data.avgStreak}</div><div class="stat-lbl">Дундаж streak</div></div>
      <div class="stat"><div class="stat-val">${data.avgWeightLoss}кг</div><div class="stat-lbl">Дундаж жин хасалт</div></div>
      <div class="stat"><div class="stat-val">${data.mealPlanUsage}/${data.totalUsers}</div><div class="stat-lbl">Meal plan</div></div>
      <div class="stat"><div class="stat-val">${data.dailyDozenAvg}/12</div><div class="stat-lbl">Daily Dozen дундаж</div></div>
    </div>
    <table><thead><tr><th>Нэр</th><th>Streak</th><th>Сүүлд идэвхтэй</th><th>Жин хасалт</th><th>Meal plan</th></tr></thead><tbody>
    ${data.members.map(m => `<tr><td>${m.name}</td><td>${m.streakDays} хоног</td><td>${m.lastActive ? new Date(m.lastActive).toISOString().slice(0, 10) : "—"}</td><td>${m.weightLoss}кг</td><td>${m.hasMealPlan ? "✅" : "—"}</td></tr>`).join("")}
    </tbody></table></body></html>`)
    w.document.close()
    setTimeout(() => w.print(), 300)
  }

  if (loading) {
    return (
      <div className="screen active flex-col" style={{ display: "flex", alignItems: "center", justifyContent: "center", padding: 48 }}>
        <div style={{ fontSize: 48, marginBottom: 16 }}>🏢</div>
        <p style={{ color: "#6B7280", fontWeight: 600 }}>Ачааллаж байна...</p>
      </div>
    )
  }

  if (error || !data) {
    return (
      <div className="screen active flex-col" style={{ display: "flex", alignItems: "center", justifyContent: "center", padding: 48, textAlign: "center" }}>
        <div style={{ fontSize: 48, marginBottom: 16 }}>🏢</div>
        <h2 style={{ fontSize: 18, fontWeight: 800, marginBottom: 8 }}>Байгууллагын хэсэг</h2>
        <p style={{ color: "#6B7280", maxWidth: 320 }}>{error || "Та байгууллагад бүртгэлгүй байна. Бүртгүүлэхдээ байгууллагын кодоо оруулна уу."}</p>
      </div>
    )
  }

  const activePercent = data.totalUsers > 0 ? Math.round((data.activeUsers / data.totalUsers) * 100) : 0

  return (
    <div className="screen active animate-fade-in flex-col">
      <div className="screen-header">
        <div>
          <h1 style={{ fontSize: "1.75rem", fontWeight: 800 }}>🏢 {data.org.name}</h1>
          <p style={{ color: "var(--text-second)", marginTop: 4 }}>Байгууллагын код: {data.org.code}</p>
        </div>
      </div>

      <div className="screen-body flex-col gap-5" style={{ padding: "20px", overflow: "auto" }}>

        {/* Stats cards */}
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
          <div style={{ background: "white", borderRadius: 20, padding: "18px", border: "1px solid #E5E7EB", textAlign: "center" }}>
            <p style={{ fontSize: 28, fontWeight: 900, color: "#111827", margin: 0 }}>{data.totalUsers}</p>
            <p style={{ fontSize: 12, fontWeight: 700, color: "#6B7280", margin: "4px 0 0" }}>👥 Нийт ажилтан</p>
          </div>
          <div style={{ background: "white", borderRadius: 20, padding: "18px", border: "1px solid #E5E7EB", textAlign: "center" }}>
            <p style={{ fontSize: 28, fontWeight: 900, color: "#22C55E", margin: 0 }}>{data.activeUsers} <span style={{ fontSize: 14, color: "#6B7280" }}>({activePercent}%)</span></p>
            <p style={{ fontSize: 12, fontWeight: 700, color: "#6B7280", margin: "4px 0 0" }}>✅ Идэвхтэй (7 хоног)</p>
          </div>
          <div style={{ background: "white", borderRadius: 20, padding: "18px", border: "1px solid #E5E7EB", textAlign: "center" }}>
            <p style={{ fontSize: 28, fontWeight: 900, color: "#F59E0B", margin: 0 }}>{data.avgStreak}</p>
            <p style={{ fontSize: 12, fontWeight: 700, color: "#6B7280", margin: "4px 0 0" }}>🔥 Дундаж streak</p>
          </div>
          <div style={{ background: "white", borderRadius: 20, padding: "18px", border: "1px solid #E5E7EB", textAlign: "center" }}>
            <p style={{ fontSize: 28, fontWeight: 900, color: data.avgWeightLoss <= 0 ? "#22C55E" : "#EF4444", margin: 0 }}>{data.avgWeightLoss}кг</p>
            <p style={{ fontSize: 12, fontWeight: 700, color: "#6B7280", margin: "4px 0 0" }}>⚖️ Дундаж жин хасалт</p>
          </div>
          <div style={{ background: "white", borderRadius: 20, padding: "18px", border: "1px solid #E5E7EB", textAlign: "center" }}>
            <p style={{ fontSize: 28, fontWeight: 900, color: "#111827", margin: 0 }}>{data.mealPlanUsage}<span style={{ fontSize: 16, color: "#9CA3AF" }}>/{data.totalUsers}</span></p>
            <p style={{ fontSize: 12, fontWeight: 700, color: "#6B7280", margin: "4px 0 0" }}>🥗 Meal plan</p>
          </div>
          <div style={{ background: "white", borderRadius: 20, padding: "18px", border: "1px solid #E5E7EB", textAlign: "center" }}>
            <p style={{ fontSize: 28, fontWeight: 900, color: "#111827", margin: 0 }}>{data.dailyDozenAvg}<span style={{ fontSize: 16, color: "#9CA3AF" }}>/12</span></p>
            <p style={{ fontSize: 12, fontWeight: 700, color: "#6B7280", margin: "4px 0 0" }}>📋 Daily Dozen</p>
          </div>
        </div>

        {/* Members */}
        <div>
          <h2 style={{ fontSize: 17, fontWeight: 800, color: "#111827", marginBottom: 12 }}>Гишүүд</h2>
          <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
            {data.members.map((m, i) => {
              const active = m.lastActive && (Date.now() - new Date(m.lastActive).getTime()) < 7 * 24 * 60 * 60 * 1000
              return (
                <div key={i} style={{
                  display: "flex", alignItems: "center", gap: 12,
                  background: "white", borderRadius: 16, padding: "12px 16px",
                  border: "1px solid #E5E7EB",
                }}>
                  <div style={{ width: 36, height: 36, borderRadius: "50%", background: "linear-gradient(135deg, #22C55E, #15803D)", display: "flex", alignItems: "center", justifyContent: "center", color: "white", fontSize: 14, fontWeight: 800, flexShrink: 0 }}>
                    {(m.name || "?")[0]}
                  </div>
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <p style={{ margin: 0, fontSize: 14, fontWeight: 700, color: "#111827" }}>{m.name}</p>
                    <p style={{ margin: "2px 0 0", fontSize: 12, color: "#6B7280" }}>
                      🔥 {m.streakDays} хоног · {m.weightLoss !== 0 ? `${m.weightLoss}кг` : "—"}
                    </p>
                  </div>
                  <span style={{
                    fontSize: 11, fontWeight: 700, padding: "3px 10px", borderRadius: 999,
                    background: active ? "#F0FDF4" : "#FEF3C7",
                    color: active ? "#15803D" : "#92400E",
                    whiteSpace: "nowrap",
                  }}>
                    {active ? "✅ Идэвхтэй" : "⚠️ Идэвхгүй"}
                  </span>
                </div>
              )
            })}
          </div>
        </div>

        {/* Export buttons */}
        <div style={{ display: "flex", gap: 12 }}>
          <button
            onClick={printReport}
            style={{ flex: 1, padding: "14px", borderRadius: 16, border: "1.5px solid #22C55E", background: "white", color: "#15803D", fontWeight: 700, fontSize: 14, cursor: "pointer" }}
          >
            📊 PDF тайлан татах
          </button>
          <button
            onClick={downloadCSV}
            style={{ flex: 1, padding: "14px", borderRadius: 16, border: "1.5px solid #111827", background: "#111827", color: "white", fontWeight: 700, fontSize: 14, cursor: "pointer" }}
          >
            📥 Excel татах
          </button>
        </div>

      </div>
    </div>
  )
}
