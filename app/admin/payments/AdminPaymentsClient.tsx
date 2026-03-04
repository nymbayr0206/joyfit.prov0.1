"use client"
import { useState } from "react"

export function AdminPaymentsClient({ paymentRequests }: { paymentRequests: any[] }) {
  const [list, setList] = useState(paymentRequests)
  const [loading, setLoading] = useState<string | null>(null)

  const approve = async (id: string) => {
    setLoading(id)
    const res = await fetch(`/api/admin/payment-requests/${id}/approve`, { method: "POST" })
    if (res.ok) setList(prev => prev.filter(p => p.id !== id))
    setLoading(null)
  }

  const reject = async (id: string) => {
    setLoading(id)
    const res = await fetch(`/api/admin/payment-requests/${id}/reject`, { method: "POST" })
    if (res.ok) setList(prev => prev.filter(p => p.id !== id))
    setLoading(null)
  }

  if (list.length === 0) {
    return <div className="stat-card" style={{ textAlign: "center", padding: 48, color: "var(--text-hint)" }}>PENDING төлбөрийн хүсэлт байхгүй</div>
  }

  return (
    <div className="flex-col gap-4">
      {list.map(p => (
        <div key={p.id} className="card card-body">
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", flexWrap: "wrap", gap: 16 }}>
            <div>
              <div className="stat-value" style={{ fontSize: "1.25rem" }}>{p.user?.name || "—"}</div>
              <div className="stat-label">{p.user?.phone}</div>
              <div style={{ marginTop: 6, fontSize: 13 }}>{p.amountMnt?.toLocaleString()} ₮ · {p.bankName} · {p.accountNumber}</div>
              <div style={{ marginTop: 4, fontSize: 12, color: "var(--text-hint)" }}>JOYFIT-{p.user?.id}</div>
              {p.screenshotUrl && (
                <a href={p.screenshotUrl} target="_blank" rel="noreferrer" className="section-action" style={{ display: "inline-block", marginTop: 8 }}>
                  📎 Баримт (зураг)
                </a>
              )}
              <div style={{ fontSize: 12, color: "var(--text-hint)", marginTop: 4 }}>{new Date(p.createdAt).toISOString().slice(0, 16).replace("T", " ")}</div>
            </div>
            <div style={{ display: "flex", gap: 8 }}>
              <button onClick={() => approve(p.id)} disabled={!!loading} className="btn btn-primary btn-sm">Батлах</button>
              <button onClick={() => reject(p.id)} disabled={!!loading} className="btn btn-danger btn-sm">Цуцлах</button>
            </div>
          </div>
        </div>
      ))}
    </div>
  )
}
