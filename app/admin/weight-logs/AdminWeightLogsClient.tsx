"use client"
import { useState } from "react"

export function AdminWeightLogsClient({ logs }: { logs: any[] }) {
  const [list, setList] = useState(logs)
  const [loading, setLoading] = useState<string | null>(null)

  const approve = async (id: string) => {
    setLoading(id)
    const res = await fetch(`/api/admin/weight-logs/${id}/approve`, { method: "POST" })
    if (res.ok) setList(prev => prev.filter(l => l.id !== id))
    setLoading(null)
  }

  const reject = async (id: string) => {
    setLoading(id)
    const res = await fetch(`/api/admin/weight-logs/${id}/reject`, { method: "POST" })
    if (res.ok) setList(prev => prev.filter(l => l.id !== id))
    setLoading(null)
  }

  if (list.length === 0) {
    return <div className="stat-card" style={{ textAlign: "center", padding: 48, color: "var(--text-hint)" }}>PENDING жинлэлт байхгүй</div>
  }

  return (
    <div className="flex-col gap-4">
      {list.map(log => (
        <div key={log.id} className="card card-body">
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", flexWrap: "wrap", gap: 16 }}>
            <div>
              <div className="stat-value" style={{ fontSize: "1.25rem" }}>{log.user?.name || "—"}</div>
              <div className="stat-label">{log.user?.phone}</div>
              <div className="weight-log-val" style={{ marginTop: 8 }}>{log.weight} кг</div>
              {log.photoUrl && <a href={log.photoUrl} target="_blank" rel="noreferrer" className="section-action" style={{ display: "inline-block", marginTop: 8 }}>📷 Зураг</a>}
              <div style={{ fontSize: 12, color: "var(--text-hint)", marginTop: 4 }}>{new Date(log.createdAt).toLocaleString("mn-MN")}</div>
            </div>
            <div style={{ display: "flex", gap: 8 }}>
              <button onClick={() => approve(log.id)} disabled={!!loading} className="btn btn-primary btn-sm">Approve</button>
              <button onClick={() => reject(log.id)} disabled={!!loading} className="btn btn-danger btn-sm">Reject</button>
            </div>
          </div>
        </div>
      ))}
    </div>
  )
}
