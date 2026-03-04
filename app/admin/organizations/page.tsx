"use client"
import { useState, useEffect } from "react"
import Link from "next/link"

interface Org {
  id: string
  name: string
  code: string
  contactName: string
  contactEmail: string
  contactPhone: string
  isActive: boolean
  memberCount: number
  createdAt: string
}

export default function AdminOrganizationsPage() {
  const [orgs, setOrgs] = useState<Org[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetch("/api/admin/org/list")
      .then(r => r.json())
      .then(setOrgs)
      .catch(() => {})
      .finally(() => setLoading(false))
  }, [])

  const toggleActive = async (id: string, currentActive: boolean) => {
    const res = await fetch(`/api/admin/org/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ isActive: !currentActive }),
    })
    if (res.ok) {
      setOrgs(prev => prev.map(o => o.id === id ? { ...o, isActive: !currentActive } : o))
    }
  }

  return (
    <div className="screen active flex-col">
      <div className="screen-header" style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
        <div>
          <h1 style={{ fontSize: "1.75rem", fontWeight: 800 }}>Байгууллагууд</h1>
          <p style={{ color: "var(--text-second)", marginTop: 4 }}>B2B байгууллагын удирдлага</p>
        </div>
        <Link
          href="/admin/organizations/new"
          style={{
            display: "inline-flex", alignItems: "center", gap: 6,
            background: "#22C55E", color: "white", padding: "10px 20px",
            borderRadius: 12, fontWeight: 700, fontSize: 14, textDecoration: "none",
          }}
        >
          + Шинэ нэмэх
        </Link>
      </div>

      <div className="screen-body" style={{ padding: 20 }}>
        {loading ? (
          <p style={{ textAlign: "center", color: "var(--text-hint)", padding: 40 }}>Ачааллаж байна...</p>
        ) : orgs.length === 0 ? (
          <div style={{ textAlign: "center", padding: 48, color: "var(--text-hint)" }}>
            <p style={{ fontSize: 40, marginBottom: 12 }}>🏢</p>
            <p>Байгууллага бүртгэгдээгүй байна</p>
          </div>
        ) : (
          <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
            {orgs.map(org => (
              <div
                key={org.id}
                onClick={() => window.location.href = `/admin/organizations/${org.id}`}
                style={{
                  background: "white", borderRadius: 20, padding: "18px 20px",
                  border: `1.5px solid ${org.isActive ? "#E5E7EB" : "#FEE2E2"}`,
                  opacity: org.isActive ? 1 : 0.65, cursor: "pointer",
                  transition: "box-shadow 0.15s",
                }}
                onMouseEnter={e => (e.currentTarget.style.boxShadow = "0 2px 12px rgba(0,0,0,0.08)")}
                onMouseLeave={e => (e.currentTarget.style.boxShadow = "none")}
              >
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", flexWrap: "wrap", gap: 12 }}>
                  <div>
                    <h3 style={{ fontSize: 17, fontWeight: 800, color: "#111827", margin: "0 0 4px" }}>
                      🏢 {org.name}
                    </h3>
                    <p style={{ fontSize: 13, color: "#6B7280", margin: "0 0 4px" }}>
                      Код: <strong style={{ color: "#111827" }}>{org.code}</strong> · {org.memberCount} ажилтан
                    </p>
                    <p style={{ fontSize: 12, color: "#9CA3AF", margin: 0 }}>
                      {org.contactName} · {org.contactPhone}
                    </p>
                    <span style={{
                      display: "inline-block", marginTop: 8, fontSize: 11, fontWeight: 700,
                      padding: "3px 10px", borderRadius: 999,
                      background: org.isActive ? "#F0FDF4" : "#FEF2F2",
                      color: org.isActive ? "#15803D" : "#DC2626",
                    }}>
                      {org.isActive ? "✅ Идэвхтэй" : "❌ Идэвхгүй"}
                    </span>
                  </div>
                  <div style={{ display: "flex", gap: 8, flexShrink: 0 }} onClick={e => e.stopPropagation()}>
                    <Link
                      href={`/admin/organizations/${org.id}`}
                      style={{
                        padding: "8px 14px", borderRadius: 10, fontSize: 13, fontWeight: 700,
                        background: "#22C55E", color: "white", textDecoration: "none",
                      }}
                    >
                      Харах →
                    </Link>
                    <button
                      onClick={() => toggleActive(org.id, org.isActive)}
                      style={{
                        padding: "8px 14px", borderRadius: 10, fontSize: 13, fontWeight: 700,
                        background: org.isActive ? "#FEF2F2" : "#F0FDF4",
                        color: org.isActive ? "#DC2626" : "#15803D",
                        border: "none", cursor: "pointer",
                      }}
                    >
                      {org.isActive ? "Идэвхгүй болгох" : "Идэвхжүүлэх"}
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
