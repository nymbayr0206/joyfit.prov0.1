"use client"
import { useState, useRef } from "react"

export function ProgressScreen({ weightLogs, user }: { weightLogs: any[], user: any }) {
  const [logs, setLogs] = useState(weightLogs)
  const [weight, setWeight] = useState("")
  const [photo, setPhoto] = useState<File | null>(null)
  const [uploading, setUploading] = useState(false)
  const [success, setSuccess] = useState(false)
  const fileRef = useRef<HTMLInputElement>(null)

  const submitWeight = async () => {
    if (!weight || !photo) return
    setUploading(true)
    const fd = new FormData()
    fd.append("weight", weight)
    fd.append("photo", photo)
    const res = await fetch("/api/weight", { method: "POST", body: fd })
    if (res.ok) {
      const log = await res.json()
      setLogs(prev => [log, ...prev])
      setWeight("")
      setPhoto(null)
      setSuccess(true)
      setTimeout(() => setSuccess(false), 3000)
    }
    setUploading(false)
  }

  const latestWeight = logs.find(l => l.status === "APPROVED")?.weight || user?.currentWeight
  const startWeight = user?.currentWeight || 80
  const targetWeight = user?.targetWeight || 70
  const totalToLose = Math.abs(startWeight - targetWeight)
  const lost = latestWeight ? Math.max(0, startWeight - latestWeight) : 0
  const progressPct = totalToLose > 0 ? Math.min(100, Math.round(lost / totalToLose * 100)) : 0

  return (
    <div className="screen active animate-fade-in flex-col">
      <div className="screen-header">
        <div>
          <h1 style={{ fontSize: "2rem", fontWeight: "800" }}>Ахиц дэвшил</h1>
          <p style={{ color: "var(--text-second)", marginTop: "4px" }}>Жингийн өөрчлөлт</p>
        </div>
      </div>

      <div className="screen-body flex-col gap-5">

        {/* Weight progress */}
        <div className="weight-entry-card">
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: "16px", marginBottom: "20px" }}>
            {[
              { label: "Одоогийн жин", val: latestWeight ? `${latestWeight} кг` : "—" },
              { label: "Зорилтын жин", val: targetWeight ? `${targetWeight} кг` : "—" },
              { label: "Хасагдсан", val: lost > 0 ? `-${lost.toFixed(1)} кг` : "—", color: "var(--brand)" },
            ].map(s => (
              <div key={s.label} style={{ textAlign: "center" }}>
                <div style={{ fontSize: "1.5rem", fontWeight: "800", color: s.color || "var(--text-primary)" }}>{s.val}</div>
                <div style={{ fontSize: "11px", color: "var(--text-second)", marginTop: "4px", fontWeight: "600" }}>{s.label}</div>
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

        {/* Submit weight */}
        <div className="card card-body">
          <div className="weight-entry-title">⚖️ Жин бүртгэх</div>

          <div style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
            <div className="input-group">
              <label className="input-label">Жин (кг)</label>
              <input className="input" type="number" value={weight} onChange={e => setWeight(e.target.value)} placeholder="70.5" step="0.1" />
            </div>

            <div>
              <label style={{ fontSize: "13px", fontWeight: "600", display: "block", marginBottom: "6px" }}>📸 Жингийн зураг (шаардлагатай)</label>
              <div onClick={() => fileRef.current?.click()} style={{ padding: "20px", background: photo ? "#f0fdf4" : "var(--neutral-100,#f1f5f9)", borderRadius: "16px", textAlign: "center", cursor: "pointer", border: `2px dashed ${photo ? "var(--brand)" : "var(--neutral-300,#cbd5e1)"}`, transition: "all 200ms" }}>
                <div style={{ fontSize: "28px" }}>{photo ? "✅" : "📷"}</div>
                <div style={{ fontSize: "13px", fontWeight: "600", marginTop: "6px", color: photo ? "var(--brand)" : "var(--text-second)" }}>{photo ? photo.name : "Зураг сонгох"}</div>
              </div>
              <input ref={fileRef} type="file" accept="image/*" style={{ display: "none" }} onChange={e => setPhoto(e.target.files?.[0] || null)} />
            </div>

            {success && (
              <div style={{ background: "#f0fdf4", border: "1px solid var(--brand)", borderRadius: "12px", padding: "12px 16px", fontSize: "14px", color: "var(--brand-dk,#15a34a)", fontWeight: "600" }}>
                ✓ Жин илгээгдлээ · Admin шалгана
              </div>
            )}

            <button onClick={submitWeight} disabled={!weight || !photo || uploading}
              style={{ padding: "14px", borderRadius: "9999px", fontSize: "15px", fontWeight: "700", background: !weight || !photo ? "var(--neutral-300,#cbd5e1)" : "var(--brand)", color: !weight || !photo ? "var(--neutral-400)" : "white", border: "none", cursor: !weight || !photo ? "not-allowed" : "pointer", transition: "all 200ms" }}>
              {uploading ? "Илгээж байна..." : "Илгээх"}
            </button>
          </div>
        </div>

        {/* Weight logs */}
        {logs.length > 0 && (
          <div>
            <div className="section-hd"><span className="section-title">📊 Жингийн түүх</span></div>
            <div className="flex-col gap-3">
              {logs.map((log, i) => {
                const prev = logs[i + 1]
                const diff = prev ? (log.weight - prev.weight).toFixed(1) : null
                return (
                  <div key={log.id} className="weight-log-item">
                    <div>
                      <div className="weight-log-date">{new Date(log.createdAt).toLocaleDateString("mn-MN")}</div>
                      <div className="weight-log-val">{log.weight} кг</div>
                    </div>
                    <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                      {diff !== null && (
                        <span className={`weight-log-change ${parseFloat(diff) <= 0 ? "down" : "up"}`}>
                          {parseFloat(diff) <= 0 ? "↓" : "↑"} {Math.abs(parseFloat(diff))} кг
                        </span>
                      )}
                      <span style={{ fontSize: "11px", fontWeight: "700", padding: "4px 10px", borderRadius: "9999px", background: log.status === "APPROVED" ? "#f0fdf4" : log.status === "REJECTED" ? "#fee2e2" : "var(--neutral-100,#f1f5f9)", color: log.status === "APPROVED" ? "var(--brand)" : log.status === "REJECTED" ? "#ef4444" : "var(--text-second)" }}>
                        {log.status === "APPROVED" ? "✓ Баталгаажсан" : log.status === "REJECTED" ? "✗ Татгалзсан" : "⏳ Хүлээж байна"}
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