"use client"
import { useState, useEffect } from "react"
import { useRouter, useParams } from "next/navigation"
import Link from "next/link"

interface Member {
  id: string
  name: string | null
  phone: string
  streakDays: number
  lastActive: string | null
  firstWeight: number | null
  latestWeight: number | null
  weightChange: number | null
  hasMealPlan: boolean
  dailyDozenAvg: number
  isActive: boolean
  createdAt: string
}

interface OrgDetail {
  org: {
    id: string; name: string; code: string
    contactName: string; contactEmail: string; contactPhone: string
    isActive: boolean; createdAt: string
  }
  stats: {
    totalUsers: number; activeUsers: number; activePercent: number
    avgStreak: number; avgWeightLoss: number
    mealPlanUsage: number; dailyDozenAvg: number
  }
  members: Member[]
}

export default function OrgDetailPage() {
  const router = useRouter()
  const { id } = useParams<{ id: string }>()
  const [data, setData] = useState<OrgDetail | null>(null)
  const [loading, setLoading] = useState(true)
  const [editing, setEditing] = useState(false)
  const [editName, setEditName] = useState("")
  const [editContact, setEditContact] = useState("")
  const [editEmail, setEditEmail] = useState("")
  const [editPhone, setEditPhone] = useState("")
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    fetch(`/api/admin/org/${id}/detail`)
      .then(r => r.json())
      .then(d => {
        setData(d)
        setEditName(d.org.name)
        setEditContact(d.org.contactName)
        setEditEmail(d.org.contactEmail)
        setEditPhone(d.org.contactPhone)
      })
      .catch(() => {})
      .finally(() => setLoading(false))
  }, [id])

  const handleSave = async () => {
    setSaving(true)
    const res = await fetch(`/api/admin/org/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name: editName, contactName: editContact, contactEmail: editEmail, contactPhone: editPhone }),
    })
    if (res.ok && data) {
      setData({
        ...data,
        org: { ...data.org, name: editName, contactName: editContact, contactEmail: editEmail, contactPhone: editPhone },
      })
      setEditing(false)
    }
    setSaving(false)
  }

  const handleDeactivate = async () => {
    if (!data || !confirm(`"${data.org.name}"-г идэвхгүй болгох уу?`)) return
    const res = await fetch(`/api/admin/org/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ isActive: !data.org.isActive }),
    })
    if (res.ok) {
      setData({ ...data, org: { ...data.org, isActive: !data.org.isActive } })
    }
  }

  const downloadCSV = () => {
    if (!data) return
    const BOM = "\uFEFF"
    const header = "Нэр,Утас,Streak,Сүүлд идэвхтэй,Эхний жин,Одоогийн жин,Жин өөрчлөлт,Meal plan,Daily Dozen дундаж,Бүртгэсэн огноо"
    const rows = data.members.map(m =>
      [
        m.name || "-",
        m.phone,
        m.streakDays,
        m.lastActive ? fmtDate(m.lastActive) : "-",
        m.firstWeight ?? "-",
        m.latestWeight ?? "-",
        m.weightChange !== null ? `${m.weightChange > 0 ? "+" : ""}${m.weightChange}` : "-",
        m.hasMealPlan ? "Тийм" : "Үгүй",
        m.dailyDozenAvg,
        fmtDate(m.createdAt),
      ].join(",")
    )
    const csv = BOM + header + "\n" + rows.join("\n")
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" })
    const url = URL.createObjectURL(blob)
    const a = document.createElement("a")
    const month = new Date().toISOString().slice(0, 7)
    a.href = url
    a.download = `joyfit-${data.org.name.replace(/\s+/g, "-")}-${month}.csv`
    a.click()
    URL.revokeObjectURL(url)
  }

  const printReport = () => {
    window.print()
  }

  if (loading) {
    return (
      <div className="screen active flex-col">
        <div className="screen-body" style={{ padding: 40, textAlign: "center", color: "#9CA3AF" }}>Ачааллаж байна...</div>
      </div>
    )
  }
  if (!data) {
    return (
      <div className="screen active flex-col">
        <div className="screen-body" style={{ padding: 40, textAlign: "center", color: "#EF4444" }}>Байгууллага олдсонгүй</div>
      </div>
    )
  }

  const { org, stats, members } = data
  const fmtDate = (d: string) => {
    const dt = new Date(d)
    return `${dt.getFullYear()}.${String(dt.getMonth() + 1).padStart(2, "0")}.${String(dt.getDate()).padStart(2, "0")}`
  }

  return (
    <>
      <style>{`
        @media print {
          .no-print { display: none !important; }
          .print-only { display: block !important; }
          body { background: white !important; }
          .screen { box-shadow: none !important; }
        }
        .print-only { display: none; }
      `}</style>

      <div className="screen active flex-col">
        {/* Back nav */}
        <div className="no-print" style={{ padding: "12px 20px 0" }}>
          <Link href="/admin/organizations" style={{ fontSize: 13, color: "#6B7280", textDecoration: "none", fontWeight: 600 }}>
            ← Байгууллагууд
          </Link>
        </div>

        <div className="screen-body" style={{ padding: 20 }}>
          {/* ── Section 1: Org Info Header ── */}
          <div style={{
            background: "white", borderRadius: 20, padding: 24,
            border: "1.5px solid #E5E7EB", marginBottom: 20,
          }}>
            {!editing ? (
              <>
                <h1 style={{ fontSize: 24, fontWeight: 800, margin: "0 0 4px" }}>🏢 {org.name}</h1>
                <p style={{ fontSize: 14, color: "#6B7280", margin: "0 0 6px" }}>
                  Код: <strong style={{ color: "#111827", letterSpacing: "0.05em" }}>{org.code}</strong>
                </p>
                <p style={{ fontSize: 13, color: "#6B7280", margin: "0 0 2px" }}>📧 {org.contactEmail}</p>
                <p style={{ fontSize: 13, color: "#6B7280", margin: "0 0 8px" }}>📞 {org.contactPhone} · {org.contactName}</p>
                <div style={{ display: "flex", alignItems: "center", gap: 12, flexWrap: "wrap" }}>
                  <span style={{
                    fontSize: 12, fontWeight: 700, padding: "4px 12px", borderRadius: 999,
                    background: org.isActive ? "#F0FDF4" : "#FEF2F2",
                    color: org.isActive ? "#15803D" : "#DC2626",
                  }}>
                    {org.isActive ? "✅ Идэвхтэй" : "❌ Идэвхгүй"}
                  </span>
                  <span style={{ fontSize: 12, color: "#9CA3AF" }}>{fmtDate(org.createdAt)}-с</span>
                </div>
                <div className="no-print" style={{ display: "flex", gap: 8, marginTop: 16 }}>
                  <button onClick={() => setEditing(true)} style={btnSecondary}>✏️ Засах</button>
                  <button onClick={handleDeactivate} style={{ ...btnSecondary, background: org.isActive ? "#FEF2F2" : "#F0FDF4", color: org.isActive ? "#DC2626" : "#15803D" }}>
                    {org.isActive ? "🚫 Идэвхгүй болгох" : "✅ Идэвхжүүлэх"}
                  </button>
                </div>
              </>
            ) : (
              <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
                <input style={inputStyle} value={editName} onChange={e => setEditName(e.target.value)} placeholder="Нэр" />
                <input style={inputStyle} value={editContact} onChange={e => setEditContact(e.target.value)} placeholder="Холбоо барих нэр" />
                <input style={inputStyle} value={editEmail} onChange={e => setEditEmail(e.target.value)} placeholder="И-мэйл" type="email" />
                <input style={inputStyle} value={editPhone} onChange={e => setEditPhone(e.target.value)} placeholder="Утас" />
                <div style={{ display: "flex", gap: 8 }}>
                  <button onClick={() => setEditing(false)} style={btnSecondary}>Болих</button>
                  <button onClick={handleSave} disabled={saving} style={{ ...btnPrimary, opacity: saving ? 0.6 : 1 }}>
                    {saving ? "Хадгалж байна..." : "Хадгалах"}
                  </button>
                </div>
              </div>
            )}

            {/* Print-only header */}
            <div className="print-only" style={{ marginTop: 12 }}>
              <p style={{ fontSize: 12, color: "#6B7280" }}>Тайлан огноо: {fmtDate(new Date().toISOString())}</p>
            </div>
          </div>

          {/* ── Section 2: Stats Cards ── */}
          <div style={{
            display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12, marginBottom: 20,
          }}>
            <StatCard icon="👥" label="Нийт ажилтан" value={`${stats.totalUsers}`} />
            <StatCard icon="✅" label="Идэвхтэй (7 хоног)" value={`${stats.activeUsers} (${stats.activePercent}%)`} />
            <StatCard icon="🔥" label="Дундаж streak" value={`${stats.avgStreak} өдөр`} />
            <StatCard icon="⚖️" label="Жин хасалт" value={`${stats.avgWeightLoss > 0 ? "-" : stats.avgWeightLoss < 0 ? "+" : ""}${Math.abs(stats.avgWeightLoss)} кг`} color={stats.avgWeightLoss > 0 ? "#22C55E" : stats.avgWeightLoss < 0 ? "#EF4444" : "#6B7280"} />
            <StatCard icon="🥗" label="Meal plan" value={`${stats.mealPlanUsage}/${stats.totalUsers}`} />
            <StatCard icon="📋" label="Daily Dozen дундаж" value={`${stats.dailyDozenAvg}/12`} />
          </div>

          {/* ── Section 3: Members Table ── */}
          <div style={{ background: "white", borderRadius: 20, border: "1.5px solid #E5E7EB", overflow: "hidden", marginBottom: 20 }}>
            <div style={{ padding: "16px 20px", borderBottom: "1px solid #F3F4F6" }}>
              <h3 style={{ margin: 0, fontSize: 16, fontWeight: 800 }}>Гишүүд ({members.length})</h3>
            </div>
            <div style={{ overflowX: "auto" }}>
              <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 13 }}>
                <thead>
                  <tr style={{ background: "#F9FAFB" }}>
                    <th style={th}>#</th>
                    <th style={{ ...th, textAlign: "left" }}>Нэр</th>
                    <th style={th}>Streak</th>
                    <th style={th}>Сүүлд идэвхтэй</th>
                    <th style={th}>Жин өөрчлөлт</th>
                    <th style={th}>Meal plan</th>
                    <th style={th}>Daily Dozen</th>
                    <th style={th}>Төлөв</th>
                  </tr>
                </thead>
                <tbody>
                  {members.length === 0 ? (
                    <tr><td colSpan={8} style={{ padding: 32, textAlign: "center", color: "#9CA3AF" }}>Гишүүн байхгүй</td></tr>
                  ) : members.map((m, i) => (
                    <tr key={m.id} style={{ borderBottom: "1px solid #F3F4F6" }}>
                      <td style={td}>{i + 1}</td>
                      <td style={{ ...td, textAlign: "left", fontWeight: 700 }}>{m.name || "-"}</td>
                      <td style={td}>🔥 {m.streakDays}</td>
                      <td style={td}>{m.lastActive ? fmtDate(m.lastActive) : "-"}</td>
                      <td style={td}>
                        {m.weightChange !== null ? (
                          <span style={{ color: m.weightChange > 0 ? "#22C55E" : m.weightChange < 0 ? "#EF4444" : "#6B7280", fontWeight: 700 }}>
                            {m.weightChange > 0 ? `-${m.weightChange}` : m.weightChange < 0 ? `+${Math.abs(m.weightChange)}` : "0"}кг
                          </span>
                        ) : "—"}
                      </td>
                      <td style={td}>{m.hasMealPlan ? "✅" : "❌"}</td>
                      <td style={td}>{m.dailyDozenAvg}/12</td>
                      <td style={td}>
                        <span style={{
                          fontSize: 11, fontWeight: 700, padding: "3px 8px", borderRadius: 999,
                          background: m.isActive ? "#F0FDF4" : "#F3F4F6",
                          color: m.isActive ? "#15803D" : "#9CA3AF",
                        }}>
                          {m.isActive ? "Идэвхтэй" : "Идэвхгүй"}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* ── Section 4: Export ── */}
          <div className="no-print" style={{
            background: "white", borderRadius: 20, padding: 20,
            border: "1.5px solid #E5E7EB",
          }}>
            <h3 style={{ margin: "0 0 12px", fontSize: 15, fontWeight: 800 }}>Тайлан татах</h3>
            <div style={{ display: "flex", gap: 10 }}>
              <button onClick={printReport} style={btnSecondary}>🖨️ PDF хэвлэх</button>
              <button onClick={downloadCSV} style={btnPrimary}>📥 CSV татах</button>
            </div>
          </div>
        </div>
      </div>
    </>
  )
}

function StatCard({ icon, label, value, color }: { icon: string; label: string; value: string; color?: string }) {
  return (
    <div style={{
      background: "white", borderRadius: 16, padding: "16px 18px",
      border: "1.5px solid #E5E7EB",
    }}>
      <p style={{ margin: "0 0 6px", fontSize: 13, color: "#6B7280" }}>{icon} {label}</p>
      <p style={{ margin: 0, fontSize: 20, fontWeight: 800, color: color || "#111827" }}>{value}</p>
    </div>
  )
}

const inputStyle: React.CSSProperties = {
  width: "100%", padding: "10px 14px", borderRadius: 12,
  border: "1.5px solid #E5E7EB", fontSize: 14, fontFamily: "inherit", outline: "none",
}

const btnSecondary: React.CSSProperties = {
  padding: "10px 18px", borderRadius: 12, border: "1.5px solid #E5E7EB",
  background: "#F9FAFB", color: "#374151", fontWeight: 700, fontSize: 13, cursor: "pointer",
}

const btnPrimary: React.CSSProperties = {
  padding: "10px 18px", borderRadius: 12, border: "none",
  background: "#22C55E", color: "white", fontWeight: 700, fontSize: 13, cursor: "pointer",
}

const th: React.CSSProperties = {
  padding: "10px 12px", fontWeight: 700, color: "#6B7280",
  textAlign: "center", fontSize: 12, whiteSpace: "nowrap",
}

const td: React.CSSProperties = {
  padding: "10px 12px", textAlign: "center", whiteSpace: "nowrap",
}
