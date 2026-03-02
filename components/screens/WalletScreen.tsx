"use client"
import { useState } from "react"

export function WalletScreen({ wallet, transactions, userBadges, allBadges }: any) {
  const [tab, setTab] = useState<"badges" | "transactions">("badges")
  const [showWithdraw, setShowWithdraw] = useState(false)
  const [amount, setAmount] = useState("")
  const [bankAccount, setBankAccount] = useState("")
  const [bankName, setBankName] = useState("Хаан банк")
  const [submitting, setSubmitting] = useState(false)
  const [success, setSuccess] = useState(false)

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
          <h1 style={{ fontSize: "2rem", fontWeight: "800" }}>Wallet & Badge</h1>
          <p style={{ color: "var(--text-second)", marginTop: "4px" }}>Cashback шагнал</p>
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
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "12px" }}>
            {allBadges.map((badge: any) => {
              const earned = earnedBadgeIds.has(badge.id)
              return (
                <div key={badge.id} style={{ background: earned ? "#f0fdf4" : "var(--bg-surface)", borderRadius: "20px", padding: "20px", textAlign: "center", border: `1.5px solid ${earned ? "#86efac" : "var(--border)"}`, opacity: earned ? 1 : 0.5, boxShadow: "0 2px 8px rgba(0,0,0,.06)" }}>
                  <div style={{ fontSize: "36px", marginBottom: "8px" }}>{badge.emoji}</div>
                  <div style={{ fontSize: "14px", fontWeight: "700" }}>{badge.name}</div>
                  <div style={{ fontSize: "12px", color: "var(--text-second)", marginTop: "4px" }}>{badge.description}</div>
                  {badge.reward > 0 && (
                    <div style={{ fontSize: "13px", fontWeight: "700", color: "var(--brand)", marginTop: "8px" }}>+{badge.reward.toLocaleString()} ₮</div>
                  )}
                  {earned && (
                    <div style={{ marginTop: "8px", fontSize: "11px", fontWeight: "700", color: "var(--brand)", background: "#dcfce7", padding: "3px 10px", borderRadius: "9999px", display: "inline-block" }}>✓ Олдсон</div>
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
                  <div style={{ fontSize: "12px", color: "var(--text-second)", marginTop: "2px" }}>{new Date(tx.createdAt).toLocaleDateString("mn-MN")}</div>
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