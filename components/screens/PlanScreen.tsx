"use client"
import { useState, useEffect } from "react"
import Link from "next/link"

const mealTypeLabel: Record<string, string> = {
  BREAKFAST: "Өглөөний цай", SNACK: "Завсарлага", LUNCH: "Үдийн хоол", DINNER: "Оройн хоол",
}

// Mongolian day-of-week abbreviations (Sunday=0 … Saturday=6)
const MN_DAYS = ["НЯ", "ДА", "МЯ", "ЛХ", "ПҮ", "БА", "БЯ"]

interface Recipe {
  mealName: string
  emoji: string
  calories: number
  protein: number
  carbs: number
  fat: number
  prepTime: number
  cookTime: number
  servings: number
  ingredients: { name: string; amount: string; unit: string; category: string }[]
  steps: string[]
  tips: string
  dailyDozenCategories: string[]
}

function RecipeModal({ meal, onClose }: { meal: any; onClose: () => void }) {
  const [recipe, setRecipe] = useState<Recipe | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetch("/api/recipes/generate", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        mealName: meal.name,
        calories: meal.calories,
        protein: meal.protein,
        carbs: meal.carbs,
        fat: meal.fat,
        emoji: meal.emoji,
      }),
    })
      .then(r => r.json())
      .then(data => { setRecipe(data); setLoading(false) })
      .catch(() => setLoading(false))
  }, [meal])

  const categoryIcon: Record<string, string> = {
    мах: "🥩", ногоо: "🥬", тариалан: "🌾", "сүүн бүтээгдэхүүн": "🥛",
    жимс: "🍎", ундаа: "💧", бусад: "🧴",
  }

  return (
    <div
      onClick={onClose}
      style={{
        position: "fixed", inset: 0, background: "rgba(0,0,0,0.55)", zIndex: 1000,
        display: "flex", alignItems: "flex-end", justifyContent: "center",
      }}
    >
      <div
        onClick={e => e.stopPropagation()}
        style={{
          background: "white",
          borderRadius: "24px 24px 0 0",
          width: "100%",
          maxWidth: 430,
          maxHeight: "90vh",
          overflowY: "auto",
          padding: "0 0 40px",
        }}
      >
        <div style={{ display: "flex", justifyContent: "center", padding: "12px 0 0" }}>
          <div style={{ width: 36, height: 4, borderRadius: 999, background: "#E5E7EB" }} />
        </div>

        {loading ? (
          <div style={{ textAlign: "center", padding: "48px 24px" }}>
            <div style={{ fontSize: 48, marginBottom: 16 }}>🤖</div>
            <p style={{ fontWeight: 700, color: "#374151", fontSize: 15 }}>AI жор үүсгэж байна...</p>
            <p style={{ fontSize: 13, color: "#9CA3AF" }}>Claude-аас жор авч байна</p>
          </div>
        ) : recipe ? (
          <div style={{ padding: "16px 20px" }}>
            <div style={{
              background: "linear-gradient(135deg, #F0FDF4, #DCFCE7)",
              borderRadius: 20, padding: "20px", textAlign: "center", marginBottom: 20,
            }}>
              <div style={{ fontSize: 48, marginBottom: 8 }}>{recipe.emoji}</div>
              <h2 style={{ fontSize: "1.2rem", fontWeight: 800, color: "#111827", margin: "0 0 8px" }}>{recipe.mealName}</h2>
              <div style={{ display: "flex", justifyContent: "center", gap: 16, flexWrap: "wrap" }}>
                <span style={{ fontSize: 12, color: "#6B7280", fontWeight: 600 }}>⏱ Бэлтгэх: {recipe.prepTime}мин</span>
                <span style={{ fontSize: 12, color: "#6B7280", fontWeight: 600 }}>🍳 Хоол хийх: {recipe.cookTime}мин</span>
                <span style={{ fontSize: 12, color: "#6B7280", fontWeight: 600 }}>🍽 {recipe.servings} порц</span>
              </div>
            </div>

            <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 8, marginBottom: 20 }}>
              {[
                { label: "Калори", val: `${recipe.calories}`, unit: "ккал", color: "#22C55E" },
                { label: "Уураг", val: `${recipe.protein}`, unit: "г", color: "#3B82F6" },
                { label: "Нүүрс", val: `${recipe.carbs}`, unit: "г", color: "#F59E0B" },
                { label: "Өөх", val: `${recipe.fat}`, unit: "г", color: "#EF4444" },
              ].map(m => (
                <div key={m.label} style={{ background: "#F9FAFB", borderRadius: 12, padding: "10px 8px", textAlign: "center" }}>
                  <p style={{ margin: 0, fontSize: "1.1rem", fontWeight: 800, color: m.color }}>{m.val}</p>
                  <p style={{ margin: "1px 0 0", fontSize: 9, color: "#9CA3AF", fontWeight: 600, textTransform: "uppercase" }}>{m.unit} {m.label}</p>
                </div>
              ))}
            </div>

            {recipe.dailyDozenCategories?.length > 0 && (
              <div style={{ marginBottom: 20 }}>
                <h3 style={{ fontSize: 13, fontWeight: 800, color: "#111827", marginBottom: 8 }}>🌿 Daily Dozen</h3>
                <div style={{ display: "flex", flexWrap: "wrap", gap: 6 }}>
                  {recipe.dailyDozenCategories.map((cat: string) => (
                    <span key={cat} style={{
                      background: "#F0FDF4", color: "#15803D", fontSize: 11, fontWeight: 700,
                      padding: "4px 10px", borderRadius: 999, border: "1px solid #BBF7D0",
                    }}>✓ {cat}</span>
                  ))}
                </div>
              </div>
            )}

            <div style={{ marginBottom: 20 }}>
              <h3 style={{ fontSize: 15, fontWeight: 800, color: "#111827", marginBottom: 12 }}>🛒 Орц материал</h3>
              <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
                {recipe.ingredients.map((ing, i) => (
                  <div key={i} style={{
                    display: "flex", alignItems: "center", gap: 10,
                    padding: "10px 12px", background: "#F9FAFB", borderRadius: 10,
                  }}>
                    <span style={{ fontSize: 18, flexShrink: 0 }}>{categoryIcon[ing.category] || "🧴"}</span>
                    <span style={{ flex: 1, fontSize: 14, color: "#111827", fontWeight: 600 }}>{ing.name}</span>
                    <span style={{ fontSize: 13, color: "#22C55E", fontWeight: 700, whiteSpace: "nowrap" }}>
                      {ing.amount} {ing.unit}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            <div style={{ marginBottom: 20 }}>
              <h3 style={{ fontSize: 15, fontWeight: 800, color: "#111827", marginBottom: 12 }}>👨‍🍳 Хийх арга</h3>
              <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
                {recipe.steps.map((step, i) => (
                  <div key={i} style={{ display: "flex", gap: 12, alignItems: "flex-start" }}>
                    <div style={{
                      width: 28, height: 28, borderRadius: "50%", background: "#22C55E",
                      color: "white", fontSize: 12, fontWeight: 800,
                      display: "flex", alignItems: "center", justifyContent: "center",
                      flexShrink: 0, marginTop: 2,
                    }}>{i + 1}</div>
                    <p style={{ margin: 0, fontSize: 14, color: "#374151", lineHeight: 1.5, flex: 1 }}>
                      {step.replace(/^\d+\.\s*/, "")}
                    </p>
                  </div>
                ))}
              </div>
            </div>

            {recipe.tips && (
              <div style={{
                background: "#FFFBEB", borderRadius: 14, padding: "14px 16px",
                border: "1px solid #FDE68A", marginBottom: 20,
              }}>
                <p style={{ margin: 0, fontSize: 13, color: "#92400E", fontWeight: 600 }}>
                  💡 <strong>Зөвлөгөө:</strong> {recipe.tips}
                </p>
              </div>
            )}

            <button onClick={onClose} style={{
              width: "100%", padding: "16px", borderRadius: 999,
              border: "none", background: "#F3F4F6", color: "#374151",
              fontSize: 15, fontWeight: 700, cursor: "pointer",
            }}>Хаах</button>
          </div>
        ) : (
          <div style={{ textAlign: "center", padding: "40px 24px" }}>
            <p style={{ color: "#EF4444", fontWeight: 700 }}>Жор авахад алдаа гарлаа</p>
            <button onClick={onClose} style={{ marginTop: 12, padding: "10px 24px", borderRadius: 999, border: "1.5px solid #E5E7EB", background: "white", cursor: "pointer", fontWeight: 700 }}>Хаах</button>
          </div>
        )}
      </div>
    </div>
  )
}

export function PlanScreen({
  initialMeals,
  subscriptionStatus = "TRIAL",
  planDays = 7,
  planStartDate,
}: {
  initialMeals: any[]
  subscriptionStatus?: string
  planDays?: number
  planStartDate?: string
}) {
  const isActive = subscriptionStatus === "ACTIVE"

  // Resolve plan start — normalise to midnight
  const planStart = (() => {
    const d = planStartDate ? new Date(planStartDate) : new Date()
    d.setHours(0, 0, 0, 0)
    return d
  })()

  // Which plan-day-number (1-indexed) does today fall on?
  const todayMs = (() => { const d = new Date(); d.setHours(0,0,0,0); return d.getTime() })()
  const todayPlanDay = Math.max(1, Math.min(planDays,
    Math.floor((todayMs - planStart.getTime()) / 86400000) + 1
  ))

  // Initial week derived from today's plan day
  const initialWeek = Math.min(4, Math.ceil(todayPlanDay / 7))

  // ── State ──────────────────────────────────────────────────────────────────
  const [allMeals, setAllMeals] = useState(initialMeals)
  const [isRegenerating, setIsRegenerating] = useState(false)
  const [activeWeek, setActiveWeek] = useState(initialWeek)
  const [activeDay, setActiveDay] = useState(todayPlanDay)   // 1-indexed plan day
  const [selectedMeal, setSelectedMeal] = useState<any | null>(null)
  const [weekCompleteToast, setWeekCompleteToast] = useState<number | null>(null)

  // ── Derived week boundaries ────────────────────────────────────────────────
  const weekStart = (activeWeek - 1) * 7 + 1                        // e.g. 1, 8, 15, 22
  const weekLastDay = activeWeek === 4 ? planDays : activeWeek * 7  // e.g. 7, 14, 21, 30

  // ── Filter meals for the active plan day (client-side, no timezone issues) ─
  const currentMeals = allMeals.filter(m => (m.dayNumber ?? 1) === activeDay)

  // ── Toggle meal completion ─────────────────────────────────────────────────
  const toggleMeal = async (id: string, e: React.MouseEvent) => {
    e.stopPropagation()
    const meal = allMeals.find(m => m.id === id)
    if (!meal) return
    const completed = !meal.completed
    setAllMeals(prev => prev.map(m => m.id === id ? { ...m, completed } : m))
    await fetch(`/api/meals/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ completed }),
    })
  }

  // ── Regenerate meal plan ───────────────────────────────────────────────────
  const handleRegenerate = async () => {
    setIsRegenerating(true)
    try {
      const res = await fetch("/api/meal-plan", { method: "POST" })
      if (res.ok) {
        window.location.reload()
      }
    } catch {
      // ignore
    }
    setIsRegenerating(false)
  }

  const completedCount = currentMeals.filter(m => m.completed).length
  const totalCals = currentMeals.reduce((s, m) => s + m.calories, 0)
  const totalProtein = currentMeals.reduce((s, m) => s + m.protein, 0)

  // ── Week completion celebration (Fix 4) ────────────────────────────────────
  useEffect(() => {
    if (!isActive || currentMeals.length === 0) return
    const allDone = completedCount === currentMeals.length
    const isLastDayOfWeek = activeDay === weekLastDay
    const canAdvance = activeWeek < 4

    if (allDone && isLastDayOfWeek && canAdvance) {
      setWeekCompleteToast(activeWeek)
      const nextWeek = activeWeek + 1
      const timer = setTimeout(() => {
        setWeekCompleteToast(null)
        setActiveWeek(nextWeek)
        setActiveDay((nextWeek - 1) * 7 + 1)
      }, 2000)
      return () => clearTimeout(timer)
    }
  }, [completedCount, currentMeals.length, activeDay, weekLastDay, activeWeek, isActive]) // eslint-disable-line react-hooks/exhaustive-deps

  // ── Week tab handler ───────────────────────────────────────────────────────
  const handleWeekChange = (week: number) => {
    const wStart = (week - 1) * 7 + 1
    const wEnd = week === 4 ? planDays : week * 7
    setActiveWeek(week)
    // Stay on today if it's inside the target week, otherwise go to first day of that week
    setActiveDay(todayPlanDay >= wStart && todayPlanDay <= wEnd ? todayPlanDay : wStart)
  }

  // Shopping link — pass plan start & current week so shopping page can filter
  const planStartStr = planStart.toISOString().split("T")[0]
  const shoppingHref = `/plan/shopping?week=${isActive ? activeWeek : 1}&active=${isActive ? "1" : "0"}&start=${planStartStr}`

  return (
    <div className="screen active animate-fade-in flex-col">
      {/* Inject keyframes */}
      <style>{`
        @keyframes toastSlideUp {
          from { opacity: 0; transform: translateX(-50%) translateY(16px); }
          to   { opacity: 1; transform: translateX(-50%) translateY(0); }
        }
      `}</style>

      {selectedMeal && <RecipeModal meal={selectedMeal} onClose={() => setSelectedMeal(null)} />}

      {/* ── Week completion toast (Fix 4) ── */}
      {weekCompleteToast !== null && (
        <div style={{
          position: "fixed",
          bottom: 90,
          left: "50%",
          transform: "translateX(-50%)",
          background: "linear-gradient(135deg, #22C55E, #15803D)",
          color: "white",
          borderRadius: 999,
          padding: "14px 24px",
          zIndex: 999,
          fontSize: 14,
          fontWeight: 800,
          boxShadow: "0 8px 24px rgba(34,197,94,0.45)",
          whiteSpace: "nowrap",
          animation: "toastSlideUp 300ms ease-out",
        }}>
          🎉 {weekCompleteToast}-р долоо хоног дууслаа! Дараагийн долоо хоног бэлэн байна
        </div>
      )}

      {/* ── Header ── */}
      <div className="screen-header">
        <div>
          <h1 style={{ fontSize: "1.5rem", fontWeight: "800" }}>AI Хоолны төлөвлөгөө</h1>
          <p style={{ color: "var(--text-second)", marginTop: "4px", fontSize: 13 }}>
            Dr. Greger Daily Dozen · {planDays} хоног
          </p>
        </div>
      </div>

      <div className="screen-body flex-col gap-5">

        {/* ── Week tabs — ACTIVE only (Fix 1) ── */}
        {isActive && (
          <div style={{ display: "flex", gap: 4, overflowX: "auto", WebkitOverflowScrolling: "touch", scrollbarWidth: "none", msOverflowStyle: "none" }}>
            {[1, 2, 3, 4].map(w => (
              <button
                key={w}
                onClick={() => handleWeekChange(w)}
                style={{
                  flex: "1 0 auto",
                  padding: "8px 10px",
                  borderRadius: 10,
                  border: "none",
                  background: activeWeek === w ? "#22C55E" : "white",
                  color: activeWeek === w ? "white" : "#6B7280",
                  fontSize: 11,
                  fontWeight: 800,
                  cursor: "pointer",
                  boxShadow: activeWeek === w
                    ? "0 4px 12px rgba(34,197,94,0.35)"
                    : "0 1px 4px rgba(0,0,0,0.07)",
                  transition: "all 180ms ease",
                  letterSpacing: "0.01em",
                  whiteSpace: "nowrap",
                  minHeight: 44,
                }}
              >
                {w}-р 7 хоног
              </button>
            ))}
          </div>
        )}

        {/* ── Day selector — 7 days of active week (Fix 1) ── */}
        {isActive ? (
          // ACTIVE: show week's 7 days in a flex row
          <div style={{ display: "flex", gap: 4, overflowX: "auto", WebkitOverflowScrolling: "touch", scrollbarWidth: "none", paddingBottom: 4 }}>
            {Array.from({ length: weekLastDay - weekStart + 1 }, (_, i) => {
              const dayNum = weekStart + i
              const d = new Date(planStart)
              d.setDate(d.getDate() + dayNum - 1)
              const isToday = dayNum === todayPlanDay
              return (
                <div
                  key={dayNum}
                  onClick={() => setActiveDay(dayNum)}
                  className={`day-btn ${activeDay === dayNum ? "active" : ""}`}
                  style={{ flex: 1 }}
                >
                  <span className="day-name">{MN_DAYS[d.getDay()]}</span>
                  <span className="day-num">{d.getDate()}</span>
                  {isToday && <div className="day-dot" />}
                </div>
              )
            })}
          </div>
        ) : (
          // TRIAL: original 7-day fixed row using .day-selector CSS class
          <div className="day-selector">
            {Array.from({ length: planDays }, (_, i) => {
              const dayNum = i + 1
              const d = new Date(planStart)
              d.setDate(d.getDate() + dayNum - 1)
              const isToday = dayNum === todayPlanDay
              return (
                <div
                  key={dayNum}
                  onClick={() => setActiveDay(dayNum)}
                  className={`day-btn ${activeDay === dayNum ? "active" : ""}`}
                >
                  <span className="day-name">{MN_DAYS[d.getDay()]}</span>
                  <span className="day-num">{d.getDate()}</span>
                  {isToday && <div className="day-dot" />}
                </div>
              )
            })}
          </div>
        )}

        {/* ── Progress bar ── */}
        <div className="completion-bar">
          <div className="completion-label">
            {activeDay}-р өдрийн гүйцэтгэл
          </div>
          <div style={{ flex: 1 }}>
            <div className="progress-track">
              <div className="progress-fill" style={{ width: `${currentMeals.length ? completedCount / currentMeals.length * 100 : 0}%` }} />
            </div>
          </div>
          <div className="completion-count">{completedCount} / {currentMeals.length}</div>
        </div>

        {/* ── Macro summary ── */}
        <div className="macro-summary">
          <div className="macro-item cal"><div className="macro-val">{totalCals.toLocaleString()}</div><div className="macro-name">ккал</div></div>
          <div className="macro-item pro"><div className="macro-val">{Math.round(totalProtein)}г</div><div className="macro-name">уураг</div></div>
          <div className="macro-item carb"><div className="macro-val">{Math.round(currentMeals.reduce((s, m) => s + m.carbs, 0))}г</div><div className="macro-name">нүүрс</div></div>
          <div className="macro-item fat"><div className="macro-val">{Math.round(currentMeals.reduce((s, m) => s + m.fat, 0))}г</div><div className="macro-name">өөх тос</div></div>
        </div>

        {/* ── Shopping list link — passes week context ── */}
        <Link
          href={shoppingHref}
          style={{
            display: "flex", alignItems: "center", gap: 10,
            padding: "12px 16px", background: "#F0FDF4",
            borderRadius: 14, border: "1.5px solid #BBF7D0", textDecoration: "none",
          }}
        >
          <span style={{ fontSize: 22 }}>🛒</span>
          <div style={{ flex: 1 }}>
            <p style={{ margin: 0, fontSize: 14, fontWeight: 700, color: "#15803D" }}>
              {isActive ? `${activeWeek}-р 7 хоногийн жагсаалт` : "Долоо хоногийн жагсаалт"}
            </p>
            <p style={{ margin: 0, fontSize: 11, color: "#6B7280" }}>
              7 хоногийн хоолны орц материал
            </p>
          </div>
          <span style={{ fontSize: 16, color: "#22C55E", fontWeight: 700 }}>→</span>
        </Link>

        {/* ── Meals list ── */}
        <div className="flex-col gap-3">
          {allMeals.length === 0 ? (
            // No plan at all — show regenerate button
            <div style={{ textAlign: "center", padding: "48px 24px", color: "var(--text-hint)" }}>
              <div style={{ fontSize: "48px", marginBottom: "12px" }}>🤖</div>
              <div style={{ fontSize: "16px", fontWeight: "700", color: "#111827" }}>Хоолны төлөвлөгөө байхгүй</div>
              <div style={{ fontSize: "14px", marginTop: "8px", marginBottom: "24px", color: "#6B7280" }}>
                AI-аар хоолны төлөвлөгөө үүсгэхийн тулд доорх товчийг дарна уу
              </div>
              <button
                onClick={handleRegenerate}
                disabled={isRegenerating}
                style={{
                  padding: "14px 32px", borderRadius: 999, border: "none",
                  background: isRegenerating ? "#D1FAE5" : "linear-gradient(135deg, #22C55E, #15803D)",
                  color: isRegenerating ? "#6B7280" : "white",
                  fontSize: 15, fontWeight: 700, cursor: isRegenerating ? "not-allowed" : "pointer",
                  boxShadow: isRegenerating ? "none" : "0 4px 16px rgba(34,197,94,0.3)",
                  transition: "all 200ms",
                }}
              >
                {isRegenerating ? "⏳ Үүсгэж байна..." : "🤖 AI Хоол Үүсгэх"}
              </button>
            </div>
          ) : currentMeals.length === 0 ? (
            // Plan exists but no meals on this specific day
            <div style={{ textAlign: "center", padding: "48px 24px", color: "var(--text-hint)" }}>
              <div style={{ fontSize: "40px", marginBottom: "12px" }}>📅</div>
              <div style={{ fontSize: "15px", fontWeight: "700", color: "#374151" }}>Энэ өдрийн хоол байхгүй</div>
            </div>
          ) : currentMeals.map(meal => (
            <div
              key={meal.id}
              onClick={() => setSelectedMeal(meal)}
              className={`meal-card ${meal.completed ? "done" : ""}`}
              style={{ cursor: "pointer" }}
            >
              <div className="meal-icon">{meal.emoji || "🍽️"}</div>
              <div className="meal-info">
                <div className="meal-type">{mealTypeLabel[meal.mealType]}</div>
                <div className="meal-name">{meal.name}</div>
                <div className="meal-cals">{meal.calories} ккал · У:{Math.round(meal.protein)}г · Н:{Math.round(meal.carbs)}г · Ө:{Math.round(meal.fat)}г</div>
                <div style={{ fontSize: 11, color: "#22C55E", marginTop: 3, fontWeight: 600 }}>👆 Жор харах</div>
              </div>
              <div
                className="meal-check"
                onClick={(e) => toggleMeal(meal.id, e)}
                style={{ zIndex: 2 }}
              >
                {meal.completed && <svg width="12" height="10" viewBox="0 0 12 10" fill="none"><path d="M1 5L4.5 8.5L11 1.5" stroke="white" strokeWidth="2" strokeLinecap="round" /></svg>}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
