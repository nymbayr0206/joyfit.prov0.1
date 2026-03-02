"use client"
import { useState } from "react"
import { signIn } from "next-auth/react"
import { useRouter } from "next/navigation"
import Link from "next/link"

export default function LoginPage() {
  const router = useRouter()
  const [phone, setPhone] = useState("")
  const [pin, setPin] = useState("")
  const [step, setStep] = useState<"auth" | "pin">("auth")
  const [error, setError] = useState("")
  const [loading, setLoading] = useState(false)
  const [shake, setShake] = useState(false)

  const formatPhone = (v: string) => {
    const digits = v.replace(/\D/g, "").slice(0, 8)
    return digits.length > 4 ? digits.slice(0, 4) + " " + digits.slice(4) : digits
  }

  const handlePhoneInput = (e: React.ChangeEvent<HTMLInputElement>) => {
    const v = e.target.value.replace(/\D/g, "").slice(0, 8)
    setPhone(v)
    setError("")
  }

  const handleLogin = () => {
    if (phone.length < 8) {
      setError("8 оронтой дугаар оруулна уу")
      setShake(true)
      setTimeout(() => setShake(false), 400)
      return
    }
    setStep("pin")
    setError("")
  }

  const addPin = (digit: string) => {
    if (pin.length < 6) setPin(prev => prev + digit)
  }

  const clearPin = () => setPin(prev => prev.slice(0, -1))

  const submitLogin = async () => {
    if (pin.length !== 6) return
    setLoading(true)
    const result = await signIn("credentials", { phone, pin, redirect: false })
    setLoading(false)
    if (result?.ok) {
      router.push("/")
    } else {
      setShake(true)
      setPin("")
      setError("PIN буруу байна")
      setTimeout(() => setShake(false), 500)
    }
  }

  return (
    <div className="onboarding-screen" style={{ background: "var(--bg-base)" }}>
      {step === "auth" ? (
        <div style={{ width: "100%", maxWidth: "400px" }}>
          {/* Logo */}
          <div style={{ display: "flex", flexDirection: "column", alignItems: "center", marginBottom: "40px" }}>
            <div style={{ width: 72, height: 72, background: "var(--brand)", borderRadius: 24, display: "flex", alignItems: "center", justifyContent: "center", boxShadow: "var(--shadow-green)", marginBottom: 16 }}>
              <svg viewBox="0 0 40 40" fill="none" width={40} height={40}>
                <circle cx="20" cy="8" r="4" fill="white"/>
                <path d="M14 10 Q10 12 12 20 Q14 28 20 30 Q26 28 28 20 Q30 12 26 10" stroke="white" strokeWidth="3.5" fill="none" strokeLinecap="round"/>
                <path d="M16 10 Q20 6 24 10" stroke="white" strokeWidth="3" fill="none" strokeLinecap="round"/>
              </svg>
            </div>
            <div style={{ fontSize: 28, fontWeight: 800, letterSpacing: "-0.5px" }}>JOYFIT</div>
            <div style={{ fontSize: 14, color: "var(--text-second)", marginTop: 4, fontWeight: 500 }}>Жаргалтайгаар Галбирж 🌿</div>
          </div>

          {/* Phone input */}
          <div style={{ marginBottom: 20 }}>
            <div style={{ fontSize: 13, fontWeight: 700, color: "var(--text-primary)", marginBottom: 8 }}>Утасны дугаар</div>
            <div style={{ display: "flex", gap: 8 }}>
              <div style={{ background: "var(--neutral-100)", borderRadius: "var(--r-lg)", padding: "14px 16px", fontSize: 15, fontWeight: 700, display: "flex", alignItems: "center", gap: 6, whiteSpace: "nowrap", flexShrink: 0, border: "1.5px solid var(--border)" }}>
                🇲🇳 <span style={{ color: "var(--text-second)" }}>+976</span>
              </div>
              <input
                type="tel"
                inputMode="numeric"
                maxLength={9}
                placeholder="9911 2233"
                value={formatPhone(phone)}
                onChange={handlePhoneInput}
                className={shake ? "animate-shake" : ""}
                style={{
                  flex: 1, padding: "14px 18px", background: "var(--neutral-100)", border: `1.5px solid ${error ? "var(--red)" : "var(--border)"}`,
                  borderRadius: "var(--r-lg)", fontSize: 19, fontWeight: 800, letterSpacing: 3, outline: "none",
                  transition: "all 200ms", fontFamily: "inherit", color: "var(--text-primary)", width: "100%",
                  boxShadow: error ? "0 0 0 3px rgba(239,68,68,.12)" : undefined,
                }}
                onFocus={e => { e.target.style.background = "white"; e.target.style.borderColor = "var(--brand)"; e.target.style.boxShadow = "0 0 0 3px rgba(29,185,84,.12)" }}
                onBlur={e => { e.target.style.background = "var(--neutral-100)"; e.target.style.borderColor = "var(--border)"; e.target.style.boxShadow = "" }}
              />
            </div>
            <div style={{ fontSize: 12, color: error ? "var(--red)" : "var(--text-hint)", marginTop: 6 }}>
              {error || "📩 OTP биш — PIN кодоор нэвтэрнэ"}
            </div>
          </div>

          {/* Buttons */}
          <div style={{ display: "flex", flexDirection: "column", gap: 10, marginTop: 8 }}>
            <Link href="/register" style={{ width: "100%", textDecoration: "none" }}>
              <button className="btn btn-primary btn-lg" style={{ width: "100%" }}>
                ✨ Бүртгүүлэх
              </button>
            </Link>
            <button
              className="btn"
              onClick={handleLogin}
              style={{ width: "100%", padding: 16, background: "white", color: "var(--text-primary)", border: "1.5px solid var(--border)", borderRadius: "var(--r-full)", fontSize: 16, fontWeight: 800 }}
            >
              🔐 Нэвтрэх
            </button>
          </div>

          <div style={{ textAlign: "center", marginTop: 24, fontSize: 12, color: "var(--text-hint)" }}>
            Бүртгүүлснээр та манай <span style={{ color: "var(--brand)", fontWeight: 600 }}>үйлчилгээний нөхцөл</span>-ийг зөвшөөрч байна
          </div>
        </div>
      ) : (
        <div style={{ width: "100%", maxWidth: 340, display: "flex", flexDirection: "column", alignItems: "center" }}>
          <div style={{ display: "flex", flexDirection: "column", alignItems: "center", marginBottom: 28 }}>
            <div style={{ width: 64, height: 64, background: "var(--brand)", borderRadius: 20, display: "flex", alignItems: "center", justifyContent: "center", boxShadow: "var(--shadow-green)", marginBottom: 12 }}>
              <svg viewBox="0 0 40 40" fill="none" width={36} height={36}>
                <circle cx="20" cy="8" r="4" fill="white"/>
                <path d="M14 10 Q10 12 12 20 Q14 28 20 30 Q26 28 28 20 Q30 12 26 10" stroke="white" strokeWidth="3.5" fill="none" strokeLinecap="round"/>
              </svg>
            </div>
            <div style={{ fontSize: 14, fontWeight: 600, color: "var(--text-second)", background: "var(--neutral-100)", padding: "6px 16px", borderRadius: "var(--r-full)" }}>
              +976 {phone.slice(0, 4)} {phone.slice(4)}
            </div>
          </div>

          <div className="ob-content" style={{ maxWidth: 340 }}>
            <h1 className="ob-title" style={{ fontSize: "1.5rem", textAlign: "center" }}>PIN оруулна уу</h1>
            <p className="ob-sub" style={{ textAlign: "center" }}>Таны бүртгэлтэй 6 оронтой PIN</p>

            <div style={{ marginBottom: 28 }}>
              <div style={{ display: "flex", gap: 14, justifyContent: "center", marginBottom: 24 }} className={shake ? "animate-shake" : ""}>
                {[0, 1, 2, 3, 4, 5].map(i => (
                  <div key={i} className={"pin-dot" + (i < pin.length ? " filled" : "") + (error && pin.length === 0 ? " error" : "")} />
                ))}
              </div>
              <div style={{ display: "grid", gridTemplateColumns: "repeat(3,1fr)", gap: 12, maxWidth: 280, margin: "0 auto" }}>
                {["1","2","3","4","5","6","7","8","9"].map(d => (
                  <button key={d} className="pin-key" onClick={() => addPin(d)}>{d}</button>
                ))}
                <button className="pin-key pin-clear" onClick={clearPin}>⌫</button>
                <button className="pin-key" onClick={() => addPin("0")}>0</button>
                <button className="pin-key pin-clear" onClick={() => { setStep("auth"); setPin(""); setError("") }}>✕</button>
              </div>
              <div style={{ textAlign: "center", marginTop: 14, fontSize: 13, color: error ? "var(--red)" : "var(--text-second)" }}>
                {error || "PIN кодоо оруулна уу"}
              </div>
            </div>

            <div style={{ textAlign: "center" }}>
              <span onClick={() => { setStep("auth"); setPin(""); setError("") }} style={{ fontSize: 13, color: "var(--brand)", fontWeight: 600, cursor: "pointer" }}>
                ← Буцах
              </span>
            </div>
          </div>

          {pin.length === 6 && (
            <button className="btn btn-primary btn-lg" style={{ marginTop: 20 }} onClick={submitLogin} disabled={loading}>
              {loading ? "Нэвтрэж байна..." : "Нэвтрэх"}
            </button>
          )}
        </div>
      )}
    </div>
  )
}
