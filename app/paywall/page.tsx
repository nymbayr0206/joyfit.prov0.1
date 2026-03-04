"use client"
import { useState, useEffect, useRef } from "react"
import { useRouter } from "next/navigation"

const BENEFITS = [
  { emoji: "🤖", title: "AI Хоолны Төлөвлөгөө", desc: "Claude AI-аар 7 хоногийн персонал хоолны төлөвлөгөө" },
  { emoji: "📊", title: "Жин хяналт & Дүн шинжилгээ", desc: "Жингийн ахиц дэвшлийг хянах, cashback урамшуулал" },
  { emoji: "🛒", title: "Долоо хоногийн хөдөлгөөнт жагсаалт", desc: "AI-аас үүссэн орц материалын жагсаалт" },
  { emoji: "🌿", title: "Daily Dozen хяналт", desc: "Доктор Грегерийн 12 эрүүл хоолны зорилт" },
  { emoji: "💊", title: "Шим тэжээлийн дүн шинжилгээ", desc: "Уураг, нүүрс ус, өөх тос, калорийн хяналт" },
  { emoji: "🏆", title: "Badge & Cashback", desc: "Зорилгоо биелүүлбэл мөнгөн урамшуулал авах" },
]

const BANK_NAME = "Khaan Bank"
const ACCOUNT_NUMBER = "5990489788"
const ACCOUNT_NAME = "Damdindoo Nymbayar"
const PRICE = "89,000"
const SAMBAR = "Та гүйлгээний screenshot (баримт) зургаа оруулаад төлбөрөө баталгаажуулна уу."

export default function PaywallPage() {
  const router = useRouter()
  const [userId, setUserId] = useState<string | null>(null)
  const [copiedAccount, setCopiedAccount] = useState(false)
  const [copiedDesc, setCopiedDesc] = useState(false)
  const [screenshot, setScreenshot] = useState<File | null>(null)
  const [submitting, setSubmitting] = useState(false)
  const [success, setSuccess] = useState(false)
  const fileRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    fetch("/api/user/me")
      .then(r => r.ok ? r.json() : null)
      .then(u => u?.id && setUserId(u.id))
      .catch(() => {})
  }, [])

  const transferDescription = userId ? `JOYFIT-${userId}` : "JOYFIT-..."

  const copyAccount = () => {
    navigator.clipboard.writeText(ACCOUNT_NUMBER).then(() => {
      setCopiedAccount(true)
      setTimeout(() => setCopiedAccount(false), 2000)
    })
  }

  const copyDescription = () => {
    navigator.clipboard.writeText(transferDescription).then(() => {
      setCopiedDesc(true)
      setTimeout(() => setCopiedDesc(false), 2000)
    })
  }

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return
    const t = file.type.toLowerCase()
    const n = file.name.toLowerCase()
    if (
      t === "image/jpeg" || t === "image/png" || t === "image/webp" ||
      n.endsWith(".jpg") || n.endsWith(".jpeg") || n.endsWith(".png") || n.endsWith(".webp")
    ) {
      setScreenshot(file)
    } else {
      alert("Зөвхөн JPG, PNG эсвэл WEBP зураг оруулна уу.")
    }
  }

  const handleSubmit = async () => {
    if (!screenshot) {
      alert(SAMBAR)
      return
    }
    setSubmitting(true)
    try {
      const fd = new FormData()
      fd.append("screenshot", screenshot)
      const res = await fetch("/api/payment-request", { method: "POST", body: fd })
      const data = await res.json().catch(() => ({}))
      if (res.ok) {
        setSuccess(true)
        setTimeout(() => router.push("/"), 2000)
      } else {
        alert(data.error || "Алдаа гарлаа. Дахин оролдоно уу.")
      }
    } catch {
      alert("Сүлжээний алдаа. Дахин оролдоно уу.")
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div style={{
      minHeight: "100vh",
      background: "#F9FAFB",
      display: "flex",
      flexDirection: "column",
      alignItems: "center",
      padding: "0 0 40px",
      fontFamily: "'Inter', sans-serif",
    }}>
      {/* Header */}
      <div style={{
        width: "100%",
        maxWidth: 430,
        background: "linear-gradient(135deg, #22C55E 0%, #15803D 100%)",
        padding: "40px 24px 32px",
        textAlign: "center",
        position: "relative",
        overflow: "hidden",
      }}>
        <div style={{ position: "absolute", top: -40, right: -40, width: 160, height: 160, borderRadius: "50%", background: "rgba(255,255,255,0.1)", pointerEvents: "none" }} />
        <div style={{ position: "absolute", bottom: -30, left: -30, width: 120, height: 120, borderRadius: "50%", background: "rgba(255,255,255,0.08)", pointerEvents: "none" }} />
        <div style={{ position: "relative", zIndex: 1 }}>
          <div style={{ fontSize: 48, marginBottom: 12 }}>💎</div>
          <h1 style={{ fontSize: "1.35rem", fontWeight: 900, color: "white", lineHeight: 1.25, margin: "0 0 8px" }}>
            Сарын эрх авах
          </h1>
          <p style={{ fontSize: 14, color: "rgba(255,255,255,0.9)", margin: 0 }}>
            Банкны шилжүүлгээр төлж, баримтаа оруулна уу
          </p>
        </div>
      </div>

      <div style={{ width: "100%", maxWidth: 430, padding: "0 20px" }}>

        {/* Price */}
        <div style={{
          background: "white",
          borderRadius: 24,
          padding: "24px",
          boxShadow: "0 8px 32px rgba(34,197,94,0.15)",
          border: "2px solid #22C55E",
          marginTop: -12,
          position: "relative",
          zIndex: 2,
          textAlign: "center",
        }}>
          <div style={{ display: "flex", alignItems: "baseline", justifyContent: "center", gap: 4, flexWrap: "wrap" }}>
            <span style={{ fontSize: "2.5rem", fontWeight: 900, color: "#111827", lineHeight: 1 }}>{PRICE}</span>
            <span style={{ fontSize: "1.1rem", fontWeight: 800, color: "#22C55E" }}>₮</span>
            <span style={{ fontSize: 14, color: "#6B7280", fontWeight: 600 }}>/ сар</span>
          </div>
        </div>

        {/* Bank info card */}
        <div style={{
          background: "white",
          borderRadius: 20,
          padding: "20px",
          marginTop: 20,
          border: "1px solid #E5E7EB",
          boxShadow: "0 1px 8px rgba(0,0,0,0.05)",
        }}>
          <h3 style={{ fontSize: 15, fontWeight: 800, color: "#111827", marginBottom: 14, textAlign: "center" }}>
            🏦 Банкны мэдээлэл
          </h3>
          <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
            <div>
              <p style={{ fontSize: 11, color: "#6B7280", fontWeight: 600, margin: "0 0 2px" }}>Банк</p>
              <p style={{ fontSize: 16, fontWeight: 800, color: "#111827", margin: 0 }}>{BANK_NAME}</p>
            </div>
            <div style={{ display: "flex", alignItems: "center", gap: 10, background: "#F9FAFB", borderRadius: 12, padding: "12px 16px" }}>
              <div style={{ flex: 1 }}>
                <p style={{ fontSize: 11, color: "#6B7280", fontWeight: 600, margin: "0 0 2px" }}>Дансны дугаар</p>
                <p style={{ fontSize: 18, fontWeight: 900, color: "#111827", margin: 0, letterSpacing: "0.05em" }}>{ACCOUNT_NUMBER}</p>
              </div>
              <button
                type="button"
                onClick={copyAccount}
                style={{
                  background: copiedAccount ? "#F0FDF4" : "#22C55E",
                  color: copiedAccount ? "#22C55E" : "white",
                  border: copiedAccount ? "2px solid #22C55E" : "none",
                  borderRadius: 10,
                  padding: "8px 14px",
                  fontSize: 12,
                  fontWeight: 700,
                  cursor: "pointer",
                  whiteSpace: "nowrap",
                }}
              >
                {copiedAccount ? "✓ Хуулагдлаа" : "Хуулах"}
              </button>
            </div>
            <div>
              <p style={{ fontSize: 11, color: "#6B7280", fontWeight: 600, margin: "0 0 2px" }}>Дансны эзэмшигч</p>
              <p style={{ fontSize: 16, fontWeight: 700, color: "#111827", margin: 0 }}>{ACCOUNT_NAME}</p>
            </div>
            <div style={{ display: "flex", alignItems: "center", gap: 10, background: "#F0FDF4", borderRadius: 12, padding: "12px 16px", border: "1px solid #BBF7D0" }}>
              <div style={{ flex: 1 }}>
                <p style={{ fontSize: 11, color: "#15803D", fontWeight: 600, margin: "0 0 2px" }}>Гүйлгээний утга (заавал бичих)</p>
                <p style={{ fontSize: 15, fontWeight: 800, color: "#166534", margin: 0 }}>{transferDescription}</p>
              </div>
              <button
                type="button"
                onClick={copyDescription}
                style={{
                  background: copiedDesc ? "#DCFCE7" : "#15803D",
                  color: "white",
                  border: "none",
                  borderRadius: 10,
                  padding: "8px 14px",
                  fontSize: 12,
                  fontWeight: 700,
                  cursor: "pointer",
                  whiteSpace: "nowrap",
                }}
              >
                {copiedDesc ? "✓ Хуулагдлаа" : "Хуулах"}
              </button>
            </div>
          </div>
        </div>

        {/* Upload section */}
        <div style={{
          background: "white",
          borderRadius: 20,
          padding: "20px",
          marginTop: 16,
          border: "1px solid #E5E7EB",
          boxShadow: "0 1px 8px rgba(0,0,0,0.05)",
        }}>
          <p style={{ fontSize: 13, color: "#374151", margin: "0 0 12px", lineHeight: 1.5 }}>{SAMBAR}</p>
          <input
            ref={fileRef}
            type="file"
            accept="image/jpeg,image/png,image/webp,.jpg,.jpeg,.png,.webp"
            onChange={handleFileChange}
            style={{ display: "none" }}
          />
          <div
            role="button"
            tabIndex={0}
            onClick={() => fileRef.current?.click()}
            onKeyDown={e => e.key === "Enter" && fileRef.current?.click()}
            style={{
              padding: 24,
              background: screenshot ? "#F0FDF4" : "#F9FAFB",
              borderRadius: 16,
              textAlign: "center",
              cursor: "pointer",
              border: `2px dashed ${screenshot ? "#22C55E" : "#E5E7EB"}`,
            }}
          >
            <div style={{ fontSize: 40, marginBottom: 8 }}>{screenshot ? "✅" : "📷"}</div>
            <p style={{ fontSize: 14, fontWeight: 600, color: screenshot ? "#15803D" : "#6B7280", margin: 0 }}>
              {screenshot ? screenshot.name : "Зураг сонгох (JPG, PNG, WEBP)"}
            </p>
          </div>
        </div>

        {/* Submit */}
        {success ? (
          <div style={{
            marginTop: 16, padding: "18px", borderRadius: 999,
            background: "linear-gradient(135deg, #22C55E, #15803D)",
            textAlign: "center",
          }}>
            <p style={{ margin: 0, color: "white", fontWeight: 800, fontSize: 15 }}>
              Шалгаж байна (≤30 мин). Нүүр хуудас руу шилжиж байна...
            </p>
          </div>
        ) : (
          <button
            type="button"
            onClick={handleSubmit}
            disabled={submitting || !screenshot}
            style={{
              display: "block", width: "100%",
              background: !screenshot || submitting
                ? "#D1D5DB"
                : "linear-gradient(135deg, #22C55E, #15803D)",
              color: "white",
              textAlign: "center",
              fontWeight: 800,
              fontSize: 16,
              padding: "18px",
              borderRadius: 999,
              marginTop: 16,
              border: "none",
              cursor: !screenshot || submitting ? "not-allowed" : "pointer",
              boxShadow: screenshot && !submitting ? "0 8px 24px rgba(34,197,94,0.4)" : "none",
            }}
          >
            {submitting ? "Илгээж байна..." : "Баталгаажуулах"}
          </button>
        )}

        {/* Benefits */}
        <div style={{ marginTop: 28 }}>
          <h2 style={{ fontSize: 16, fontWeight: 800, color: "#111827", marginBottom: 14, textAlign: "center" }}>
            Юу авах вэ?
          </h2>
          <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
            {BENEFITS.map((b, i) => (
              <div key={i} style={{
                display: "flex",
                alignItems: "flex-start",
                gap: 14,
                background: "white",
                borderRadius: 16,
                padding: "14px 16px",
                border: "1px solid #F3F4F6",
                boxShadow: "0 1px 4px rgba(0,0,0,0.04)",
              }}>
                <div style={{ fontSize: 26, flexShrink: 0, marginTop: 2 }}>{b.emoji}</div>
                <div>
                  <p style={{ fontSize: 14, fontWeight: 700, color: "#111827", margin: "0 0 2px" }}>{b.title}</p>
                  <p style={{ fontSize: 12, color: "#6B7280", margin: 0 }}>{b.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>

        <p style={{ textAlign: "center", fontSize: 11, color: "#9CA3AF", marginTop: 16, lineHeight: 1.5 }}>
          Асуулт байвал:{" "}
          <a href="tel:+97699112233" style={{ color: "#22C55E", fontWeight: 700, textDecoration: "none" }}>
            +976 9911-2233
          </a>
        </p>
      </div>
    </div>
  )
}
