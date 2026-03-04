"use client"
import { useState } from "react"

interface WeightLogItem {
  id: string
  weight: number
  photoUrl: string | null
  isWeeklyCheck: boolean
  createdAt: string
  prevWeight: number | null
  change: number | null
  expectedReward: string | null
  expectedCashback: number
  user: { id: string; name: string | null; phone: string }
}

const REWARD_LABEL: Record<string, string> = {
  GOLD: "🥇 10,000₮", SILVER: "🥈 5,000₮", BRONZE: "🥉 Badge", NONE: "❌ Шагналгүй",
}

export function AdminWeightLogsClient({ logs }: { logs: WeightLogItem[] }) {
  const [list, setList] = useState(logs)
  const [loading, setLoading] = useState<string | null>(null)
  const [cronResult, setCronResult] = useState<string | null>(null)
  const [cronLoading, setCronLoading] = useState(false)
  const [rejectId, setRejectId] = useState<string | null>(null)
  const [rejectReason, setRejectReason] = useState("")

  const approve = async (id: string) => {
    setLoading(id)
    const res = await fetch(`/api/admin/weight-logs/${id}/approve`, { method: "POST" })
    if (res.ok) setList(prev => prev.filter(l => l.id !== id))
    setLoading(null)
  }

  const reject = async (id: string) => {
    setLoading(id)
    const res = await fetch(`/api/admin/weight-logs/${id}/reject`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ reason: rejectReason }),
    })
    if (res.ok) {
      setList(prev => prev.filter(l => l.id !== id))
      setRejectId(null)
      setRejectReason("")
    }
    setLoading(null)
  }

  const runWeeklyCron = async () => {
    setCronLoading(true)
    setCronResult(null)
    try {
      const res = await fetch("/api/cron/weekly-reward", {
        method: "POST",
        headers: { "x-cron-secret": "joyfit-cron-2026" },
      })
      const data = await res.json()
      if (data.success) {
        setCronResult(`✅ ${data.processed} хэрэглэгч шагнагдлаа, нийт ${data.totalCashback?.toLocaleString() || 0}₮ олгогдлоо`)
      } else {
        setCronResult(`❌ ${data.error || "Алдаа"}`)
      }
    } catch {
      setCronResult("❌ Сүлжээний алдаа")
    }
    setCronLoading(false)
  }

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 16, padding: 16 }}>
      {/* Weekly reward trigger */}
      <div style={{
        background: "linear-gradient(135deg, #FEF3C7, #FDE68A)", borderRadius: 20,
        padding: 20, border: "1.5px solid #F59E0B",
      }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 12 }}>
          <div>
            <p style={{ margin: "0 0 4px", fontSize: 16, fontWeight: 800, color: "#92400E" }}>🏆 Долоо хоногийн шагнал тооцох</p>
            <p style={{ margin: 0, fontSize: 12, color: "#A16207" }}>Бүх идэвхтэй хэрэглэгчдийн жин хасалтыг тооцно</p>
          </div>
          <button
            onClick={runWeeklyCron}
            disabled={cronLoading}
            style={{
              padding: "12px 24px", borderRadius: 14, border: "none",
              background: cronLoading ? "#D1D5DB" : "#F59E0B", color: "white",
              fontWeight: 800, fontSize: 14, cursor: cronLoading ? "not-allowed" : "pointer",
            }}
          >
            {cronLoading ? "Тооцож байна..." : "🏆 Тооцох"}
          </button>
        </div>
        {cronResult && (
          <p style={{ margin: "12px 0 0", fontSize: 13, fontWeight: 700, color: "#92400E", background: "rgba(255,255,255,.5)", borderRadius: 10, padding: "8px 12px" }}>
            {cronResult}
          </p>
        )}
      </div>

      {list.length === 0 ? (
        <div style={{ textAlign: "center", padding: 48, color: "#9CA3AF" }}>
          <p style={{ fontSize: 40, marginBottom: 8 }}>✅</p>
          <p>PENDING жинлэлт байхгүй</p>
        </div>
      ) : (
        list.map(log => (
          <div key={log.id} style={{
            background: "white", borderRadius: 20,
            border: `1.5px solid ${log.isWeeklyCheck ? "#FDE68A" : "#E5E7EB"}`,
            overflow: "hidden",
          }}>
            {/* Weekly badge */}
            {log.isWeeklyCheck && (
              <div style={{ background: "linear-gradient(135deg, #FEF3C7, #FDE68A)", padding: "6px 20px", display: "flex", alignItems: "center", gap: 6 }}>
                <span style={{ fontSize: 14 }}>📸</span>
                <span style={{ fontSize: 12, fontWeight: 800, color: "#92400E" }}>7 хоногийн баталгаажуулалт</span>
                {log.expectedReward && (
                  <span style={{ marginLeft: "auto", fontSize: 12, fontWeight: 700, color: "#92400E" }}>
                    {REWARD_LABEL[log.expectedReward]}
                  </span>
                )}
              </div>
            )}

            {/* Photo */}
            {log.photoUrl ? (
              <div style={{ background: "#F9FAFB", padding: 12, textAlign: "center" }}>
                <img src={log.photoUrl} alt="Weight photo" style={{ maxWidth: "100%", maxHeight: 260, borderRadius: 12, objectFit: "contain" }} />
              </div>
            ) : log.isWeeklyCheck ? (
              <div style={{ background: "#FEF2F2", padding: 16, textAlign: "center" }}>
                <p style={{ margin: 0, fontSize: 13, color: "#DC2626", fontWeight: 600 }}>⚠️ Зураг байхгүй</p>
              </div>
            ) : null}

            <div style={{ padding: "16px 20px" }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", flexWrap: "wrap", gap: 12 }}>
                <div>
                  <p style={{ margin: "0 0 2px", fontSize: 16, fontWeight: 800 }}>
                    {log.user?.name || "—"} · {log.weight} кг
                  </p>
                  <p style={{ margin: "0 0 4px", fontSize: 13, color: "#6B7280" }}>{log.user?.phone}</p>

                  <div style={{ display: "flex", gap: 8, alignItems: "center", flexWrap: "wrap" }}>
                    <span style={{ fontSize: 12, color: "#9CA3AF" }}>
                      {new Date(log.createdAt).toISOString().slice(0, 16).replace("T", " ")}
                    </span>

                    {log.prevWeight !== null && (
                      <span style={{ fontSize: 12, color: "#6B7280" }}>
                        Өмнөх: {log.prevWeight}кг
                      </span>
                    )}

                    {log.change !== null && (
                      <span style={{
                        fontSize: 12, fontWeight: 700, padding: "2px 8px", borderRadius: 999,
                        background: log.change > 0 ? "#F0FDF4" : log.change < 0 ? "#FEF2F2" : "#F3F4F6",
                        color: log.change > 0 ? "#22C55E" : log.change < 0 ? "#EF4444" : "#6B7280",
                      }}>
                        {log.change > 0 ? `-${log.change}` : log.change < 0 ? `+${Math.abs(log.change)}` : "0"} кг
                      </span>
                    )}
                  </div>
                </div>

                <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
                  <div style={{ display: "flex", gap: 8 }}>
                    <button
                      onClick={() => approve(log.id)}
                      disabled={!!loading}
                      style={{
                        padding: "10px 18px", borderRadius: 12, border: "none",
                        background: loading === log.id ? "#D1D5DB" : "#22C55E", color: "white",
                        fontWeight: 700, fontSize: 13, cursor: loading ? "not-allowed" : "pointer",
                      }}
                    >
                      ✅ Зөвшөөрөх
                    </button>
                    <button
                      onClick={() => setRejectId(rejectId === log.id ? null : log.id)}
                      disabled={!!loading}
                      style={{
                        padding: "10px 18px", borderRadius: 12,
                        border: "1.5px solid #FCA5A5", background: "#FEF2F2",
                        color: "#DC2626", fontWeight: 700, fontSize: 13,
                        cursor: loading ? "not-allowed" : "pointer",
                      }}
                    >
                      ❌ Татгалзах
                    </button>
                  </div>

                  {rejectId === log.id && (
                    <div style={{ display: "flex", gap: 6 }}>
                      <input
                        placeholder="Шалтгаан (заавал биш)"
                        value={rejectReason}
                        onChange={e => setRejectReason(e.target.value)}
                        style={{ flex: 1, padding: "8px 12px", borderRadius: 10, border: "1.5px solid #E5E7EB", fontSize: 12, fontFamily: "inherit", outline: "none" }}
                      />
                      <button
                        onClick={() => reject(log.id)}
                        style={{ padding: "8px 14px", borderRadius: 10, border: "none", background: "#DC2626", color: "white", fontWeight: 700, fontSize: 12, cursor: "pointer" }}
                      >
                        Илгээх
                      </button>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        ))
      )}
    </div>
  )
}
