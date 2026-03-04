"use client"
import { useState, useRef, useEffect } from "react"
import { formatDate, formatDateShort } from "@/lib/format"

interface WeeklyStatus {
  state: "WAITING" | "CAN_SUBMIT" | "PENDING_APPROVAL" | "APPROVED" | "REJECTED"
  daysUntilEligible: number
  lastWeeklyLog: { id: string; weight: number; status: string; createdAt: string } | null
  nextAllowedDate: string | null
  prevApprovedWeight: number | null
  latestReward: { rewardType: string; cashback: number; weightLoss: number } | null
}

export function ProgressScreen({ weightLogs, user }: { weightLogs: any[]; user: any }) {
  const [logs, setLogs] = useState(weightLogs)

  // Daily weight
  const [dailyWeight, setDailyWeight] = useState("")
  const [dailySaving, setDailySaving] = useState(false)
  const [dailySuccess, setDailySuccess] = useState(false)

  // Weekly check
  const [weeklyWeight, setWeeklyWeight] = useState("")
  const [weeklyPhoto, setWeeklyPhoto] = useState<File | null>(null)
  const [weeklyUploading, setWeeklyUploading] = useState(false)
  const [weeklyError, setWeeklyError] = useState("")
  const [weeklySuccess, setWeeklySuccess] = useState(false)
  const weeklyFileRef = useRef<HTMLInputElement>(null)

  const [ws, setWs] = useState<WeeklyStatus | null>(null)

  useEffect(() => {
    fetch("/api/weight/weekly-status")
      .then(r => r.json())
      .then(setWs)
      .catch(() => {})
  }, [])

  const submitDailyWeight = async () => {
    if (!dailyWeight) return
    setDailySaving(true)
    const res = await fetch("/api/weight", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ weight: dailyWeight, isWeeklyCheck: false }),
    })
    if (res.ok) {
      const log = await res.json()
      setLogs(prev => [log, ...prev])
      setDailyWeight("")
      setDailySuccess(true)
      setTimeout(() => setDailySuccess(false), 3000)
    }
    setDailySaving(false)
  }

  const submitWeeklyCheck = async () => {
    if (!weeklyWeight || !weeklyPhoto) return
    setWeeklyUploading(true)
    setWeeklyError("")
    const fd = new FormData()
    fd.append("weight", weeklyWeight)
    fd.append("photo", weeklyPhoto)
    fd.append("isWeeklyCheck", "true")
    const res = await fetch("/api/weight", { method: "POST", body: fd })
    if (res.ok) {
      const log = await res.json()
      setLogs(prev => [log, ...prev])
      setWeeklyWeight("")
      setWeeklyPhoto(null)
      setWeeklySuccess(true)
      // Refresh weekly status
      fetch("/api/weight/weekly-status").then(r => r.json()).then(setWs).catch(() => {})
    } else {
      const data = await res.json()
      setWeeklyError(data.error || "Алдаа гарлаа")
    }
    setWeeklyUploading(false)
  }

  const latestWeight = logs.find((l: any) => l.status === "APPROVED")?.weight || user?.currentWeight
  const startWeight = user?.currentWeight || 80
  const targetWeight = user?.targetWeight || 70
  const totalToLose = Math.abs(startWeight - targetWeight)
  const lost = latestWeight ? Math.max(0, startWeight - latestWeight) : 0
  const progressPct = totalToLose > 0 ? Math.min(100, Math.round((lost / totalToLose) * 100)) : 0

  const nextDate = ws?.nextAllowedDate
    ? formatDateShort(ws.nextAllowedDate)
    : null

  return (
    <div className="screen active animate-fade-in flex-col">
      <div className="screen-header">
        <div>
          <h1 style={{ fontSize: "1.5rem", fontWeight: "800" }}>Ахиц дэвшил</h1>
          <p style={{ color: "var(--text-second)", marginTop: "4px", fontSize: 13 }}>Жингийн өөрчлөлт</p>
        </div>
      </div>

      <div className="screen-body flex-col gap-5">
        {/* Weight progress overview */}
        <div className="weight-entry-card">
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: "8px", marginBottom: "16px" }}>
            {[
              { label: "Одоогийн", val: latestWeight ? `${latestWeight}` : "—", unit: "кг" },
              { label: "Зорилтын", val: targetWeight ? `${targetWeight}` : "—", unit: "кг" },
              { label: "Хасагдсан", val: lost > 0 ? `-${lost.toFixed(1)}` : "—", unit: "кг", color: "var(--brand)" },
            ].map(s => (
              <div key={s.label} style={{ textAlign: "center" }}>
                <div style={{ fontSize: "1.25rem", fontWeight: "800", color: s.color || "var(--text-primary)" }}>
                  {s.val}<span style={{ fontSize: "0.75rem", fontWeight: 600, opacity: 0.6 }}>{s.unit}</span>
                </div>
                <div style={{ fontSize: "10px", color: "var(--text-second)", marginTop: "2px", fontWeight: "600" }}>{s.label}</div>
              </div>
            ))}
          </div>
          <div>
            <div style={{ display: "flex", justifyContent: "space-between", fontSize: "13px", fontWeight: "600", marginBottom: "8px" }}>
              <span>Зорилтын ахиц</span>
              <span style={{ color: "var(--brand)" }}>{progressPct}%</span>
            </div>
            <div style={{ height: "10px", background: "rgba(255,255,255,.5)", borderRadius: "9999px", overflow: "hidden" }}>
              <div style={{ height: "100%", background: "var(--brand)", borderRadius: "9999px", width: `${progressPct}%`, transition: "width 600ms" }} />
            </div>
          </div>
        </div>

        {/* ── Section 1: Daily weight (no photo) ── */}
        <div style={{ background: "white", borderRadius: 20, padding: 20, border: "1.5px solid #E5E7EB" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 14 }}>
            <span style={{ fontSize: 20 }}>⚖️</span>
            <span style={{ fontSize: 15, fontWeight: 800 }}>Өдөр тутмын жин</span>
          </div>
          <div style={{ display: "flex", gap: 10, alignItems: "center" }}>
            <input
              type="number" step="0.1" placeholder="76.5"
              value={dailyWeight} onChange={e => setDailyWeight(e.target.value)}
              style={{ flex: 1, padding: "12px 16px", borderRadius: 14, border: "1.5px solid #E5E7EB", fontSize: 16, fontWeight: 700, fontFamily: "inherit", outline: "none" }}
            />
            <span style={{ fontSize: 14, color: "#6B7280", fontWeight: 600 }}>кг</span>
            <button
              onClick={submitDailyWeight}
              disabled={!dailyWeight || dailySaving}
              style={{
                padding: "12px 20px", borderRadius: 14, border: "none",
                background: !dailyWeight ? "#E5E7EB" : "#22C55E", color: "white",
                fontWeight: 700, fontSize: 14, cursor: !dailyWeight ? "not-allowed" : "pointer",
              }}
            >
              {dailySaving ? "..." : "Хадгалах"}
            </button>
          </div>
          <p style={{ margin: "8px 0 0", fontSize: 11, color: "#9CA3AF" }}>Зураг шаардахгүй · Шууд хадгалагдана</p>
          {dailySuccess && (
            <p style={{ margin: "8px 0 0", fontSize: 13, color: "#22C55E", fontWeight: 700 }}>✓ Хадгалагдлаа</p>
          )}
        </div>

        {/* ── Section 2: Weekly check (with photo, states) ── */}
        <div style={{
          background: "white", borderRadius: 20, padding: 20,
          border: "1.5px solid #E5E7EB", boxShadow: "0 2px 8px rgba(0,0,0,.06)",
        }}>
          <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 16 }}>
            <span style={{ fontSize: 20 }}>📸</span>
            <span style={{ fontSize: 15, fontWeight: 800 }}>7 хоногийн баталгаажуулалт</span>
          </div>

          {/* STATE A: Waiting (< 5 days since registration) */}
          {ws?.state === "WAITING" && (
            <div style={{ background: "#F3F4F6", borderRadius: 16, padding: 20, textAlign: "center" }}>
              <p style={{ fontSize: 36, margin: "0 0 8px" }}>⏳</p>
              <p style={{ margin: "0 0 4px", fontSize: 20, fontWeight: 800, color: "#374151" }}>{ws.daysUntilEligible} хоног үлдлээ</p>
              <p style={{ margin: 0, fontSize: 13, color: "#6B7280" }}>Бүртгүүлснээс 5 хоногийн дараа идэвхжинэ</p>
            </div>
          )}

          {/* STATE B: Can submit */}
          {ws?.state === "CAN_SUBMIT" && (
            <>
              <p style={{ margin: "0 0 12px", fontSize: 13, color: "#6B7280" }}>
                Энэ долоо хоногийн жингээ зурагтай илгээнэ үү
              </p>

              <div style={{
                background: "linear-gradient(135deg, #FEF3C7, #FDE68A)", borderRadius: 14,
                padding: "12px 16px", marginBottom: 16,
              }}>
                <div style={{ display: "flex", flexDirection: "column", gap: 4, fontSize: 13 }}>
                  <span>🥇 ≥1кг хасвал → <strong>10,000₮</strong></span>
                  <span>🥈 ≥0.5кг хасвал → <strong>5,000₮</strong></span>
                  <span>🥉 {"<"}0.5кг хасвал → <strong>Badge</strong></span>
                </div>
              </div>

              <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
                <input
                  type="number" step="0.1" placeholder="Жин оруулах (кг)"
                  value={weeklyWeight} onChange={e => setWeeklyWeight(e.target.value)}
                  style={{ padding: "12px 16px", borderRadius: 14, border: "1.5px solid #E5E7EB", fontSize: 15, fontWeight: 700, fontFamily: "inherit", outline: "none" }}
                />

                <div
                  onClick={() => weeklyFileRef.current?.click()}
                  style={{
                    padding: 20, background: weeklyPhoto ? "#F0FDF4" : "#F9FAFB",
                    borderRadius: 16, textAlign: "center", cursor: "pointer",
                    border: `2px dashed ${weeklyPhoto ? "#22C55E" : "#D1D5DB"}`,
                  }}
                >
                  <div style={{ fontSize: 28 }}>{weeklyPhoto ? "✅" : "📷"}</div>
                  <div style={{ fontSize: 13, fontWeight: 600, marginTop: 6, color: weeklyPhoto ? "#22C55E" : "#6B7280" }}>
                    {weeklyPhoto ? weeklyPhoto.name : "Зураг сонгох"}
                  </div>
                </div>
                <input ref={weeklyFileRef} type="file" accept="image/*" style={{ display: "none" }} onChange={e => setWeeklyPhoto(e.target.files?.[0] || null)} />

                {weeklyError && (
                  <p style={{ margin: 0, fontSize: 13, color: "#EF4444", fontWeight: 600 }}>{weeklyError}</p>
                )}

                <button
                  onClick={submitWeeklyCheck}
                  disabled={!weeklyWeight || !weeklyPhoto || weeklyUploading}
                  style={{
                    padding: 14, borderRadius: 9999, border: "none", fontSize: 15, fontWeight: 700,
                    background: !weeklyWeight || !weeklyPhoto ? "#D1D5DB" : "#22C55E",
                    color: "white", cursor: !weeklyWeight || !weeklyPhoto ? "not-allowed" : "pointer",
                  }}
                >
                  {weeklyUploading ? "Илгээж байна..." : "📸 Илгээх"}
                </button>
              </div>
            </>
          )}

          {/* STATE C: Pending approval */}
          {ws?.state === "PENDING_APPROVAL" && (
            <div style={{ background: "#FFF7ED", borderRadius: 16, padding: 20, textAlign: "center" }}>
              <p style={{ fontSize: 36, margin: "0 0 8px" }}>⏳</p>
              <p style={{ margin: "0 0 4px", fontSize: 16, fontWeight: 800, color: "#92400E" }}>Баталгаажуулалт хүлээгдэж байна</p>
              <p style={{ margin: "0 0 8px", fontSize: 14, color: "#A16207" }}>
                {ws.lastWeeklyLog?.weight}кг илгээсэн
              </p>
              <p style={{ margin: 0, fontSize: 12, color: "#6B7280" }}>Admin баталгаажуулсны дараа cashback орно</p>
              {nextDate && (
                <p style={{ margin: "12px 0 0", fontSize: 12, color: "#9CA3AF" }}>Дараагийн илгээлт: {nextDate}</p>
              )}
            </div>
          )}

          {/* STATE D: Approved + reward */}
          {ws?.state === "APPROVED" && (
            <div style={{ background: "#F0FDF4", borderRadius: 16, padding: 20, textAlign: "center" }}>
              <p style={{ fontSize: 36, margin: "0 0 8px" }}>🎉</p>
              <p style={{ margin: "0 0 4px", fontSize: 16, fontWeight: 800, color: "#166534" }}>Баталгаажлаа!</p>
              <p style={{ margin: "0 0 8px", fontSize: 14, color: "#15803D" }}>
                {ws.lastWeeklyLog?.weight}кг ✅
              </p>
              {ws.latestReward && (
                <div style={{ background: "white", borderRadius: 12, padding: "10px 14px", display: "inline-block" }}>
                  <p style={{ margin: 0, fontSize: 14, fontWeight: 700 }}>
                    {ws.latestReward.rewardType === "GOLD" && "🥇"}
                    {ws.latestReward.rewardType === "SILVER" && "🥈"}
                    {ws.latestReward.rewardType === "BRONZE" && "🥉"}
                    {ws.latestReward.weightLoss > 0 ? ` -${ws.latestReward.weightLoss.toFixed(1)}кг хассан!` : " Жин хадгалсан"}
                  </p>
                  {ws.latestReward.cashback > 0 && (
                    <p style={{ margin: "4px 0 0", fontSize: 13, color: "#22C55E", fontWeight: 700 }}>
                      +{ws.latestReward.cashback.toLocaleString()}₮ wallet-д орлоо
                    </p>
                  )}
                </div>
              )}
              {nextDate && (
                <p style={{ margin: "12px 0 0", fontSize: 12, color: "#9CA3AF" }}>Дараагийн илгээлт: {nextDate}</p>
              )}
            </div>
          )}

          {/* STATE: Rejected */}
          {ws?.state === "REJECTED" && (
            <div style={{ background: "#FEF2F2", borderRadius: 16, padding: 20, textAlign: "center" }}>
              <p style={{ fontSize: 36, margin: "0 0 8px" }}>❌</p>
              <p style={{ margin: "0 0 4px", fontSize: 16, fontWeight: 800, color: "#DC2626" }}>Татгалзсан</p>
              <p style={{ margin: "0 0 8px", fontSize: 13, color: "#6B7280" }}>Зураг дахин илгээнэ үү</p>
              {nextDate && (
                <p style={{ margin: 0, fontSize: 12, color: "#9CA3AF" }}>Дараагийн илгээлт: {nextDate}</p>
              )}
            </div>
          )}

          {weeklySuccess && (
            <div style={{ marginTop: 12, background: "#F0FDF4", border: "1px solid #22C55E", borderRadius: 12, padding: "12px 16px", fontSize: 14, color: "#15803D", fontWeight: 600 }}>
              ✓ Жин илгээгдлээ · Admin шалгана
            </div>
          )}
        </div>

        {/* Weight history */}
        {logs.length > 0 && (
          <div>
            <div className="section-hd"><span className="section-title">📊 Жингийн түүх</span></div>
            <div className="flex-col gap-3">
              {logs.map((log: any, i: number) => {
                const prev = logs[i + 1]
                const diff = prev ? (log.weight - prev.weight).toFixed(1) : null
                return (
                  <div key={log.id} className="weight-log-item" style={{ flexWrap: "wrap", gap: 8, padding: "12px 14px" }}>
                    <div style={{ minWidth: 0 }}>
                      <div className="weight-log-date" style={{ display: "flex", alignItems: "center", flexWrap: "wrap", gap: 4 }}>
                        {formatDate(log.createdAt)}
                        {log.isWeeklyCheck && <span style={{ fontSize: 9, background: "#FEF3C7", color: "#92400E", padding: "1px 5px", borderRadius: 6, fontWeight: 700 }}>📸 7 хоног</span>}
                      </div>
                      <div className="weight-log-val" style={{ fontSize: "1.1rem" }}>{log.weight} кг</div>
                    </div>
                    <div style={{ display: "flex", alignItems: "center", gap: "6px", flexWrap: "wrap" }}>
                      {diff !== null && (
                        <span className={`weight-log-change ${parseFloat(diff) <= 0 ? "down" : "up"}`} style={{ fontSize: 11, padding: "3px 8px" }}>
                          {parseFloat(diff) <= 0 ? "↓" : "↑"} {Math.abs(parseFloat(diff))}кг
                        </span>
                      )}
                      <span style={{ fontSize: "10px", fontWeight: "700", padding: "3px 8px", borderRadius: "9999px", background: log.status === "APPROVED" ? "#f0fdf4" : log.status === "REJECTED" ? "#fee2e2" : "var(--neutral-100,#f1f5f9)", color: log.status === "APPROVED" ? "var(--brand)" : log.status === "REJECTED" ? "#ef4444" : "var(--text-second)" }}>
                        {log.status === "APPROVED" ? "✓" : log.status === "REJECTED" ? "✗" : "⏳"}
                      </span>
                    </div>
                  </div>
                )
              })}
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
