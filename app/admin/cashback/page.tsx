import { prisma } from "@/lib/prisma"
import { AdminCashbackClient } from "./AdminCashbackClient"

export default async function AdminCashbackPage() {
  const txs = await prisma.walletTransaction.findMany({
    where: { type: "WITHDRAWAL", status: "PENDING" },
    include: { user: { select: { name: true, phone: true } } },
    orderBy: { createdAt: "desc" },
  })
  return (
    <div className="screen active flex-col">
      <div className="screen-header">
        <div>
          <h1 style={{ fontSize: "2rem", fontWeight: "800" }}>Cashback хүсэлт</h1>
          <p style={{ color: "var(--text-second)", marginTop: "4px" }}>PENDING мөнгө татах хүсэлт</p>
        </div>
      </div>
      <div className="screen-body">
        <AdminCashbackClient transactions={txs} />
      </div>
    </div>
  )
}
