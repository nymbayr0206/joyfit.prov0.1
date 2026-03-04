"use client"

export function AdminLeaderboardClient({ ranked }: { ranked: any[] }) {
  const getRankClass = (i: number) => {
    if (i === 0) return "lb-rank gold"
    if (i === 1) return "lb-rank silver"
    if (i === 2) return "lb-rank bronze"
    return "lb-rank"
  }

  return (
    <div className="flex-col gap-3">
      {ranked.map((u, i) => (
        <div key={u.id} className="lb-row">
          <div className={getRankClass(i)}>{i + 1}</div>
          <div className="lb-info">
            <div className="lb-name">{u.name || "—"}</div>
            <div className="lb-stat">{u.phone} · {u.badgeCount} badge</div>
          </div>
          <div className="lb-amount" style={{ color: u.weightLost > 0 ? "#22C55E" : u.weightLost < 0 ? "#EF4444" : "#6B7280" }}>
            {u.weightLost > 0 ? `-${u.weightLost.toFixed(1)}` : u.weightLost < 0 ? `+${Math.abs(u.weightLost).toFixed(1)}` : "0.0"} кг
          </div>
        </div>
      ))}
    </div>
  )
}
