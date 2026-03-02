import { prisma } from "@/lib/prisma"
import { AdminPaymentsClient } from "./AdminPaymentsClient"

export default async function AdminPaymentsPage() {
  const payments = await prisma.payment.findMany({
    where: { status: "PENDING" },
    include: { user: { select: { name: true, phone: true } } },
    orderBy: { createdAt: "desc" },
  })
  return (
    <div className="screen active flex-col">
      <div className="screen-header">
        <div>
          <h1 style={{ fontSize: "2rem", fontWeight: "800" }}>Төлбөрийн хүсэлт</h1>
          <p style={{ color: "var(--text-second)", marginTop: "4px" }}>PENDING төлбөрүүд</p>
        </div>
      </div>
      <div className="screen-body">
        <AdminPaymentsClient payments={payments} />
      </div>
    </div>
  )
}
