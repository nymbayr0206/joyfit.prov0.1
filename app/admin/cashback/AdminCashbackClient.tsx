"use client"
import { useState } from "react"

export function AdminCashbackClient({ transactions }: { transactions: any[] }) {
  const [list, setList] = useState(transactions)
  const [loading, setLoading] = useState<string | null>(null)

  const approve = async (id: string) => {
    setLoading(id)
    const res = await fetch(`/api/admin/cashback/${id}/approve`, { method: "POST" })
    if (res.ok) setList(prev => prev.filter(t => t.id !== id))
    setLoading(null)
  }

  const reject = async (id: string) => {
    setLoading(id)
    const res = await fetch(`/api/admin/cashback/${id}/reject`, { method: "POST" })
    if (res.ok) setList(prev => prev.filter(t => t.id !== id))
    setLoading(null)
  }

  if (list.length === 0) {
    return <div className="stat-card" style={{ textAlign: "center", padding: 48, color: "var(--text-hint)" }}>PENDING хүсэлт байхгүй</div>
  }

  return (
    <div className="flex-col gap-4">
      {list.map(t => (
        <div key={t.id} className="card card-body">
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", flexWrap: "wrap", gap: 16 }}>
            <div>
              <div className="stat-value" style={{ fontSize: "1.25rem" }}>{t.user?.name || "—"}</div>
              <div className="stat-label">{t.user?.phone}</div>
              <div style={{ marginTop: 8, fontSize: 14 }}>{Math.abs(t.amount).toLocaleString()} ₮</div>
              <div style={{ fontSize: 13, color: "var(--text-second)" }}>{t.bankName} · {t.bankAccount}</div>
              <div style={{ fontSize: 12, color: "var(--text-hint)", marginTop: 4 }}>{new Date(t.createdAt).toISOString().slice(0, 16).replace("T", " ")}</div>
            </div>
            <div style={{ display: "flex", gap: 8 }}>
              <button onClick={() => approve(t.id)} disabled={!!loading} className="btn btn-primary btn-sm">Approve</button>
              <button onClick={() => reject(t.id)} disabled={!!loading} className="btn btn-danger btn-sm">Reject</button>
            </div>
          </div>
        </div>
      ))}
    </div>
  )
}
