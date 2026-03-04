"use client"
import { useState, useEffect } from "react"
import { formatDate } from "@/lib/format"

interface ReferralItem {
  name: string
  status: string
  createdAt: string
  paidAt: string | null
}

interface WeeklyRewardItem {
  id: string
  weekStart: string
  weekEnd: string
  weightLoss: number
  rewardType: string
  cashback: number
}

const REWARD_EMOJI: Record<string, string> = { GOLD: "🥇", SILVER: "🥈", BRONZE: "🥉", NONE: "❌" }
const MONTH_NAMES = ["Янв", "Фев", "Мар", "Апр", "Май", "Июн", "Июл", "Авг", "Сен", "Окт", "Ноя", "Дек"]

function fmtWeek(start: string, end: string) {
  const s = new Date(start)
  const e = new Date(end)
  return `${MONTH_NAMES[s.getMonth()]} ${s.getDate()}-${e.getDate()}`
}

export function WalletScreen({ wallet, transactions, userBadges, allBadges, referralCode, referrals, pendingCount, completedCount, totalEarned }: any) {
  const [tab, setTab] = useState<"badges" | "transactions">("badges")
  const [copiedCode, setCopiedCode] = useState(false)
  const [showWithdraw, setShowWithdraw] = useState(false)
  const [amount, setAmount] = useState("")
  const [bankAccount, setBankAccount] = useState("")
  const [bankName, setBankName] = useState("Хаан банк")
  const [submitting, setSubmitting] = useState(false)
  const [success, setSuccess] = useState(false)
  const [weeklyRewards, setWeeklyRewards] = useState<WeeklyRewardItem[]>([])

  useEffect(() => {
    fetch("/api/weekly-rewards")
      .then(r => r.json())
      .then(data => { if (Array.isArray(data)) setWeeklyRewards(data) })
      .catch(() => {})
  }, [])

  const earnedBadgeIds = new Set(userBadges.map((ub: any) => ub.badgeId))

  const submitWithdraw = async () => {
    if (!amount || !bankAccount) return
    setSubmitting(true)
    await fetch("/api/wallet", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ amount: parseInt(amount), bankAccount, bankName }),
    })
    setSubmitting(false)
    setSuccess(true)
    setShowWithdraw(false)
    setAmount("")
    setBankAccount("")
  }

  return (
    <div className="screen active animate-fade-in flex-col">
      <div className="screen-header">
        <div>
          <h1 style={{ fontSize: "1.5rem", fontWeight: "800" }}>Wallet & Badge</h1>
          <p style={{ color: "var(--text-second)", marginTop: "4px", fontSize: 13 }}>Cashback шагнал</p>
        </div>
      </div>

      <div className="screen-body flex-col gap-6">

        {/* Balance card */}
        <div className="wallet-card">
          <div className="wallet-label">Нийт баланс</div>
          <div className="wallet-amount">{(wallet?.balance || 0).toLocaleString()} ₮</div>
          <div style={{ fontSize: "14px", opacity: .6, marginTop: "4px" }}>Хуримтлагдсан cashback</div>
          <div className="wallet-actions">
            <button onClick={() => setShowWithdraw(true)} className="wallet-btn primary">💸 Мөнгө татах</button>
          </div>
          {success && <div style={{ marginTop: "12px", fontSize: "13px", color: "#86efac" }}>✓ Хүсэлт илгээгдлээ!</div>}
        </div>

        {/* Referral Section */}
        {referralCode && (
          <div style={{ background: "var(--bg-surface)", borderRadius: 20, padding: "20px", border: "1.5px solid var(--border)", boxShadow: "0 2px 8px rgba(0,0,0,.06)" }}>
            <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 14 }}>
              <span style={{ fontSize: 22 }}>🎁</span>
              <span style={{ fontSize: 16, fontWeight: 800 }}>Найзаа урь</span>
            </div>

            {/* Code display + copy */}
            <div style={{ display: "flex", alignItems: "center", gap: 8, background: "#F0FDF4", borderRadius: 14, padding: "10px 12px", border: "1.5px solid #BBF7D0", marginBottom: 12 }}>
              <div style={{ flex: 1, minWidth: 0 }}>
                <p style={{ fontSize: 10, color: "#15803D", fontWeight: 600, margin: "0 0 2px" }}>Таны код</p>
                <p style={{ fontSize: 18, fontWeight: 900, color: "#166534", margin: 0, letterSpacing: "0.1em" }}>{referralCode}</p>
              </div>
              <button
                onClick={() => {
                  navigator.clipboard.writeText(referralCode)
                  setCopiedCode(true)
                  setTimeout(() => setCopiedCode(false), 2000)
                }}
                style={{ background: copiedCode ? "#DCFCE7" : "#22C55E", color: copiedCode ? "#15803D" : "white", border: "none", borderRadius: 10, padding: "8px 12px", fontSize: 11, fontWeight: 700, cursor: "pointer", whiteSpace: "nowrap", minHeight: 44, flexShrink: 0 }}
              >
                {copiedCode ? "✓ Хуулсан" : "📋 Хуулах"}
              </button>
            </div>

            {/* Share buttons */}
            <div style={{ display: "flex", gap: 8, marginBottom: 14, flexWrap: "wrap" }}>
              <a
                href={`https://wa.me/?text=${encodeURIComponent(`JOYFIT апп-д нэгдээрэй! Миний урилгын код: ${referralCode} 🎁 Хоёулаа bonus авна! https://joyfit.mn`)}`}
                target="_blank"
                rel="noreferrer"
                style={{ flex: "1 1 130px", display: "flex", alignItems: "center", justifyContent: "center", gap: 6, padding: "10px 0", borderRadius: 12, background: "#25D366", color: "white", fontWeight: 700, fontSize: 12, textDecoration: "none", minHeight: 44 }}
              >
                📤 WhatsApp
              </a>
              <a
                href={`https://www.facebook.com/sharer/sharer.php?quote=${encodeURIComponent(`JOYFIT апп-д нэгдээрэй! Миний урилгын код: ${referralCode} 🎁`)}`}
                target="_blank"
                rel="noreferrer"
                style={{ flex: "1 1 130px", display: "flex", alignItems: "center", justifyContent: "center", gap: 6, padding: "10px 0", borderRadius: 12, background: "#1877F2", color: "white", fontWeight: 700, fontSize: 12, textDecoration: "none", minHeight: 44 }}
              >
                📤 Facebook
              </a>
            </div>

            {/* Bonus info */}
            <div style={{ display: "flex", flexDirection: "column", gap: 4, marginBottom: 14, fontSize: 13, color: "#374151" }}>
              <p style={{ margin: 0 }}>Найз төлбөр төлөхөд <strong style={{ color: "#22C55E" }}>+10,000₮</strong> таньд</p>
              <p style={{ margin: 0 }}>Найз тань <strong style={{ color: "#22C55E" }}>+5,000₮</strong> авна</p>
            </div>

            {/* Stats */}
            {(referrals as ReferralItem[])?.length > 0 && (
              <div style={{ borderTop: "1px solid var(--border)", paddingTop: 12 }}>
                <p style={{ fontSize: 13, fontWeight: 800, color: "#111827", margin: "0 0 8px" }}>Урьсан найзууд</p>
                <div style={{ display: "flex", gap: 12, marginBottom: 8 }}>
                  <div style={{ flex: 1, background: "#FFF7ED", borderRadius: 12, padding: "10px 14px", textAlign: "center" }}>
                    <p style={{ fontSize: 20, fontWeight: 900, color: "#F59E0B", margin: 0 }}>{pendingCount || 0}</p>
                    <p style={{ fontSize: 11, color: "#92400E", fontWeight: 600, margin: "2px 0 0" }}>⏳ Бүртгүүлсэн</p>
                  </div>
                  <div style={{ flex: 1, background: "#F0FDF4", borderRadius: 12, padding: "10px 14px", textAlign: "center" }}>
                    <p style={{ fontSize: 20, fontWeight: 900, color: "#22C55E", margin: 0 }}>{completedCount || 0}</p>
                    <p style={{ fontSize: 11, color: "#166534", fontWeight: 600, margin: "2px 0 0" }}>✅ Төлсөн</p>
                  </div>
                </div>
                {(totalEarned || 0) > 0 && (
                  <p style={{ margin: 0, fontSize: 13, fontWeight: 700, color: "#22C55E", textAlign: "center" }}>
                    Нийт: +{(totalEarned || 0).toLocaleString()}₮ олсон
                  </p>
                )}
              </div>
            )}
          </div>
        )}

        {/* Weekly reward history */}
        {weeklyRewards.length > 0 && (
          <div style={{ background: "var(--bg-surface)", borderRadius: 20, padding: 20, border: "1.5px solid var(--border)", boxShadow: "0 2px 8px rgba(0,0,0,.06)" }}>
            <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 14 }}>
              <span style={{ fontSize: 22 }}>🏆</span>
              <span style={{ fontSize: 16, fontWeight: 800 }}>Долоо хоногийн шагналын түүх</span>
            </div>
            <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
              {weeklyRewards.slice(0, 4).map(r => (
                <div key={r.id} style={{
                  display: "flex", alignItems: "center", justifyContent: "space-between",
                  background: r.rewardType === "GOLD" ? "#FEF3C7" : r.rewardType === "SILVER" ? "#F3F4F6" : r.rewardType === "BRONZE" ? "#FFF7ED" : "#F9FAFB",
                  borderRadius: 14, padding: "10px 14px",
                }}>
                  <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                    <span style={{ fontSize: 20 }}>{REWARD_EMOJI[r.rewardType] || "❌"}</span>
                    <div>
                      <p style={{ margin: 0, fontSize: 13, fontWeight: 700 }}>{fmtWeek(r.weekStart, r.weekEnd)}</p>
                      <p style={{ margin: 0, fontSize: 11, color: "#6B7280" }}>
                        {r.rewardType === "NONE"
                          ? "Зураг илгээгээгүй"
                          : `${r.weightLoss > 0 ? "-" : "+"}${Math.abs(r.weightLoss).toFixed(1)}кг`}
                      </p>
                    </div>
                  </div>
                  <span style={{
                    fontSize: 13, fontWeight: 800,
                    color: r.cashback > 0 ? "#22C55E" : r.rewardType === "BRONZE" ? "#F59E0B" : "#9CA3AF",
                  }}>
                    {r.cashback > 0 ? `+${r.cashback.toLocaleString()}₮` : r.rewardType === "BRONZE" ? "Badge авсан" : "—"}
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Tabs */}
        <div className="tabs">
          {(["badges", "transactions"] as const).map(t => (
            <button key={t} onClick={() => setTab(t)} className={`tab ${tab === t ? "active" : ""}`}>
              {t === "badges" ? "Badges" : "Гүйлгээ"}
            </button>
          ))}
        </div>

        {/* Badges */}
        {tab === "badges" && (
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "10px" }}>
            {allBadges.map((badge: any) => {
              const earned = earnedBadgeIds.has(badge.id)
              return (
                <div key={badge.id} style={{ background: earned ? "#f0fdf4" : "var(--bg-surface)", borderRadius: "16px", padding: "14px 10px", textAlign: "center", border: `1.5px solid ${earned ? "#86efac" : "var(--border)"}`, opacity: earned ? 1 : 0.5, boxShadow: "0 2px 8px rgba(0,0,0,.06)" }}>
                  <div style={{ fontSize: "28px", marginBottom: "6px" }}>{badge.emoji}</div>
                  <div style={{ fontSize: "12px", fontWeight: "700" }}>{badge.name}</div>
                  <div style={{ fontSize: "10px", color: "var(--text-second)", marginTop: "2px", lineHeight: 1.3 }}>{badge.description}</div>
                  {badge.reward > 0 && (
                    <div style={{ fontSize: "12px", fontWeight: "700", color: "var(--brand)", marginTop: "6px" }}>+{badge.reward.toLocaleString()} ₮</div>
                  )}
                  {earned && (
                    <div style={{ marginTop: "6px", fontSize: "10px", fontWeight: "700", color: "var(--brand)", background: "#dcfce7", padding: "2px 8px", borderRadius: "9999px", display: "inline-block" }}>✓ Олдсон</div>
                  )}
                </div>
              )
            })}
          </div>
        )}

        {/* Transactions */}
        {tab === "transactions" && (
          <div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
            {transactions.length === 0 ? (
              <div style={{ textAlign: "center", padding: "32px", color: "var(--text-hint)" }}>Гүйлгээ байхгүй</div>
            ) : transactions.map((tx: any) => (
              <div key={tx.id} style={{ background: "var(--bg-surface)", borderRadius: "16px", padding: "14px 20px", display: "flex", alignItems: "center", justifyContent: "space-between", boxShadow: "0 1px 3px rgba(0,0,0,.05)" }}>
                <div>
                  <div style={{ fontSize: "14px", fontWeight: "600" }}>{tx.description}</div>
                  <div style={{ fontSize: "12px", color: "var(--text-second)", marginTop: "2px" }}>{formatDate(tx.createdAt)}</div>
                </div>
                <div style={{ fontSize: "16px", fontWeight: "800", color: tx.amount > 0 ? "var(--brand)" : "#ef4444" }}>
                  {tx.amount > 0 ? "+" : ""}{tx.amount.toLocaleString()} ₮
                </div>
              </div>
            ))}
          </div>
        )}

      </div>

      {/* Withdrawal modal */}
      {showWithdraw && (
        <div onClick={e => { if (e.target === e.currentTarget) setShowWithdraw(false) }} style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,.4)", display: "flex", alignItems: "flex-end", justifyContent: "center", zIndex: 1000, padding: "0" }}>
          <div className="animate-slide-up" style={{ background: "var(--bg-surface)", borderRadius: "24px 24px 0 0", padding: "28px", width: "100%", maxWidth: "480px" }}>
            <div style={{ fontSize: "20px", fontWeight: "800", marginBottom: "20px" }}>💸 Мөнгө татах</div>
            <div style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
              <input type="number" placeholder="Дүн (₮)" value={amount} onChange={e => setAmount(e.target.value)}
                style={{ padding: "12px 16px", background: "var(--neutral-100,#f1f5f9)", border: "1.5px solid transparent", borderRadius: "16px", fontSize: "15px", outline: "none", fontFamily: "inherit" }} />
              <input type="text" placeholder="Дансны дугаар" value={bankAccount} onChange={e => setBankAccount(e.target.value)}
                style={{ padding: "12px 16px", background: "var(--neutral-100,#f1f5f9)", border: "1.5px solid transparent", borderRadius: "16px", fontSize: "15px", outline: "none", fontFamily: "inherit" }} />
              <select value={bankName} onChange={e => setBankName(e.target.value)}
                style={{ padding: "12px 16px", background: "var(--neutral-100,#f1f5f9)", border: "1.5px solid transparent", borderRadius: "16px", fontSize: "15px", outline: "none", fontFamily: "inherit" }}>
                <option>Хаан банк</option>
                <option>Голомт банк</option>
                <option>Монголбанк</option>
                <option>Хас банк</option>
                <option>ТДБ банк</option>
              </select>
              <div style={{ display: "flex", gap: "12px" }}>
                <button onClick={() => setShowWithdraw(false)} style={{ flex: 1, padding: "14px", borderRadius: "9999px", background: "var(--neutral-100,#f1f5f9)", border: "none", fontWeight: "700", cursor: "pointer", fontSize: "14px" }}>Болих</button>
                <button onClick={submitWithdraw} disabled={submitting || !amount || !bankAccount} style={{ flex: 1, padding: "14px", borderRadius: "9999px", background: "var(--brand)", color: "white", border: "none", fontWeight: "700", cursor: "pointer", fontSize: "14px" }}>Хүсэлт илгээх</button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}