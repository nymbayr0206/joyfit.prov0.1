"use client"
import { useState } from "react"
import { useRouter } from "next/navigation"
import Link from "next/link"
import { signIn } from "next-auth/react"

// Step 1: Phone number
// Step 2: Name
// Step 3: PIN creation (6-digit keypad)
// → redirect to /onboarding

const STEPS = 5

export default function RegisterPage() {
  const router = useRouter()
  const [step, setStep] = useState(1)
  const [phone, setPhone] = useState("")
  const [name, setName] = useState("")
  const [pin, setPin] = useState("")
  const [pinConfirm, setPinConfirm] = useState("")
  const [confirmMode, setConfirmMode] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState("")
  const [referralCode, setReferralCode] = useState("")
  const [referrerName, setReferrerName] = useState("")
  const [validatingCode, setValidatingCode] = useState(false)
  const [codeError, setCodeError] = useState("")
  const [orgCode, setOrgCode] = useState("")
  const [orgName, setOrgName] = useState("")
  const [validatingOrg, setValidatingOrg] = useState(false)
  const [orgError, setOrgError] = useState("")

  const addPin = (d: string) => {
    if (!confirmMode) {
      if (pin.length < 6) {
        const next = pin + d
        setPin(next)
        if (next.length === 6) setConfirmMode(true)
      }
    } else {
      if (pinConfirm.length < 6) {
        setPinConfirm(prev => prev + d)
      }
    }
  }

  const clearPin = () => {
    if (confirmMode) setPinConfirm(prev => prev.slice(0, -1))
    else setPin(prev => prev.slice(0, -1))
  }

  const canNext = () => {
    if (step === 1) return phone.replace(/\D/g, "").length >= 8
    if (step === 2) return name.trim().length >= 2
    return false
  }

  const goNext = () => {
    setError("")
    if (step < STEPS) setStep(s => s + 1)
  }

  const validateReferralCode = async (code: string) => {
    if (!code.trim()) { setReferrerName(""); setCodeError(""); return }
    setValidatingCode(true)
    setCodeError("")
    setReferrerName("")
    try {
      const res = await fetch("/api/referral/validate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ code: code.trim() }),
      })
      const data = await res.json()
      if (data.valid) {
        setReferrerName(data.referrerName)
      } else {
        setCodeError(data.error || "Код олдсонгүй")
      }
    } catch {
      setCodeError("Сүлжээний алдаа")
    }
    setValidatingCode(false)
  }

  const validateOrgCode = async (code: string) => {
    if (!code.trim()) { setOrgName(""); setOrgError(""); return }
    setValidatingOrg(true)
    setOrgError("")
    setOrgName("")
    try {
      const res = await fetch("/api/org/validate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ code: code.trim() }),
      })
      if (!res.ok && res.status >= 500) {
        setOrgError("Серверийн алдаа. Дахин оролдоно уу.")
        setValidatingOrg(false)
        return
      }
      const data = await res.json()
      if (data.valid) {
        setOrgName(data.name)
      } else {
        setOrgError(data.error || "Код олдсонгүй")
      }
    } catch {
      setOrgError("Сүлжээний алдаа. Dev серверээ дахин асаана уу.")
    }
    setValidatingOrg(false)
  }

  const submitRegistration = async () => {
    setLoading(true)
    setError("")
    const phoneClean = phone.replace(/\D/g, "")
    const payload: Record<string, string> = { phone: phoneClean, name: name.trim(), pin }
    if (referrerName && referralCode.trim()) {
      payload.referredByCode = referralCode.trim().toUpperCase()
    }
    if (orgName && orgCode.trim()) {
      payload.orgCode = orgCode.trim().toUpperCase()
    }
    const res = await fetch("/api/auth/register", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    })
    if (res.ok) {
      await signIn("credentials", { phone: phoneClean, pin, redirect: false })
      router.push("/onboarding")
    } else {
      const data = await res.json()
      setError(data.error || "Алдаа гарлаа")
      setLoading(false)
    }
  }

  const stepLabel = ["Утас", "Нэр", "PIN", "Урилга", "Байгууллага"][step - 1]
  const stepEmoji = ["📱", "😊", "🔐", "🎁", "🏢"][step - 1]

  return (
    <div className="onboarding-screen" style={{ background: "var(--bg-base)" }}>
      <div style={{ width: "100%", maxWidth: 420 }}>

        {/* Progress dots */}
        <div style={{ display: "flex", gap: 6, justifyContent: "center", marginBottom: 32 }}>
          {[1, 2, 3, 4, 5].map(s => (
            <div key={s} style={{
              height: 6,
              width: s === step ? 40 : 20,
              borderRadius: 999,
              background: s <= step ? "var(--brand)" : "var(--neutral-200)",
              opacity: s < step ? 0.5 : 1,
              transition: "all 300ms",
            }} />
          ))}
        </div>

        <div className="register-step-card">

          {/* ── STEP 1: Phone ── */}
          {step === 1 && (
            <div>
              <span className="register-step-icon">📱</span>
              <h2 className="register-step-title">Утасны дугаар</h2>
              <p className="register-step-sub">Дугаараа оруулна уу</p>
              <input
                className="input"
                type="tel"
                placeholder="+976 9911 2233"
                value={phone}
                onChange={e => setPhone(e.target.value)}
                style={{ marginBottom: 16 }}
                autoFocus
              />
            </div>
          )}

          {/* ── STEP 2: Name ── */}
          {step === 2 && (
            <div>
              <span className="register-step-icon">😊</span>
              <h2 className="register-step-title">Таныг хэн гэж дуудах вэ?</h2>
              <p className="register-step-sub">Нэрээ оруулна уу</p>
              <input
                className="input"
                type="text"
                placeholder="Болд, Sarnai..."
                value={name}
                onChange={e => setName(e.target.value)}
                style={{ marginBottom: 16, textAlign: "center", fontSize: 22, fontWeight: 800 }}
                autoFocus
              />
            </div>
          )}

          {/* ── STEP 3: PIN ── */}
          {step === 3 && (
            <div>
              <span className="register-step-icon">🔐</span>
              <h2 className="register-step-title">
                {confirmMode ? "PIN давтах" : "PIN үүсгэх"}
              </h2>
              <p className="register-step-sub">
                {confirmMode ? "PIN-аа дахин оруулна уу" : "6 оронтой нууц код"}
              </p>

              {/* PIN dots */}
              <div style={{ display: "flex", gap: 14, justifyContent: "center", marginBottom: 24 }}>
                {[0, 1, 2, 3, 4, 5].map(i => {
                  const current = confirmMode ? pinConfirm : pin
                  return <div key={i} className={`pin-dot ${i < current.length ? "filled" : ""}`} />
                })}
              </div>

              {error && (
                <p style={{ color: "var(--red)", fontSize: 13, textAlign: "center", marginBottom: 12 }}>
                  {error}
                </p>
              )}

              {/* Keypad */}
              <div style={{ display: "grid", gridTemplateColumns: "repeat(3,1fr)", gap: 10, maxWidth: 260, margin: "0 auto" }}>
                {["1","2","3","4","5","6","7","8","9"].map(d => (
                  <button key={d} className="pin-key" onClick={() => addPin(d)}>{d}</button>
                ))}
                <div />
                <button className="pin-key" onClick={() => addPin("0")}>0</button>
                <button className="pin-key pin-clear" onClick={clearPin}>⌫</button>
              </div>

              {confirmMode && pinConfirm.length === 6 && pinConfirm !== pin && (
                <p style={{ color: "var(--red)", fontSize: 13, textAlign: "center", marginTop: 12 }}>
                  PIN таарахгүй байна
                </p>
              )}
            </div>
          )}

          {/* ── STEP 4: Referral code (optional) ── */}
          {step === 4 && (
            <div>
              <span className="register-step-icon">🎁</span>
              <h2 className="register-step-title">Урилгын код байна уу?</h2>
              <p className="register-step-sub">Найзынхаа код оруулбал хоёулаа bonus авна</p>
              <input
                className="input"
                type="text"
                placeholder="JOY-XXXX"
                value={referralCode}
                onChange={e => {
                  const v = e.target.value.toUpperCase()
                  setReferralCode(v)
                  setReferrerName("")
                  setCodeError("")
                }}
                style={{ marginBottom: 12, textAlign: "center", fontSize: 20, fontWeight: 800, letterSpacing: "0.1em" }}
                autoFocus
                maxLength={8}
              />
              {codeError && (
                <p style={{ color: "var(--red, #EF4444)", fontSize: 13, textAlign: "center", marginBottom: 8 }}>{codeError}</p>
              )}
              {referrerName && (
                <div style={{ background: "#F0FDF4", border: "1.5px solid #86EFAC", borderRadius: 16, padding: "12px 16px", textAlign: "center", marginBottom: 12 }}>
                  <p style={{ margin: 0, fontSize: 14, fontWeight: 700, color: "#15803D" }}>
                    {referrerName}-ийн урилгаар нэгдэж байна
                  </p>
                  <p style={{ margin: "4px 0 0", fontSize: 12, color: "#166534" }}>+5,000₮ bonus авна</p>
                </div>
              )}
              {!referrerName && referralCode.trim().length >= 8 && !codeError && !validatingCode && (
                <button
                  className="btn btn-primary"
                  onClick={() => validateReferralCode(referralCode)}
                  style={{ width: "100%", marginBottom: 12 }}
                >
                  Шалгах
                </button>
              )}
              {validatingCode && (
                <p style={{ textAlign: "center", fontSize: 13, color: "var(--text-second)" }}>Шалгаж байна...</p>
              )}
            </div>
          )}

          {/* ── STEP 5: Organization code (optional) ── */}
          {step === 5 && (
            <div>
              <span className="register-step-icon">🏢</span>
              <h2 className="register-step-title">Байгууллагын код байна уу?</h2>
              <p className="register-step-sub">HR-аас авсан кодоо оруулна уу (заавал биш)</p>
              <input
                className="input"
                type="text"
                placeholder="CORP-XXXX"
                value={orgCode}
                onChange={e => {
                  const v = e.target.value.toUpperCase()
                  setOrgCode(v)
                  setOrgName("")
                  setOrgError("")
                }}
                style={{ marginBottom: 12, textAlign: "center", fontSize: 20, fontWeight: 800, letterSpacing: "0.08em" }}
                autoFocus
              />
              {orgError && (
                <p style={{ color: "var(--red, #EF4444)", fontSize: 13, textAlign: "center", marginBottom: 8 }}>{orgError}</p>
              )}
              {orgName && (
                <div style={{ background: "#F0FDF4", border: "1.5px solid #86EFAC", borderRadius: 16, padding: "12px 16px", textAlign: "center", marginBottom: 12 }}>
                  <p style={{ margin: 0, fontSize: 14, fontWeight: 700, color: "#15803D" }}>
                    {orgName}-д бүртгэгдэж байна
                  </p>
                </div>
              )}
              {!orgName && orgCode.trim().length >= 4 && !orgError && !validatingOrg && (
                <button
                  className="btn btn-primary"
                  onClick={() => validateOrgCode(orgCode)}
                  style={{ width: "100%", marginBottom: 12 }}
                >
                  Шалгах
                </button>
              )}
              {validatingOrg && (
                <p style={{ textAlign: "center", fontSize: 13, color: "var(--text-second)" }}>Шалгаж байна...</p>
              )}
            </div>
          )}

          {/* ── Navigation ── */}
          <div className="register-step-nav">
            <button
              onClick={() => {
                setError("")
                if (step === 5) setStep(4)
                else if (step === 4) { setStep(3); setConfirmMode(true) }
                else if (step > 1) setStep(s => s - 1)
                else router.push("/login")
              }}
              className="register-step-back"
            >
              ← Буцах
            </button>

            {/* Steps 1 & 2: standard next button */}
            {step < 3 && (
              <button
                className="btn btn-primary"
                onClick={goNext}
                disabled={!canNext()}
                style={{ opacity: canNext() ? 1 : 0.45 }}
              >
                Үргэлжлүүлэх →
              </button>
            )}

            {/* Step 3: go to step 4 when PINs match */}
            {step === 3 && confirmMode && pinConfirm.length === 6 && pinConfirm === pin && (
              <button
                className="btn btn-primary"
                onClick={() => setStep(4)}
              >
                Үргэлжлүүлэх →
              </button>
            )}

            {/* Step 4: go to step 5 */}
            {step === 4 && (
              <button
                className="btn btn-primary"
                onClick={() => setStep(5)}
              >
                {referralCode.trim() && !referrerName ? "Алгасах →" : "Үргэлжлүүлэх →"}
              </button>
            )}

            {/* Step 5: submit */}
            {step === 5 && (
              <button
                className="btn btn-primary"
                onClick={submitRegistration}
                disabled={loading}
              >
                {loading ? "Үүсгэж байна..." : "Бүртгэл үүсгэх 🎉"}
              </button>
            )}
          </div>
        </div>

        <div style={{ textAlign: "center", marginTop: 16 }}>
          <Link href="/login" style={{ fontSize: 13, color: "var(--text-second)", textDecoration: "none" }}>
            Бүртгэлтэй бол нэвтрэх →
          </Link>
        </div>
      </div>
    </div>
  )
}
