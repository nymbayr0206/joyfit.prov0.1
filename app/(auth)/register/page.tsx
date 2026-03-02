"use client"
import { useState } from "react"
import { useRouter } from "next/navigation"
import Link from "next/link"
import { signIn } from "next-auth/react"

const STEPS = 8

const stepIcons: Record<number, string> = {
  1: "📱",
  2: "😊",
  3: "🚻",
  4: "📅",
  5: "📏",
  6: "⚖️",
  7: "🏃",
  8: "🔐",
}

export default function RegisterPage() {
  const router = useRouter()
  const [step, setStep] = useState(1)
  const [form, setForm] = useState<any>({})
  const [pin, setPin] = useState("")
  const [pinConfirm, setPinConfirm] = useState("")
  const [confirmMode, setConfirmMode] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState("")

  const update = (key: string, value: any) => setForm((prev: any) => ({ ...prev, [key]: value }))

  const addPin = (d: string) => {
    if (!confirmMode) {
      if (pin.length < 6) {
        const next = pin + d
        setPin(next)
        if (next.length === 6) setConfirmMode(true)
      }
    } else {
      if (pinConfirm.length < 6) {
        const next = pinConfirm + d
        setPinConfirm(next)
      }
    }
  }

  const clearPin = () => {
    if (confirmMode) setPinConfirm(prev => prev.slice(0,-1))
    else setPin(prev => prev.slice(0,-1))
  }

  const next = () => {
    if (step < STEPS) setStep(s => s + 1)
    else submitRegistration()
  }

  const submitRegistration = async () => {
    if (pin.length !== 6 || pin !== pinConfirm) { setError("PIN таарахгүй байна"); return }
    setLoading(true)
    const phoneClean = (form.phone || "").replace(/\D/g, "")
    const res = await fetch("/api/auth/register", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ...form, phone: phoneClean, pin }),
    })
    if (res.ok) {
      await signIn("credentials", { phone: phoneClean, pin, redirect: false })
      router.push("/payment")
    } else {
      const data = await res.json()
      setError(data.error || "Алдаа гарлаа")
      setLoading(false)
    }
  }

  return (
    <div className="onboarding-screen" style={{ background: "var(--bg-base)" }}>
      <div style={{ width: "100%", maxWidth: 420 }}>

        {/* Progress */}
        <div style={{ display: "flex", gap: 4, marginBottom: 32 }}>
          {Array.from({length: STEPS}, (_, i) => (
            <div key={i} style={{ flex: 1, height: 4, borderRadius: "var(--r-full)", background: i < step ? "var(--brand)" : "var(--neutral-200)", transition: "background 300ms" }} />
          ))}
        </div>

        <div className="register-step-card">

          {step === 1 && (
            <div>
              <span className="register-step-icon">📱</span>
              <h2 className="register-step-title">Утасны дугаар</h2>
              <p className="register-step-sub">Дугаараа оруулна уу</p>
              <input className="input" type="tel" placeholder="+976 9911 2233" value={form.phone || ""} onChange={e => update("phone", e.target.value)} style={{ marginBottom: 16 }} />
            </div>
          )}

          {step === 2 && (
            <div>
              <span className="register-step-icon">😊</span>
              <h2 className="register-step-title">Таныг хэн гэж дуудах вэ?</h2>
              <p className="register-step-sub">Нэрээ оруулна уу</p>
              <input className="input" type="text" placeholder="Болд, Sarnai..." value={form.name || ""} onChange={e => update("name", e.target.value)} style={{ marginBottom: 16, textAlign: "center", fontSize: 22, fontWeight: 800 }} />
            </div>
          )}

          {step === 3 && (
            <div>
              <span className="register-step-icon">🚻</span>
              <h2 className="register-step-title">Хүйс</h2>
              <p className="register-step-sub" style={{ marginBottom: 20 }}>Сонгоно уу</p>
              <div style={{ display: "flex", gap: 12 }}>
                {[{val: "MALE", label: "👨 Эрэгтэй"}, {val: "FEMALE", label: "👩 Эмэгтэй"}].map(g => (
                  <button key={g.val} onClick={() => update("gender", g.val)} className="ob-option" style={{ flex: 1, padding: 20, border: `2px solid ${form.gender === g.val ? "var(--brand)" : "var(--border)"}`, background: form.gender === g.val ? "var(--green-50)" : "var(--bg-surface)", fontWeight: 700, fontSize: 16 }}>{g.label}</button>
                ))}
              </div>
            </div>
          )}

          {step === 4 && (
            <div>
              <span className="register-step-icon">📅</span>
              <h2 className="register-step-title">Нас</h2>
              <p className="register-step-sub">Насаа оруулна уу</p>
              <input className="register-step-input large" type="number" placeholder="21" value={form.age || ""} onChange={e => update("age", parseInt(e.target.value) || undefined)} min={10} max={100} />
            </div>
          )}

          {step === 5 && (
            <div>
              <span className="register-step-icon">📏</span>
              <h2 className="register-step-title">Өндөр (см)</h2>
              <p className="register-step-sub">Өндрөө оруулна уу</p>
              <input className="register-step-input large" type="number" placeholder="178" value={form.height || ""} onChange={e => update("height", parseFloat(e.target.value) || undefined)} min={100} max={250} />
            </div>
          )}

          {step === 6 && (
            <div>
              <span className="register-step-icon">⚖️</span>
              <h2 className="register-step-title">Одоогийн жин (кг)</h2>
              <p className="register-step-sub">Жингээ оруулна уу</p>
              <input className="register-step-input large" type="number" placeholder="78" value={form.currentWeight || ""} onChange={e => update("currentWeight", parseFloat(e.target.value) || undefined)} style={{ marginBottom: 12 }} min={30} max={200} step={0.5} />
              <div style={{ fontSize: 13, color: "var(--text-second)", textAlign: "center" }}>
                Зорилтын жин: <input type="number" value={form.targetWeight || ""} onChange={e => update("targetWeight", parseFloat(e.target.value) || undefined)} placeholder="70" style={{ width: 60, textAlign: "center", border: "none", borderBottom: "2px solid var(--brand)", outline: "none", fontSize: 15, fontWeight: 700, background: "transparent" }} /> кг
              </div>
            </div>
          )}

          {step === 7 && (
            <div>
              <span className="register-step-icon">🏃</span>
              <h2 className="register-step-title">Зорилго & Идэвх</h2>
              <p className="register-step-sub" style={{ marginBottom: 16 }}>Сонгоно уу</p>
              <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
                {[
                  {val: "LOSE", label: "🔥 Жин хасах", desc: "Cashback reward-тай програм"},
                  {val: "MAINTAIN", label: "⚡ Жин хадгалах", desc: "Эрүүл мэнд, тэнцвэрт хоол"},
                  {val: "GAIN", label: "💪 Булчин нэмэх", desc: "Уураг нэмэх, хөгжил"},
                ].map(g => (
                  <div key={g.val} onClick={() => update("goal", g.val)} className={`ob-goal-item ${form.goal === g.val ? "selected" : ""}`}>
                    <div className="ob-goal-icon">{g.label.split(" ")[0]}</div>
                    <div>
                      <div className="ob-goal-name">{g.label}</div>
                      <div className="ob-goal-desc">{g.desc}</div>
                    </div>
                    <div className="ob-check">
                      {form.goal === g.val && <svg width="12" height="10" viewBox="0 0 12 10" fill="none"><path d="M1 5L4.5 8.5L11 1.5" stroke="white" strokeWidth="2" strokeLinecap="round"/></svg>}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {step === 8 && (
            <div>
              <span className="register-step-icon">🔐</span>
              <h2 className="register-step-title">
                {confirmMode ? "PIN давтах" : "PIN үүсгэх"}
              </h2>
              <p className="register-step-sub">
                {confirmMode ? "PIN-аа дахин оруулна уу" : "6 оронтой PIN код"}
              </p>

              <div style={{ display: "flex", gap: 14, justifyContent: "center", marginBottom: 24 }}>
                {[0,1,2,3,4,5].map(i => {
                  const current = confirmMode ? pinConfirm : pin
                  return <div key={i} className={`pin-dot ${i < current.length ? "filled" : ""}`} />
                })}
              </div>

              {error && <p style={{ color: "var(--red)", fontSize: 13, textAlign: "center", marginBottom: 12 }}>{error}</p>}

              <div style={{ display: "grid", gridTemplateColumns: "repeat(3,1fr)", gap: 10, maxWidth: 260, margin: "0 auto" }}>
                {["1","2","3","4","5","6","7","8","9"].map(d => (
                  <button key={d} className="pin-key" onClick={() => addPin(d)}>{d}</button>
                ))}
                <div />
                <button className="pin-key" onClick={() => addPin("0")}>0</button>
                <button className="pin-key pin-clear" onClick={clearPin}>⌫</button>
              </div>

              {confirmMode && pinConfirm.length === 6 && pinConfirm !== pin && (
                <p style={{ color: "var(--red)", fontSize: 13, textAlign: "center", marginTop: 12 }}>PIN таарахгүй байна</p>
              )}
            </div>
          )}

          {/* Nav */}
          <div className="register-step-nav">
            <button onClick={() => { if(step > 1) setStep(s => s-1); else router.push("/login") }} className="register-step-back">← Буцах</button>
            {step < 8 ? (
              <button className="btn btn-primary" onClick={next}>Үргэлжлүүлэх →</button>
            ) : (
              step === 8 && confirmMode && pinConfirm.length === 6 && pinConfirm === pin && (
                <button className="btn btn-primary" onClick={submitRegistration} disabled={loading}>
                  {loading ? "Үүсгэж байна..." : "Бүртгэл үүсгэх 🎉"}
                </button>
              )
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
