import { prisma } from "@/lib/prisma"
import { AdminSubscriptionsClient } from "./AdminSubscriptionsClient"

export default async function AdminSubscriptionsPage() {
  const users = await prisma.user.findMany({
    where: { role: "USER" },
    select: { id: true, name: true, phone: true, subscriptionEndsAt: true },
    orderBy: { subscriptionEndsAt: "desc" },
  })
  return (
    <div className="screen active flex-col">
      <div className="screen-header">
        <div>
          <h1 style={{ fontSize: "2rem", fontWeight: "800" }}>Хэрэглэгчийн хугацаа</h1>
          <p style={{ color: "var(--text-second)", marginTop: "4px" }}>Subscription дуусах огноо</p>
        </div>
      </div>
      <div className="screen-body">
        <AdminSubscriptionsClient users={users} />
      </div>
    </div>
  )
}
