"use client"
import { useState, useEffect } from "react"

const mealTypeLabel: Record<string, string> = {
  BREAKFAST: "Өглөөний цай", SNACK: "Завсарлага", LUNCH: "Үдийн хоол", DINNER: "Оройн хоол",
}
const DAYS = ["Да", "Мя", "Лх", "Пү", "Ба", "Бя", "Ня"]

function getDateForDay(offset: number): string {
  const d = new Date()
  d.setDate(d.getDate() + offset)
  return d.toISOString().split("T")[0]
}

export function PlanScreen({ initialMeals }: { initialMeals: any[] }) {
  const [meals, setMeals] = useState(initialMeals)
  const [loading, setLoading] = useState(false)
  const [selectedDay, setSelectedDay] = useState(0)

  useEffect(() => {
    const date = getDateForDay(selectedDay)
    fetch(`/api/meals?date=${date}`)
      .then(r => r.json())
      .then(setMeals)
      .catch(() => setMeals([]))
  }, [selectedDay])

  const generatePlan = async () => {
    setLoading(true)
    const res = await fetch("/api/meal-plan", { method: "POST" })
    if (res.ok) {
      const date = getDateForDay(selectedDay)
      const fetchMeals = await fetch(`/api/meals?date=${date}`)
      setMeals(await fetchMeals.json())
    }
    setLoading(false)
  }

  const toggleMeal = async (id: string) => {
    const meal = meals.find(m => m.id === id)
    if (!meal) return
    const completed = !meal.completed
    setMeals(prev => prev.map(m => m.id === id ? { ...m, completed } : m))
    await fetch(`/api/meals/${id}`, { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ completed }) })
  }

  const completedCount = meals.filter(m => m.completed).length
  const today = new Date()
  const totalCals = meals.reduce((s, m) => s + m.calories, 0)
  const totalProtein = meals.reduce((s, m) => s + m.protein, 0)

  return (
    <div className="screen active animate-fade-in flex-col">
      <div className="screen-header">
        <div>
          <h1 style={{ fontSize: "2rem", fontWeight: "800" }}>AI Хоолны төлөвлөгөө</h1>
          <p style={{ color: "var(--text-second)", marginTop: "4px" }}>Dr. Greger Daily Dozen · 14 хоног</p>
        </div>
        <button className="btn btn-primary btn-sm" onClick={generatePlan} disabled={loading}>
          {loading ? "⏳ Үүсгэж байна..." : "🤖 Дахин үүсгэх"}
        </button>
      </div>

      <div className="screen-body flex-col gap-5">

        {/* Day selector */}
        <div className="day-selector">
          {DAYS.map((d, i) => {
            const date = new Date(today)
            date.setDate(today.getDate() + i)
            const isToday = i === 0
            return (
              <div key={i} onClick={() => setSelectedDay(i)} className={`day-btn ${selectedDay === i ? "active" : ""}`}>
                <span className="day-name">{d}</span>
                <span className="day-num">{date.getDate()}</span>
                {isToday && <div className="day-dot" />}
              </div>
            )
          })}
        </div>

        {/* Progress */}
        <div className="completion-bar">
          <div className="completion-label">Өнөөдрийн гүйцэтгэл</div>
          <div style={{ flex: 1 }}>
            <div className="progress-track">
              <div className="progress-fill" style={{ width: `${meals.length ? completedCount/meals.length*100 : 0}%` }} />
            </div>
          </div>
          <div className="completion-count">{completedCount} / {meals.length}</div>
        </div>

        {/* Macro summary */}
        <div className="macro-summary">
          <div className="macro-item cal"><div className="macro-val">{totalCals.toLocaleString()}</div><div className="macro-name">ккал</div></div>
          <div className="macro-item pro"><div className="macro-val">{Math.round(totalProtein)}г</div><div className="macro-name">уураг</div></div>
          <div className="macro-item carb"><div className="macro-val">{Math.round(meals.reduce((s,m) => s+m.carbs, 0))}г</div><div className="macro-name">нүүрс</div></div>
          <div className="macro-item fat"><div className="macro-val">{Math.round(meals.reduce((s,m) => s+m.fat, 0))}г</div><div className="macro-name">өөх тос</div></div>
        </div>

        {/* Meals list */}
        {loading ? (
          <div className="ai-loader">
            <div className="ai-dots">
              <div className="ai-dot" /><div className="ai-dot" /><div className="ai-dot" />
            </div>
            <div>
              <div style={{ fontSize: "13px", fontWeight: "700", color: "var(--brand)" }}>AI хоолны төлөвлөгөө үүсгэж байна...</div>
              <div style={{ fontSize: "11px", color: "var(--text-second)", marginTop: "2px" }}>Dr. Greger Daily Dozen зарчмаар</div>
            </div>
          </div>
        ) : (
          <div className="flex-col gap-3">
            {meals.length === 0 ? (
              <div style={{ textAlign: "center", padding: "48px", color: "var(--text-hint)" }}>
                <div style={{ fontSize: "48px", marginBottom: "12px" }}>🤖</div>
                <div style={{ fontSize: "16px", fontWeight: "700" }}>Хоолны төлөвлөгөө байхгүй</div>
                <div style={{ fontSize: "14px", marginTop: "8px" }}>AI-аар үүсгэхийн тулд дээрх товчийг дарна уу</div>
              </div>
            ) : meals.map(meal => (
              <div key={meal.id} onClick={() => toggleMeal(meal.id)} className={`meal-card ${meal.completed ? "done" : ""}`}>
                <div className="meal-icon">{meal.emoji || "🍽️"}</div>
                <div className="meal-info">
                  <div className="meal-type">{mealTypeLabel[meal.mealType]}</div>
                  <div className="meal-name">{meal.name}</div>
                  <div className="meal-cals">{meal.calories} ккал · У:{Math.round(meal.protein)}г · Н:{Math.round(meal.carbs)}г · Ө:{Math.round(meal.fat)}г</div>
                </div>
                <div className="meal-check">
                  {meal.completed && <svg width="12" height="10" viewBox="0 0 12 10" fill="none"><path d="M1 5L4.5 8.5L11 1.5" stroke="white" strokeWidth="2" strokeLinecap="round"/></svg>}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}