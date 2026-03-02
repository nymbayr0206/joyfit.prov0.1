"use client"
import { useState, useRef } from "react"
import { useRouter } from "next/navigation"
import Link from "next/link"

const BANK_ACCOUNT = "5990489788"
const ACCOUNT_HOLDER = "Damdindoo Nymbayar"
const BANK_NAME = "Khaanbank"
const AMOUNT = "89,000"

export default function PaymentPage() {
  const router = useRouter()
  const [copied, setCopied] = useState(false)
  const [showModal, setShowModal] = useState(false)
  const [proof, setProof] = useState<File | null>(null)
  const [submitting, setSubmitting] = useState(false)
  const [submitted, setSubmitted] = useState(false)
  const fileRef = useRef<HTMLInputElement>(null)

  const copyAccount = () => {
    navigator.clipboard.writeText(BANK_ACCOUNT)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  const handlePaymentClick = () => {
    setShowModal(true)
  }

  const handleProofSubmit = async () => {
    if (!proof) return
    setSubmitting(true)
    const fd = new FormData()
    fd.append("proof", proof)
    const res = await fetch("/api/payments", { method: "POST", body: fd })
    setSubmitting(false)
    if (res.ok) {
      setSubmitted(true)
      setShowModal(false)
      setProof(null)
    }
  }

  return (
    <div className="payment-page">
      {/* Logo */}
      <div style={{ display: "flex", flexDirection: "column", alignItems: "center", marginBottom: 8 }}>
        <div className="payment-logo">
          <svg viewBox="0 0 40 40" fill="none" width={40} height={40}>
            <circle cx="20" cy="8" r="4" fill="white"/>
            <path d="M14 10 Q10 12 12 20 Q14 28 20 30 Q26 28 28 20 Q30 12 26 10" stroke="white" strokeWidth="3.5" fill="none" strokeLinecap="round"/>
            <path d="M16 10 Q20 6 24 10" stroke="white" strokeWidth="3" fill="none" strokeLinecap="round"/>
          </svg>
        </div>
        <div className="payment-brand">JOYFIT</div>
        <div className="payment-tagline">Жаргалтайгаар Галбирж 🌿</div>
      </div>

      {/* Price card */}
      <div className="payment-price-card">
        <div className="payment-price-label" style={{ display: "flex", alignItems: "center", gap: 8 }}>
          <span style={{ opacity: 0.9 }}>📅</span> САР БҮРИЙН БАГЦ
        </div>
        <div className="payment-price-amount">{AMOUNT} ₮</div>
        <div className="payment-price-period">сар бүр</div>
      </div>

      {/* Payment instructions */}
      <div className="payment-info-card">
        <div className="payment-info-title">
          <span>ⓘ</span> Төлбөрийн заавар
        </div>
        <div className="payment-info-text">
          Доорх данс руу яг дүнгээр шилжүүлнэ үү. Гүйлгээний утга хэсэгт өөрийн нэрийг бичнэ үү.
        </div>
      </div>

      {/* Bank details */}
      <div className="payment-detail-card">
        <div className="payment-detail-label">
          <span style={{ color: "var(--brand)" }}>🏦</span> Банк
        </div>
        <div className="payment-detail-value">{BANK_NAME}</div>
      </div>

      <div className="payment-detail-card highlight">
        <div className="payment-detail-label">
          <span style={{ color: "var(--brand)" }}>💳</span> Дансны дугаар
        </div>
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 12, flexWrap: "wrap" }}>
          <div className="payment-detail-value" style={{ flex: 1, minWidth: 0 }}>{BANK_ACCOUNT}</div>
          <button className="payment-copy-btn" onClick={copyAccount}>
            {copied ? "✓ Хуулагдсан" : "📋 Хуулах"}
          </button>
        </div>
      </div>

      <div className="payment-detail-card">
        <div className="payment-detail-label">
          <span style={{ color: "var(--brand)" }}>👤</span> Дансны эзэмшигч
        </div>
        <div className="payment-detail-value">{ACCOUNT_HOLDER}</div>
      </div>

      {/* Reliable transaction */}
      <div className="payment-detail-card" style={{ marginTop: 12 }}>
        <div className="payment-detail-label">
          <span style={{ color: "var(--text-hint)" }}>☑️</span> Найдвартай гүйлгээ
        </div>
        <div className="payment-info-text" style={{ marginTop: 4 }}>
          Таны төлбөр Khaanbank-аар найдвартай боловсруулагдана. Баримтаа хадгална уу.
        </div>
      </div>

      {/* Submit */}
      {submitted ? (
        <div className="payment-info-card" style={{ marginTop: 24, borderColor: "var(--brand)", background: "var(--green-50)" }}>
          <div className="payment-info-title" style={{ color: "var(--brand-dk)" }}>✓ Төлбөр илгээгдлээ</div>
          <div className="payment-info-text">Таны баримт шалгагдаж байна. Admin баталгаажуулсны дараа апп ашиглах боломжтой болно.</div>
        </div>
      ) : (
        <>
          <button className="payment-submit" onClick={handlePaymentClick}>
            <span>👤</span> Төлбөр төлөх <span>→</span>
          </button>
          <div className="payment-disclaimer">
            Үргэлжлүүлэхээр та мөнгө шилжүүлсэн гэж баталж байна
          </div>
        </>
      )}

      {/* Proof upload modal */}
      {showModal && (
        <div className="modal-overlay" onClick={e => e.target === e.currentTarget && setShowModal(false)}>
          <div className="modal" onClick={e => e.stopPropagation()}>
            <div className="modal-title">📸 Төлбөрийн баримт оруулах</div>
            <div className="modal-sub">Гүйлгээний screenshot-ээ оруулна уу</div>
            <div className="input-group">
              <div onClick={() => fileRef.current?.click()} style={{ padding: 24, background: proof ? "var(--green-50)" : "var(--neutral-100)", borderRadius: "var(--r-xl)", textAlign: "center", cursor: "pointer", border: `2px dashed ${proof ? "var(--brand)" : "var(--neutral-300)"}` }}>
                <div style={{ fontSize: 32 }}>{proof ? "✅" : "📷"}</div>
                <div style={{ fontSize: 13, fontWeight: 600, marginTop: 8, color: proof ? "var(--brand)" : "var(--text-second)" }}>{proof ? proof.name : "Зураг сонгох"}</div>
              </div>
              <input ref={fileRef} type="file" accept="image/*" style={{ display: "none" }} onChange={e => setProof(e.target.files?.[0] || null)} />
            </div>
            <div className="modal-actions">
              <button className="btn btn-secondary" style={{ flex: 1 }} onClick={() => setShowModal(false)}>Болих</button>
              <button className="btn btn-primary" style={{ flex: 1 }} onClick={handleProofSubmit} disabled={!proof || submitting}>Илгээх</button>
            </div>
          </div>
        </div>
      )}

      <div className="payment-help">
        Тусламж хэрэгтэй юу? <Link href="/settings" style={{ color: "var(--brand)", fontWeight: 600 }}>Холбоо барина уу</Link> 📞
      </div>
    </div>
  )
}
