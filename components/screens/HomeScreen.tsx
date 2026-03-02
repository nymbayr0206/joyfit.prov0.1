"use client"
import { useState } from "react"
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
}

const mealTypeLabel: Record<string, string> = {
  BREAKFAST: "Өглөөний цай",
  SNACK: "Завсарлага",
  LUNCH: "Үдийн хоол",
  DINNER: "Оройн хоол",
}

export function HomeScreen({ user, meals, waterCups, progress, completedCals, totalCals, walletBalance }: Props) {
  const [mealsDone, setMealsDone] = useState<Set<string>>(new Set(meals.filter(m => m.completed).map(m => m.id)))
  const [cups, setCups] = useState(waterCups)
  const hour = new Date().getHours()
  const greeting = hour < 12 ? "☀️ Өглөөний мэнд" : hour < 17 ? "🌤️ Өдрийн мэнд" : "🌙 Оройн мэнд"

  const toggleMeal = async (id: string) => {
    const newDone = new Set(mealsDone)
    const completed = !newDone.has(id)
    if (completed) newDone.add(id); else newDone.delete(id)
    setMealsDone(newDone)
    await fetch(`/api/meals/${id}`, { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ completed }) })
  }

  const toggleWater = async (idx: number) => {
    const newCups = idx < cups ? idx : idx + 1
    setCups(newCups)
    await fetch("/api/water", { method: "PUT", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ cups: newCups }) })
  }

  const ringOffset = 226 - (226 * Math.min(progress, 100) / 100)
  const totalProtein = meals.reduce((s, m) => s + m.protein, 0)
  const totalCarbs = meals.reduce((s, m) => s + m.carbs, 0)
  const totalFat = meals.reduce((s, m) => s + m.fat, 0)

  return (
    <div className="screen active animate-fade-in flex-col">
      <div className="screen-header">
        <div className="greeting-text">
          <div className="greeting-time">{greeting}</div>
          <h1>Сайн байна уу, {user?.name || "Та"}! 👋</h1>
          <p>Өнөөдрийн зорилтоо биелүүлэхэд бэлэн үү?</p>
        </div>
        <div className="greeting-row">
          <div className="streak-badge">🔥 12 өдөр</div>
          <div className="avatar">{(user?.name || "Т")[0]}</div>
        </div>
      </div>

      <div className="screen-body flex-col gap-6">

        {/* Daily Goal Ring */}
        <div className="daily-goal-card">
          <div className="goal-ring-wrap">
            <svg viewBox="0 0 88 88" width="88" height="88" className="ring-svg">
              <circle cx="44" cy="44" r="36" className="ring-bg" />
              <circle cx="44" cy="44" r="36" className="ring-fg" strokeDasharray="226" strokeDashoffset={ringOffset} />
            </svg>
            <div className="goal-ring-center">
              <div className="goal-pct">{progress}%</div>
              <div className="goal-pct-label">гүйцэтгэл</div>
            </div>
          </div>
          <div className="goal-details">
            <div style={{ fontSize: "19px", fontWeight: "800" }}>Өнөөдрийн зорилт</div>
            <div style={{ fontSize: "13px", color: "var(--text-second)", marginTop: "2px" }}>{completedCals.toLocaleString()} / {totalCals.toLocaleString()} ккал</div>
            <div className="goal-macros">
              {[
                { val: Math.round(totalProtein), unit: "г", label: "Уураг", color: "var(--blue)" },
                { val: Math.round(totalCarbs), unit: "г", label: "Нүүрс", color: "var(--amber)" },
                { val: Math.round(totalFat), unit: "г", label: "Өөх", color: "var(--purple)" },
              ].map(m => (
                <div key={m.label}>
                  <div className="goal-macro-val" style={{ color: m.color }}>{m.val}{m.unit}</div>
                  <div className="goal-macro-lbl">{m.label}</div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Quick Actions */}
        <div>
          <div className="section-hd"><span className="section-title">Хурдан үйлдэл</span></div>
          <div className="quick-actions">
            {[
              { emoji: "⚖️", label: "Жин бүртгэх", href: "/progress", iconBg: "#d1fae5" },
              { emoji: "🥗", label: "Хоол харах", href: "/plan", iconBg: "#dbeafe" },
              { emoji: "💧", label: "Ус нэмэх", href: "/journal", iconBg: "#fef3c7" },
              { emoji: "💰", label: "Wallet", href: "/wallet", iconBg: "#fdf4ff" },
            ].map(a => (
              <Link key={a.label} href={a.href} className="qa-item">
                <div className="qa-icon" style={{ background: a.iconBg }}>{a.emoji}</div>
                <div className="qa-label">{a.label}</div>
              </Link>
            ))}
          </div>
        </div>

        {/* Today meals */}
        <div>
          <div className="section-hd">
            <span className="section-title">Өнөөдрийн хоол</span>
            <Link href="/plan" className="section-action">Бүгдийг харах</Link>
          </div>
          <div className="flex-col gap-3">
            {meals.length === 0 ? (
              <div className="input-hint" style={{ textAlign: "center", padding: "32px", fontSize: "14px" }}>
                Хоол байхгүй байна. <Link href="/plan" className="section-action">AI төлөвлөгөө үүсгэх</Link>
              </div>
            ) : meals.map(meal => {
              const done = mealsDone.has(meal.id)
              return (
                <div key={meal.id} onClick={() => toggleMeal(meal.id)} className={`meal-card ${done ? "done" : ""}`}>
                  <div className="meal-icon">{meal.emoji || "🍽️"}</div>
                  <div className="meal-info">
                    <div className="meal-type">{mealTypeLabel[meal.mealType] || meal.mealType}</div>
                    <div className="meal-name">{meal.name}</div>
                    <div className="meal-cals">{meal.calories} ккал · У:{Math.round(meal.protein)}г · Н:{Math.round(meal.carbs)}г · Ө:{Math.round(meal.fat)}г</div>
                  </div>
                  <div className="meal-check">
                    {done && <svg width="12" height="10" viewBox="0 0 12 10" fill="none"><path d="M1 5L4.5 8.5L11 1.5" stroke="white" strokeWidth="2" strokeLinecap="round"/></svg>}
                  </div>
                </div>
              )
            })}
          </div>
        </div>

        {/* Stats row */}
        <div className="grid-2">
          <div className="stat-card">
            <div className="stat-label">Ус уулт</div>
            <div className="stat-value">{cups} / 8</div>
            <div className="stat-trend" style={{ color: "var(--blue)" }}>💧 {8 - cups} аяга үлдсэн</div>
            <div className="progress-track mt-4">
              <div className="progress-fill blue" style={{ width: `${cups/8*100}%` }} />
            </div>
            <div className="water-cups mt-4">
              {Array.from({length: 8}, (_, i) => (
                <div key={i} onClick={() => toggleWater(i)} className={`water-cup ${i < cups ? "filled" : ""}`}>
                  {i < cups ? "💧" : "🥛"}
                </div>
              ))}
            </div>
          </div>

          {/* Wallet teaser */}
          <Link href="/wallet" className="wallet-card" style={{ textDecoration: "none" }}>
            <div className="wallet-label">Wallet баланс</div>
            <div className="wallet-amount">{walletBalance.toLocaleString()} ₮</div>
            <div style={{ fontSize: "13px", opacity: .7, marginTop: "4px" }}>Энэ долоо хоног +5,000 ₮ авах боломжтой</div>
            <div style={{ fontSize: 40, textAlign: "right", marginTop: "auto" }}>💰</div>
          </Link>
        </div>

      </div>
    </div>
  )
}