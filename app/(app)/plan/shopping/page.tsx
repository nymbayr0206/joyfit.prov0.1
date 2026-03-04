"use client"
import { useState, useEffect, useCallback, Suspense } from "react"
import { useRouter, useSearchParams } from "next/navigation"

interface Ingredient {
  name: string
  totalAmount: number
  unit: string
  category: string
}

const CATEGORY_LABELS: Record<string, { label: string; emoji: string }> = {
  ногоо: { label: "Ногоо", emoji: "🥬" },
  мах: { label: "Мах & Уураг", emoji: "🥩" },
  тариалан: { label: "Тариалан & Будаа", emoji: "🌾" },
  "сүүн бүтээгдэхүүн": { label: "Сүүн бүтээгдэхүүн", emoji: "🥛" },
  жимс: { label: "Жимс", emoji: "🍎" },
  ундаа: { label: "Ундаа", emoji: "💧" },
  бусад: { label: "Бусад", emoji: "🧴" },
}

const CATEGORY_ORDER = ["мах", "ногоо", "тариалан", "жимс", "сүүн бүтээгдэхүүн", "ундаа", "бусад"]

// ── Inner client component that reads search params ─────────────────────────
function ShoppingContent() {
  const router = useRouter()
  const searchParams = useSearchParams()

  const weekParam = Math.max(1, Math.min(4, parseInt(searchParams.get("week") || "1")))
  const isActive = searchParams.get("active") === "1"
  const planStartParam = searchParams.get("start") || ""

  const [selectedWeek, setSelectedWeek] = useState(weekParam)
  const [loading, setLoading] = useState(true)
  const [ingredients, setIngredients] = useState<Ingredient[]>([])
  const [checked, setChecked] = useState<Set<string>>(new Set())
  const [copied, setCopied] = useState(false)
  const [error, setError] = useState("")

  // Load shopping list for the selected week via the GET endpoint
  const loadShoppingList = useCallback(async (week: number) => {
    setLoading(true)
    setError("")
    setChecked(new Set()) // reset check state when week changes
    try {
      const params = new URLSearchParams({ weekNumber: String(week) })
      if (planStartParam) params.set("planStart", planStartParam)

      const res = await fetch(`/api/recipes/shopping-list?${params.toString()}`)
      if (res.ok) {
        const data = await res.json()
        setIngredients(data.ingredients || [])
      } else {
        setIngredients(buildFallbackList())
      }
    } catch {
      setError("Жагсаалт ачааллахад алдаа гарлаа")
    } finally {
      setLoading(false)
    }
  }, [planStartParam]) // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => { loadShoppingList(selectedWeek) }, [selectedWeek, loadShoppingList])

  const buildFallbackList = (): Ingredient[] => [
    { name: "Цагаан будаа", totalAmount: 1400, unit: "г", category: "тариалан" },
    { name: "Тахианы цээж", totalAmount: 700, unit: "г", category: "мах" },
    { name: "Байцаа", totalAmount: 500, unit: "г", category: "ногоо" },
    { name: "Лук", totalAmount: 300, unit: "г", category: "ногоо" },
    { name: "Улаан лооль", totalAmount: 400, unit: "г", category: "ногоо" },
    { name: "Тахианы өндөг", totalAmount: 7, unit: "ш", category: "сүүн бүтээгдэхүүн" },
    { name: "Самар", totalAmount: 200, unit: "г", category: "бусад" },
    { name: "Алим", totalAmount: 7, unit: "ш", category: "жимс" },
    { name: "Загас (хавтан)", totalAmount: 500, unit: "г", category: "мах" },
    { name: "Хар буурцаг", totalAmount: 400, unit: "г", category: "тариалан" },
  ]

  const toggleItem = (name: string) => {
    setChecked(prev => {
      const next = new Set(prev)
      if (next.has(name)) next.delete(name); else next.add(name)
      return next
    })
  }

  const grouped = CATEGORY_ORDER.reduce<Record<string, Ingredient[]>>((acc, cat) => {
    const items = ingredients.filter(i => i.category === cat)
    if (items.length > 0) acc[cat] = items
    return acc
  }, {})

  const weekLabel = (w: number) => `${w}-р 7 хоног`

  const buildShareText = () => {
    let text = `🛒 JoyFit — ${weekLabel(selectedWeek)}ийн жагсаалт\n\n`
    for (const cat of CATEGORY_ORDER) {
      const items = grouped[cat]
      if (!items?.length) continue
      const c = CATEGORY_LABELS[cat]
      text += `${c.emoji} ${c.label}:\n`
      items.forEach(i => {
        const tick = checked.has(i.name) ? "✓ " : "• "
        text += `${tick}${i.name} — нийт ${i.totalAmount}${i.unit}\n`
      })
      text += "\n"
    }
    return text
  }

  const handleCopy = () => {
    navigator.clipboard.writeText(buildShareText()).then(() => {
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    })
  }

  const handleShare = () => {
    if (navigator.share) {
      navigator.share({ title: "JoyFit Жагсаалт", text: buildShareText() })
    } else {
      handleCopy()
    }
  }

  const checkedCount = checked.size
  const totalCount = ingredients.length

  return (
    <div style={{
      minHeight: "100vh",
      background: "#F9FAFB",
      paddingBottom: 140,
    }}>
      {/* ── Sticky header ── */}
      <div style={{
        background: "white",
        padding: "16px 16px 0",
        borderBottom: "1px solid #F3F4F6",
        position: "sticky",
        top: 0,
        zIndex: 10,
      }}>
        <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
          <button
            onClick={() => router.back()}
            style={{
              width: 36, height: 36, borderRadius: "50%", border: "1.5px solid #E5E7EB",
              background: "white", display: "flex", alignItems: "center", justifyContent: "center",
              cursor: "pointer", flexShrink: 0, fontSize: 15,
            }}
          >←</button>
          <div style={{ flex: 1, minWidth: 0 }}>
            <h1 style={{ fontSize: "1.1rem", fontWeight: 800, color: "#111827", margin: 0 }}>
              🛒 {isActive ? weekLabel(selectedWeek) + "ийн жагсаалт" : "Долоо хоногийн жагсаалт"}
            </h1>
            {!loading && (
              <p style={{ fontSize: 11, color: "#6B7280", margin: "2px 0 0" }}>
                {checkedCount}/{totalCount} орц тэмдэглэгдсэн
              </p>
            )}
          </div>
        </div>

        {/* ── Week tabs — only for ACTIVE users ── */}
        {isActive && (
          <div style={{ display: "flex", gap: 4, marginTop: 10, overflowX: "auto", WebkitOverflowScrolling: "touch" as any, scrollbarWidth: "none" as any }}>
            {[1, 2, 3, 4].map(w => (
              <button
                key={w}
                onClick={() => setSelectedWeek(w)}
                style={{
                  flex: "1 0 auto",
                  padding: "8px 10px",
                  borderRadius: 10,
                  border: "none",
                  background: selectedWeek === w ? "#22C55E" : "#F3F4F6",
                  color: selectedWeek === w ? "white" : "#6B7280",
                  fontSize: 11,
                  fontWeight: 800,
                  cursor: "pointer",
                  transition: "all 180ms ease",
                  minHeight: 36,
                  whiteSpace: "nowrap" as any,
                }}
              >
                {w}-р 7 хоног
              </button>
            ))}
          </div>
        )}

        {/* Progress bar */}
        {!loading && totalCount > 0 && (
          <div style={{
            marginTop: 10,
            background: "#F3F4F6", borderRadius: 999, height: 5, overflow: "hidden",
          }}>
            <div style={{
              height: "100%", borderRadius: 999,
              background: "linear-gradient(90deg, #22C55E, #86EFAC)",
              width: `${(checkedCount / totalCount) * 100}%`,
              transition: "width 300ms",
            }} />
          </div>
        )}
        <div style={{ height: 12 }} />
      </div>

      <div style={{ padding: "12px 16px" }}>
        {loading ? (
          <div style={{ textAlign: "center", padding: "48px 16px" }}>
            <div style={{ fontSize: 40, marginBottom: 12 }}>🛒</div>
            <p style={{ fontWeight: 700, color: "#374151", fontSize: 14 }}>Жагсаалт ачааллаж байна...</p>
            <p style={{ fontSize: 12, color: "#9CA3AF" }}>
              {isActive ? `${weekLabel(selectedWeek)}ийн` : "7 хоногийн"} хоолны орц тоолж байна
            </p>
          </div>
        ) : error ? (
          <div style={{ textAlign: "center", padding: "48px 16px" }}>
            <p style={{ color: "#EF4444", fontWeight: 700, fontSize: 14 }}>{error}</p>
            <button onClick={() => loadShoppingList(selectedWeek)} style={{
              marginTop: 12, padding: "12px 24px", borderRadius: 999,
              border: "none", background: "#22C55E", color: "white", fontWeight: 700, cursor: "pointer", minHeight: 44,
            }}>Дахин ачаалах</button>
          </div>
        ) : ingredients.length === 0 ? (
          <div style={{ textAlign: "center", padding: "48px 16px" }}>
            <div style={{ fontSize: 40, marginBottom: 12 }}>📋</div>
            <p style={{ fontWeight: 700, color: "#374151", fontSize: 14 }}>Жагсаалт хоосон байна</p>
            <p style={{ fontSize: 12, color: "#9CA3AF", marginBottom: 14 }}>
              Эхлээд AI хоолны төлөвлөгөө үүсгэнэ үү
            </p>
            <button onClick={() => router.push("/plan")} style={{
              padding: "12px 24px", borderRadius: 999,
              border: "none", background: "#22C55E", color: "white", fontWeight: 700, cursor: "pointer", minHeight: 44,
            }}>← Хоолны төлөвлөгөө рүү</button>
          </div>
        ) : (
          <>
            {checkedCount === totalCount && totalCount > 0 && (
              <div style={{
                background: "linear-gradient(135deg, #22C55E, #15803D)",
                borderRadius: 14, padding: "14px 16px",
                textAlign: "center", marginBottom: 12,
              }}>
                <div style={{ fontSize: 28 }}>🎉</div>
                <p style={{ color: "white", fontWeight: 800, margin: "4px 0 0", fontSize: 14 }}>
                  Бүх орц авлаа!
                </p>
              </div>
            )}

            {CATEGORY_ORDER.map(cat => {
              const items = grouped[cat]
              if (!items?.length) return null
              const c = CATEGORY_LABELS[cat]
              return (
                <div key={cat} style={{ marginBottom: 16 }}>
                  <div style={{ display: "flex", alignItems: "center", gap: 6, marginBottom: 8, padding: "0 2px" }}>
                    <span style={{ fontSize: 18 }}>{c.emoji}</span>
                    <h2 style={{ fontSize: 13, fontWeight: 800, color: "#111827", margin: 0 }}>{c.label}</h2>
                    <span style={{
                      fontSize: 10, background: "#F3F4F6", color: "#6B7280",
                      padding: "1px 7px", borderRadius: 999, fontWeight: 700,
                    }}>{items.length}</span>
                  </div>

                  <div style={{ display: "flex", flexDirection: "column", gap: 4 }}>
                    {items.map(ing => {
                      const done = checked.has(ing.name)
                      return (
                        <button
                          key={ing.name}
                          onClick={() => toggleItem(ing.name)}
                          style={{
                            display: "flex", alignItems: "center", gap: 10,
                            padding: "12px 14px",
                            background: done ? "#F0FDF4" : "white",
                            borderRadius: 12,
                            border: `1.5px solid ${done ? "#BBF7D0" : "#F3F4F6"}`,
                            cursor: "pointer", textAlign: "left",
                            transition: "all 200ms",
                            boxShadow: done ? "none" : "0 1px 3px rgba(0,0,0,0.03)",
                            minHeight: 48,
                            width: "100%",
                          }}
                        >
                          <div style={{
                            width: 22, height: 22, borderRadius: 7, flexShrink: 0,
                            background: done ? "#22C55E" : "transparent",
                            border: `2px solid ${done ? "#22C55E" : "#D1D5DB"}`,
                            display: "flex", alignItems: "center", justifyContent: "center",
                            transition: "all 200ms",
                          }}>
                            {done && (
                              <svg width="10" height="8" viewBox="0 0 12 10" fill="none">
                                <path d="M1 5L4.5 8.5L11 1.5" stroke="white" strokeWidth="2" strokeLinecap="round" />
                              </svg>
                            )}
                          </div>
                          <span style={{
                            flex: 1, fontSize: 13, fontWeight: 600,
                            color: done ? "#9CA3AF" : "#111827",
                            textDecoration: done ? "line-through" : "none",
                            transition: "all 200ms",
                          }}>
                            {ing.name}
                          </span>
                          <span style={{
                            fontSize: 12, fontWeight: 700,
                            color: done ? "#D1D5DB" : "#22C55E",
                            whiteSpace: "nowrap",
                          }}>
                            {ing.totalAmount} {ing.unit}
                          </span>
                        </button>
                      )
                    })}
                  </div>
                </div>
              )
            })}
          </>
        )}
      </div>

      {/* Sticky bottom bar — positioned above the bottom nav (64px) */}
      {!loading && ingredients.length > 0 && (
        <div style={{
          position: "fixed", bottom: 64, left: 0, right: 0,
          background: "white", borderTop: "1px solid #F3F4F6",
          padding: "10px 16px",
          display: "flex", justifyContent: "center",
          zIndex: 9,
        }}>
          <div style={{ display: "flex", gap: 8, width: "100%", maxWidth: 448 }}>
            <button
              onClick={handleCopy}
              style={{
                flex: 1, padding: "12px", borderRadius: 999,
                border: "1.5px solid #E5E7EB", background: "white",
                fontSize: 13, fontWeight: 700, color: "#374151", cursor: "pointer",
                minHeight: 44,
              }}
            >
              {copied ? "✓ Хуулагдлаа" : "📋 Хуулах"}
            </button>
            <button
              onClick={handleShare}
              style={{
                flex: 1, padding: "12px", borderRadius: 999, border: "none",
                background: "linear-gradient(135deg, #22C55E, #15803D)",
                color: "white", fontSize: 13, fontWeight: 700, cursor: "pointer",
                boxShadow: "0 4px 16px rgba(34,197,94,0.3)",
                minHeight: 44,
              }}
            >
              📤 Хуваалцах
            </button>
          </div>
        </div>
      )}
    </div>
  )
}

// ── Page export — wraps in Suspense so useSearchParams works ─────────────────
export default function ShoppingPage() {
  return (
    <Suspense fallback={
      <div style={{ display: "flex", alignItems: "center", justifyContent: "center", minHeight: "100vh" }}>
        <div style={{ textAlign: "center" }}>
          <div style={{ fontSize: 48, marginBottom: 12 }}>🛒</div>
          <p style={{ color: "#6B7280", fontWeight: 600 }}>Ачааллаж байна...</p>
        </div>
      </div>
    }>
      <ShoppingContent />
    </Suspense>
  )
}
