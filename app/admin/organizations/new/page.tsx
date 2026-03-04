"use client"
import { useState } from "react"
import { useRouter } from "next/navigation"

export default function NewOrganizationPage() {
  const router = useRouter()
  const [name, setName] = useState("")
  const [code, setCode] = useState("CORP-")
  const [contactName, setContactName] = useState("")
  const [contactEmail, setContactEmail] = useState("")
  const [contactPhone, setContactPhone] = useState("")
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState("")
  const [codeAvailable, setCodeAvailable] = useState<boolean | null>(null)

  const checkCode = async (val: string) => {
    if (val.length < 4) { setCodeAvailable(null); return }
    try {
      const res = await fetch(`/api/admin/org/check-code?code=${encodeURIComponent(val)}`)
      const data = await res.json()
      setCodeAvailable(data.available)
    } catch {
      setCodeAvailable(null)
    }
  }

  const handleSubmit = async () => {
    if (!name.trim() || !code.trim() || !contactName.trim() || !contactEmail.trim() || !contactPhone.trim()) {
      setError("Бүх талбарыг бөглөнө үү")
      return
    }
    setSaving(true)
    setError("")
    try {
      const res = await fetch("/api/admin/org/create", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: name.trim(), code: code.trim().toUpperCase(), contactName: contactName.trim(), contactEmail: contactEmail.trim(), contactPhone: contactPhone.trim() }),
      })
      if (res.ok) {
        router.push("/admin/organizations")
      } else {
        const data = await res.json()
        setError(data.error || "Алдаа гарлаа")
      }
    } catch {
      setError("Сүлжээний алдаа")
    }
    setSaving(false)
  }

  const inputStyle: React.CSSProperties = {
    width: "100%", padding: "12px 16px", borderRadius: 14,
    border: "1.5px solid #E5E7EB", fontSize: 15, fontFamily: "inherit",
    outline: "none", background: "#F9FAFB",
  }

  return (
    <div className="screen active flex-col">
      <div className="screen-header">
        <div>
          <h1 style={{ fontSize: "1.75rem", fontWeight: 800 }}>Шинэ байгууллага</h1>
          <p style={{ color: "var(--text-second)", marginTop: 4 }}>Байгууллагын мэдээлэл оруулах</p>
        </div>
      </div>

      <div className="screen-body" style={{ padding: 20, maxWidth: 500 }}>
        <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
          <div>
            <label style={{ fontSize: 13, fontWeight: 700, color: "#374151", display: "block", marginBottom: 6 }}>Байгууллагын нэр *</label>
            <input style={inputStyle} placeholder="Дархан Нэхмэл ХХК" value={name} onChange={e => setName(e.target.value)} />
          </div>

          <div>
            <label style={{ fontSize: 13, fontWeight: 700, color: "#374151", display: "block", marginBottom: 6 }}>Код *</label>
            <input
              style={{ ...inputStyle, textTransform: "uppercase", letterSpacing: "0.08em", fontWeight: 800 }}
              placeholder="CORP-DARKHAN"
              value={code}
              onChange={e => {
                const v = e.target.value.toUpperCase()
                setCode(v)
                setCodeAvailable(null)
              }}
              onBlur={() => checkCode(code)}
            />
            {codeAvailable === true && (
              <p style={{ fontSize: 12, color: "#22C55E", fontWeight: 600, margin: "4px 0 0" }}>✅ Код сул байна</p>
            )}
            {codeAvailable === false && (
              <p style={{ fontSize: 12, color: "#EF4444", fontWeight: 600, margin: "4px 0 0" }}>❌ Код аль хэдийн бүртгэлтэй</p>
            )}
          </div>

          <div>
            <label style={{ fontSize: 13, fontWeight: 700, color: "#374151", display: "block", marginBottom: 6 }}>Холбоо барих нэр *</label>
            <input style={inputStyle} placeholder="HR Manager" value={contactName} onChange={e => setContactName(e.target.value)} />
          </div>

          <div>
            <label style={{ fontSize: 13, fontWeight: 700, color: "#374151", display: "block", marginBottom: 6 }}>И-мэйл *</label>
            <input style={inputStyle} type="email" placeholder="hr@company.mn" value={contactEmail} onChange={e => setContactEmail(e.target.value)} />
          </div>

          <div>
            <label style={{ fontSize: 13, fontWeight: 700, color: "#374151", display: "block", marginBottom: 6 }}>Утас *</label>
            <input style={inputStyle} type="tel" placeholder="99112233" value={contactPhone} onChange={e => setContactPhone(e.target.value)} />
          </div>

          {error && (
            <p style={{ color: "#EF4444", fontSize: 13, fontWeight: 600, textAlign: "center" }}>{error}</p>
          )}

          <div style={{ display: "flex", gap: 12, marginTop: 8 }}>
            <button
              onClick={() => router.push("/admin/organizations")}
              style={{ flex: 1, padding: 14, borderRadius: 14, border: "1.5px solid #E5E7EB", background: "white", fontWeight: 700, fontSize: 14, cursor: "pointer" }}
            >
              ← Буцах
            </button>
            <button
              onClick={handleSubmit}
              disabled={saving}
              style={{
                flex: 1, padding: 14, borderRadius: 14, border: "none",
                background: saving ? "#D1D5DB" : "#22C55E", color: "white",
                fontWeight: 700, fontSize: 14, cursor: saving ? "not-allowed" : "pointer",
              }}
            >
              {saving ? "Хадгалж байна..." : "Хадгалах"}
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}
