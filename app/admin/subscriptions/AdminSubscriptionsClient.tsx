"use client"
import { useState } from "react"

export function AdminSubscriptionsClient({ users }: { users: any[] }) {
  const [list, setList] = useState(users)
  const [loading, setLoading] = useState<string | null>(null)
  const now = new Date()

  const cancel = async (userId: string) => {
    if (!confirm("Хэрэглэгчийн хугацааг цуцлах уу?")) return
    setLoading(userId)
    const res = await fetch(`/api/admin/subscriptions/${userId}/cancel`, { method: "POST" })
    if (res.ok) setList(prev => prev.map(u => u.id === userId ? { ...u, subscriptionEndsAt: null } : u))
    setLoading(null)
  }

  return (
    <div className="flex-col gap-4">
      {list.map(u => {
        const active = u.subscriptionEndsAt && new Date(u.subscriptionEndsAt) > now
        return (
          <div key={u.id} className="card card-body">
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 16 }}>
              <div>
                <div className="stat-value" style={{ fontSize: "1.25rem" }}>{u.name || "—"}</div>
                <div className="stat-label">{u.phone}</div>
                <div style={{ marginTop: 8, fontSize: 14, color: active ? "var(--brand)" : "var(--text-hint)" }}>
                  {u.subscriptionEndsAt ? new Date(u.subscriptionEndsAt).toLocaleDateString("mn-MN") : "Идэвхгүй"}
                </div>
              </div>
              {active && (
                <button onClick={() => cancel(u.id)} disabled={!!loading} className="btn btn-danger btn-sm">Цуцлах</button>
              )}
            </div>
          </div>
        )
      })}
    </div>
  )
}
