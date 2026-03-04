"use client"
import { useState, useEffect } from "react"
import { useRouter } from "next/navigation"
import Link from "next/link"

interface Meal {
  id: string
  mealType: string
  name: string
  emoji: string | null
  calories: number
  protein: number
  carbs: number
  fat: number
  completed: boolean
}

interface Props {
  user: any
  meals: Meal[]
  waterCups: number
  progress: number
  completedCals: number
  totalCals: number
  walletBalance: number
  dailyDozen?: number
  trialEndsAt?: string | null
  subscriptionStatus?: string
  streakDays?: number
  planStartDate?: string | null
}

// ── Welcome Modal ──────────────────────────────────────────────────────────
function WelcomeModal({ onClose }: { onClose: () => void }) {
  const router = useRouter()
  const [generating, setGenerating] = useState(false)

  const markSeen = () => localStorage.setItem("joyfit_welcome_seen", "true")

  // Choice A — start free trial, generate meal plan now
  const startFree = async () => {
    markSeen()
    setGenerating(true)
    try {
      await fetch("/api/meal-plan", { method: "POST" })
    } catch {
      // swallow — homepage will still load even without a plan
    }
    setGenerating(false)
    onClose()
  }

  // Choice B — go to paywall
  const goPremium = () => {
    markSeen()
    onClose()
    router.push("/paywall")
  }

  // Dismiss / "Дараа авна" — generate in background, close immediately
  const dismiss = () => {
    markSeen()
    onClose()
    fetch("/api/meal-plan", { method: "POST" }).catch(() => {})
  }

  return (
    <div
      style={{
        position: "fixed", inset: 0, zIndex: 9999,
        background: "rgba(0,0,0,0.65)",
        display: "flex", alignItems: "center", justifyContent: "center",
        padding: "20px",
        backdropFilter: "blur(6px)",
        WebkitBackdropFilter: "blur(6px)",
      }}
    >
      {/* ── Generating overlay ── */}
      {generating && (
        <div style={{
          position: "absolute", inset: 0, zIndex: 10,
          display: "flex", flexDirection: "column",
          alignItems: "center", justifyContent: "center",
          gap: 16,
        }}>
          <div style={{ fontSize: 52 }}>🤖</div>
          <p style={{ color: "white", fontWeight: 800, fontSize: 16, margin: 0, textAlign: "center" }}>
            AI хоол үүсгэж байна...
          </p>
          <p style={{ color: "rgba(255,255,255,0.65)", fontSize: 13, margin: 0, textAlign: "center" }}>
            7 хоногийн персонал төлөвлөгөө бэлтгэж байна
          </p>
          {/* Animated bar */}
          <div style={{ width: 220, height: 6, background: "rgba(255,255,255,0.2)", borderRadius: 999, overflow: "hidden" }}>
            <div style={{
              height: "100%", borderRadius: 999,
              background: "linear-gradient(90deg, #22C55E, #86EFAC)",
              animation: "waveBar 1.6s ease-in-out infinite",
            }} />
          </div>
        </div>
      )}

      <div
        style={{
          background: "white",
          borderRadius: 28,
          padding: "28px 22px 22px",
          width: "100%",
          maxWidth: 390,
          boxShadow: "0 24px 64px rgba(0,0,0,0.35)",
          animation: "slideUp 350ms cubic-bezier(0.34,1.4,0.64,1)",
          opacity: generating ? 0.15 : 1,
          transition: "opacity 200ms",
          pointerEvents: generating ? "none" : "auto",
        }}
      >
        {/* Header */}
        <div style={{ textAlign: "center", marginBottom: 20 }}>
          <div style={{ fontSize: 46, marginBottom: 8 }}>🎉</div>
          <h2 style={{ margin: "0 0 6px", fontSize: "1.25rem", fontWeight: 900, color: "#111827", lineHeight: 1.3 }}>
            JOYFIT-д тавтай морил!
          </h2>
          <p style={{ margin: 0, fontSize: 13, color: "#6B7280", lineHeight: 1.55 }}>
            Таны эрүүл мэндийн аялал эхэлж байна
          </p>
        </div>

        {/* ── Card A: Free trial ── */}
        <div style={{
          border: "2.5px solid #22C55E",
          borderRadius: 20,
          padding: "16px 18px",
          marginBottom: 10,
          background: "linear-gradient(135deg, #F0FDF4, #DCFCE7)",
          position: "relative",
          overflow: "hidden",
        }}>
          <div style={{
            position: "absolute", top: 10, right: 10,
            background: "#22C55E", color: "white",
            fontSize: 9, fontWeight: 900, padding: "3px 9px",
            borderRadius: 999, letterSpacing: "0.08em", textTransform: "uppercase",
          }}>
            ИДЭВХТЭЙ
          </div>

          <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 12 }}>
            <span style={{ fontSize: 30 }}>🎁</span>
            <div>
              <p style={{ margin: "0 0 2px", fontSize: 15, fontWeight: 800, color: "#15803D" }}>
                7 хоног ҮНЭГҮЙ
              </p>
              <p style={{ margin: 0, fontSize: 11.5, color: "#4B7A56", lineHeight: 1.5 }}>
                Бүх функцийг туршаарай · Карт шаардахгүй
              </p>
            </div>
          </div>

          <button
            onClick={startFree}
            style={{
              width: "100%", padding: "13px 0", borderRadius: 999, border: "none",
              background: "linear-gradient(135deg, #22C55E, #15803D)",
              color: "white", fontSize: 14, fontWeight: 800, cursor: "pointer",
              boxShadow: "0 6px 18px rgba(34,197,94,0.45)",
              letterSpacing: "0.01em",
            }}
          >
            Үнэгүй эхлэх →
          </button>
        </div>

        {/* ── Card B: Premium ── */}
        <div style={{
          borderRadius: 20,
          padding: "16px 18px",
          marginBottom: 14,
          background: "#111827",
          position: "relative",
          overflow: "hidden",
        }}>
          {/* glow blob */}
          <div style={{
            position: "absolute", top: -24, right: -24,
            width: 80, height: 80, borderRadius: "50%",
            background: "rgba(34,197,94,0.18)",
          }} />

          <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 12 }}>
            <span style={{ fontSize: 30 }}>💎</span>
            <div>
              <p style={{ margin: "0 0 2px", fontSize: 15, fontWeight: 800, color: "white" }}>
                Сарын эрх
              </p>
              <p style={{ margin: "0 0 6px", fontSize: 17, fontWeight: 900, color: "#22C55E" }}>
                89,000₮{" "}
                <span style={{ fontSize: 12, fontWeight: 600, color: "#6B7280" }}>/сар</span>
              </p>
              <p style={{ margin: 0, fontSize: 11.5, color: "#86EFAC", lineHeight: 1.55 }}>
                Хязгааргүй AI meal plan · Cashback · Badge
              </p>
            </div>
          </div>

          <button
            onClick={goPremium}
            style={{
              width: "100%", padding: "13px 0", borderRadius: 999, border: "none",
              background: "white",
              color: "#111827", fontSize: 14, fontWeight: 800, cursor: "pointer",
            }}
          >
            Одоо авах →
          </button>
        </div>

        {/* Dismiss */}
        <button
          onClick={dismiss}
          style={{
            display: "block", width: "100%", padding: "10px 0",
            background: "transparent", border: "none",
            color: "#9CA3AF", fontSize: 13, fontWeight: 600,
            cursor: "pointer", textAlign: "center",
          }}
        >
          Дараа авна
        </button>
      </div>

      <style>{`
        @keyframes slideUp {
          from { opacity: 0; transform: translateY(48px) scale(0.94); }
          to   { opacity: 1; transform: translateY(0)    scale(1);    }
        }
        @keyframes waveBar {
          0%   { width: 0%;    margin-left: 0; }
          50%  { width: 60%;   margin-left: 20%; }
          100% { width: 0%;    margin-left: 100%; }
        }
      `}</style>
    </div>
  )
}

const mealTypeLabel: Record<string, string> = {
  BREAKFAST: "Өглөөний цай",
  SNACK: "Завсарлага",
  LUNCH: "Үдийн хоол",
  DINNER: "Оройн хоол",
}

export function HomeScreen({ user, meals, waterCups, progress, completedCals, totalCals, walletBalance, dailyDozen = 0, trialEndsAt, subscriptionStatus, streakDays = 0, planStartDate }: Props) {
  const [mealsDone, setMealsDone] = useState<Set<string>>(new Set(meals.filter(m => m.completed).map(m => m.id)))
  const [cups, setCups] = useState(waterCups)
  const [showWelcome, setShowWelcome] = useState(false)

  useEffect(() => {
    if (typeof window === "undefined") return
    const seen = window.localStorage.getItem("joyfit_welcome_seen")
    console.log("welcome_seen value:", seen)
    if (!seen) {
      const timer = setTimeout(() => {
        setShowWelcome(true)
      }, 1000)
      return () => clearTimeout(timer)
    }
  }, [])

  // Calculate trial days remaining
  const trialDaysLeft = (() => {
    if (subscriptionStatus !== "TRIAL" || !trialEndsAt) return null
    const diff = new Date(trialEndsAt).getTime() - Date.now()
    const days = Math.ceil(diff / (1000 * 60 * 60 * 24))
    return days > 0 ? days : 0
  })()

  const hour = new Date().getHours()
  const greeting = hour < 12 ? "☀️ Өглөөний мэнд" : hour < 17 ? "🌤️ Өдрийн мэнд" : "🌙 Оройн мэнд"

  const toggleMeal = async (id: string) => {
    const newDone = new Set(mealsDone)
    const completed = !newDone.has(id)
    if (completed) newDone.add(id); else newDone.delete(id)
    setMealsDone(newDone)
    await fetch(`/api/meals/${id}`, { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ completed }) })
  }

  const toggleWater = async () => {
    const newCups = cups < 8 ? cups + 1 : 0
    setCups(newCups)
    await fetch("/api/water", { method: "PUT", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ cups: newCups }) })
  }

  const R = 40
  const C = 2 * Math.PI * R
  const ringOffset = C - (C * Math.min(progress, 100) / 100)

  const totalProtein = meals.reduce((s, m) => s + m.protein, 0)
  const totalCarbs = meals.reduce((s, m) => s + m.carbs, 0)
  const totalFat = meals.reduce((s, m) => s + m.fat, 0)

  console.log("WelcomeModal rendering, showWelcome:", showWelcome)

  return (
    <div className="screen active animate-fade-in flex-col">

      {/* ── WELCOME POPUP ── */}
      {showWelcome && <WelcomeModal onClose={() => setShowWelcome(false)} />}

      {/* ── PAYMENT PENDING BANNER (TRIAL_PENDING) ── */}
      {subscriptionStatus === "TRIAL_PENDING" && (
        <div style={{
          background: "linear-gradient(135deg, #F59E0B, #D97706)",
          padding: "10px 20px",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          gap: 8,
        }}>
          <span style={{ fontSize: 18 }}>⏳</span>
          <p style={{ margin: 0, fontSize: 13, fontWeight: 800, color: "white" }}>
            Шалгаж байна (≤30 мин)
          </p>
        </div>
      )}

      {/* ── TRIAL COUNTDOWN BANNER ── */}
      {trialDaysLeft !== null && (
        <div style={{
          background: trialDaysLeft <= 1
            ? "linear-gradient(135deg, #EF4444, #DC2626)"
            : trialDaysLeft <= 3
            ? "linear-gradient(135deg, #F59E0B, #D97706)"
            : "linear-gradient(135deg, #22C55E, #15803D)",
          padding: "10px 20px",
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
        }}>
          <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
            <span style={{ fontSize: 18 }}>🎁</span>
            <div>
              <p style={{ margin: 0, fontSize: 12, fontWeight: 800, color: "white" }}>
                Үнэгүй хугацаа: {trialDaysLeft} хоног үлдлээ
              </p>
              <p style={{ margin: 0, fontSize: 10, color: "rgba(255,255,255,0.8)" }}>
                {trialDaysLeft <= 2 ? "Хугацаа дуусахаас өмнө эрхшлэх!" : "7 хоногийн туршилтын хугацаа"}
              </p>
            </div>
          </div>
          <a
            href="/paywall"
            style={{
              background: "rgba(255,255,255,0.25)",
              color: "white",
              fontSize: 11,
              fontWeight: 800,
              padding: "6px 12px",
              borderRadius: 999,
              textDecoration: "none",
              whiteSpace: "nowrap",
              flexShrink: 0,
            }}
          >
            Эрхшлэх →
          </a>
        </div>
      )}

      {/* ── HEADER ── */}
      <div className="px-4 pt-5">
        <div className="flex items-start justify-between">
          <div style={{ minWidth: 0 }}>
            <p className="text-[11px] font-black uppercase tracking-[0.12em] text-[#22C55E]">{greeting}</p>
            <h1 className="text-[1.35rem] font-extrabold text-gray-900 leading-tight mt-0.5 truncate">
              Сайн байна уу, {user?.name || "Та"}!
            </h1>
            <p className="text-[13px] text-gray-400 mt-1">Өнөөдрийн зорилтоо биелүүлэхэд бэлэн үү?</p>
          </div>
          <div className="flex flex-col items-end gap-2 ml-2 flex-shrink-0">
            <div className="w-11 h-11 rounded-full bg-gradient-to-br from-[#22C55E] to-[#15803D] flex items-center justify-center text-white text-[17px] font-extrabold shadow-lg flex-shrink-0">
              {(user?.name || "Т")[0]}
            </div>
            <div className="flex items-center gap-1 bg-orange-50 border border-orange-200 rounded-full px-2.5 py-1 flex-shrink-0">
              <span className="text-xs">🔥</span>
              <span className="text-[11px] font-bold text-orange-600 whitespace-nowrap">{streakDays} өдөр</span>
            </div>
          </div>
        </div>
      </div>

      {/* ── BODY ── */}
      <div className="flex flex-col gap-4 px-4 pt-4 pb-8 overflow-y-auto">

        {/* ── HERO CARD: Calorie Ring ── */}
        <div className="relative rounded-2xl bg-gradient-to-br from-[#22C55E] via-[#16A34A] to-[#14532D] p-4 overflow-hidden shadow-[0_12px_40px_rgba(34,197,94,0.4)]">
          {/* decorative blobs */}
          <div className="absolute -top-10 -right-10 w-48 h-48 rounded-full bg-white/10 pointer-events-none" />
          <div className="absolute -bottom-8 -left-8 w-36 h-36 rounded-full bg-white/10 pointer-events-none" />

          <div className="relative z-10 flex items-center gap-4">
            {/* Ring */}
            <div className="relative flex-shrink-0 w-[100px] h-[100px]">
              <svg viewBox="0 0 100 100" width="100" height="100" className="-rotate-90">
                <circle cx="50" cy="50" r={R} fill="none" stroke="rgba(255,255,255,0.2)" strokeWidth="8" />
                <circle
                  cx="50" cy="50" r={R}
                  fill="none"
                  stroke="white"
                  strokeWidth="8"
                  strokeLinecap="round"
                  strokeDasharray={C}
                  strokeDashoffset={ringOffset}
                  style={{ transition: "stroke-dashoffset 1s cubic-bezier(0.4,0,0.2,1)" }}
                />
              </svg>
              <div className="absolute inset-0 flex flex-col items-center justify-center">
                <span className="text-[1.5rem] font-extrabold text-white leading-none">{progress}%</span>
                <span className="text-[8px] font-bold text-white/60 uppercase tracking-wider mt-0.5">гүйцэтгэл</span>
              </div>
            </div>

            {/* Calorie info + macros */}
            <div className="flex-1 text-white min-w-0">
              <p className="text-[10px] font-black uppercase tracking-[0.1em] text-white/60">Өнөөдрийн зорилт</p>
              <p className="text-[1.6rem] font-extrabold leading-none mt-1">{completedCals.toLocaleString()}</p>
              <p className="text-[13px] text-white/60 font-semibold mt-0.5">/ {totalCals.toLocaleString()} ккал</p>

              <div className="flex gap-4 mt-3">
                {[
                  { val: Math.round(totalProtein), label: "Уураг" },
                  { val: Math.round(totalCarbs), label: "Нүүрс" },
                  { val: Math.round(totalFat), label: "Өөх" },
                ].map(m => (
                  <div key={m.label}>
                    <p className="text-[15px] font-extrabold text-white leading-none">{m.val}г</p>
                    <p className="text-[10px] text-white/60 font-semibold mt-0.5">{m.label}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* ── QUICK STATS ROW ── */}
        <div className="grid grid-cols-3 gap-2">
          {/* Streak */}
          <div className="bg-white rounded-2xl p-3 border border-gray-100 shadow-sm flex flex-col items-center text-center">
            <span className="text-xl">🔥</span>
            <span className="text-[1.25rem] font-extrabold text-gray-900 leading-none mt-1">{streakDays}</span>
            <span className="text-[9px] font-bold text-gray-400 uppercase tracking-wide mt-1">Streak</span>
          </div>

          {/* Wallet */}
          <Link href="/wallet" className="bg-black rounded-2xl p-3 flex flex-col items-center text-center no-underline relative overflow-hidden">
            <div className="absolute inset-0 bg-gradient-to-br from-gray-900 to-black" />
            <span className="text-xl relative z-10">💰</span>
            <span className="text-[13px] font-extrabold text-white leading-none mt-1 relative z-10">{walletBalance.toLocaleString()}</span>
            <span className="text-[9px] font-bold text-gray-400 uppercase tracking-wide mt-1 relative z-10">₮ Wallet</span>
          </Link>

          {/* Water — tap to increment */}
          <button
            onClick={toggleWater}
            className="bg-white rounded-2xl p-3 border border-gray-100 shadow-sm flex flex-col items-center text-center active:scale-95 transition-transform duration-150"
          >
            <span className="text-xl">💧</span>
            <span className="text-[1.25rem] font-extrabold text-gray-900 leading-none mt-1">{cups}<span className="text-sm font-bold text-gray-300">/8</span></span>
            <span className="text-[9px] font-bold text-gray-400 uppercase tracking-wide mt-1">Ус</span>
          </button>
        </div>

        {/* ── MONTHLY PLAN PROGRESS CARD — ACTIVE only (Fix 3) ── */}
        {subscriptionStatus === "ACTIVE" && planStartDate && (() => {
          const planStart = new Date(planStartDate)
          planStart.setHours(0, 0, 0, 0)
          const todayMs = (() => { const d = new Date(); d.setHours(0,0,0,0); return d.getTime() })()
          const currentDayNum = Math.max(1, Math.min(30,
            Math.floor((todayMs - planStart.getTime()) / 86400000) + 1
          ))
          const currentWeek = Math.ceil(currentDayNum / 7)
          const pct = Math.round((currentDayNum / 30) * 100)

          return (
            <div className="bg-white rounded-2xl p-4 border border-gray-100 shadow-sm">
              <div className="flex items-center justify-between mb-3">
                <div>
                  <h2 className="text-[15px] font-extrabold text-gray-900">📅 Сарын төлөвлөгөө</h2>
                </div>
                <Link href="/plan" className="text-sm font-bold text-[#22C55E] no-underline">
                  Харах →
                </Link>
              </div>
              <div className="h-3 bg-gray-100 rounded-full overflow-hidden mb-2">
                <div
                  className="h-full rounded-full transition-all duration-700"
                  style={{
                    width: `${pct}%`,
                    background: "linear-gradient(90deg, #22C55E, #16A34A)",
                  }}
                />
              </div>
              <div className="flex items-center justify-between">
                <p className="text-[12px] text-gray-500 font-semibold">{currentDayNum}/30 өдөр</p>
                <p className="text-[12px] font-bold text-[#22C55E]">
                  Одоо {currentWeek}-р долоо хоногт байна
                </p>
              </div>
            </div>
          )
        })()}

        {/* ── TODAY'S MEALS ── */}
        <div>
          <div className="flex items-center justify-between mb-3">
            <h2 className="text-[17px] font-extrabold text-gray-900">Өнөөдрийн хоол</h2>
            <Link href="/plan" className="text-sm font-bold text-[#22C55E]">Бүгдийг харах</Link>
          </div>

          {meals.length === 0 ? (
            <div className="bg-white rounded-2xl p-8 text-center border border-gray-100">
              <p className="text-sm text-gray-400">Хоол байхгүй байна.</p>
              <Link href="/plan" className="text-sm font-bold text-[#22C55E] mt-2 block">
                AI төлөвлөгөө үүсгэх →
              </Link>
            </div>
          ) : (
            <div className="flex flex-col gap-3">
              {meals.map(meal => {
                const done = mealsDone.has(meal.id)
                return (
                  <button
                    key={meal.id}
                    onClick={() => toggleMeal(meal.id)}
                    className={`w-full flex items-center gap-3 p-3 rounded-2xl border text-left transition-all duration-200 ${
                      done
                        ? "bg-gray-50 border-gray-100 opacity-60"
                        : "bg-white border-gray-100 shadow-sm hover:border-[#22C55E] hover:shadow-md"
                    }`}
                  >
                    <div className="w-10 h-10 rounded-xl bg-green-50 flex items-center justify-center text-xl flex-shrink-0">
                      {meal.emoji || "🍽️"}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-[9px] font-black text-[#22C55E] uppercase tracking-widest">
                        {mealTypeLabel[meal.mealType] || meal.mealType}
                      </p>
                      <p className={`text-[13px] font-bold text-gray-900 mt-0.5 truncate ${done ? "line-through text-gray-400" : ""}`}>
                        {meal.name}
                      </p>
                      <p className="text-[11px] text-gray-400 mt-0.5">
                        {meal.calories} ккал · У:{Math.round(meal.protein)}г · Н:{Math.round(meal.carbs)}г · Ө:{Math.round(meal.fat)}г
                      </p>
                    </div>
                    {/* Green checkbox */}
                    <div className={`w-7 h-7 rounded-full border-2 flex items-center justify-center flex-shrink-0 transition-all duration-200 ${
                      done ? "bg-[#22C55E] border-[#22C55E]" : "border-gray-300"
                    }`}>
                      {done && (
                        <svg width="12" height="9" viewBox="0 0 12 9" fill="none">
                          <path d="M1 4.5L4.5 8L11 1" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                        </svg>
                      )}
                    </div>
                  </button>
                )
              })}
            </div>
          )}
        </div>

        {/* ── DAILY DOZEN ── */}
        <div className="bg-white rounded-2xl p-5 border border-gray-100 shadow-sm">
          <div className="flex items-center justify-between mb-3">
            <div>
              <h2 className="text-[15px] font-extrabold text-gray-900">Daily Dozen</h2>
              <p className="text-[11px] text-gray-400 mt-0.5">Өдрийн 12 эрүүл зорилт</p>
            </div>
            <div className="text-right">
              <span className="text-[1.6rem] font-extrabold text-[#22C55E] leading-none">{dailyDozen}</span>
              <span className="text-base font-bold text-gray-300">/12</span>
            </div>
          </div>
          <div className="h-3 bg-gray-100 rounded-full overflow-hidden">
            <div
              className="h-full rounded-full bg-gradient-to-r from-[#22C55E] to-[#16A34A] transition-all duration-700"
              style={{ width: `${(dailyDozen / 12) * 100}%` }}
            />
          </div>
          <div className="flex justify-between mt-2">
            <span className="text-[10px] text-gray-400 font-semibold">{dailyDozen} гүйцэтгэсэн</span>
            <span className="text-[10px] text-gray-400 font-semibold">{12 - dailyDozen} үлдсэн</span>
          </div>
        </div>

        {/* ── BOTTOM QUICK ACTIONS ── */}
        <div>
          <h2 className="text-[15px] font-extrabold text-gray-900 mb-2">Хурдан үйлдэл</h2>
          <div className="grid grid-cols-4 gap-2">
            {[
              { emoji: "⚖️", label: "Жин", href: "/progress", bg: "bg-green-50" },
              { emoji: "🥗", label: "Хоол", href: "/plan", bg: "bg-blue-50" },
              { emoji: "💧", label: "Ус", href: "/journal", bg: "bg-cyan-50" },
              { emoji: "💰", label: "Wallet", href: "/wallet", bg: "bg-purple-50" },
            ].map(a => (
              <Link
                key={a.label}
                href={a.href}
                className="flex flex-col items-center gap-1.5 py-3 px-1 bg-white rounded-2xl border border-gray-100 shadow-sm hover:border-[#22C55E] hover:shadow-md transition-all duration-200 text-center no-underline"
              >
                <div className={`w-9 h-9 ${a.bg} rounded-lg flex items-center justify-center text-lg`}>
                  {a.emoji}
                </div>
                <span className="text-[10px] font-bold text-gray-500">{a.label}</span>
              </Link>
            ))}
          </div>
        </div>

      </div>
    </div>
  )
}
