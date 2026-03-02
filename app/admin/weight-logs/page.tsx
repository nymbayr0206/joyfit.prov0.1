import { prisma } from "@/lib/prisma"
import { AdminWeightLogsClient } from "./AdminWeightLogsClient"

export default async function AdminWeightLogsPage() {
  const logs = await prisma.weightLog.findMany({
    where: { status: "PENDING" },
    include: { user: { select: { name: true, phone: true } } },
    orderBy: { createdAt: "desc" },
  })
  return (
    <div className="screen active flex-col">
      <div className="screen-header">
        <div>
          <h1 style={{ fontSize: "2rem", fontWeight: "800" }}>Жинлэлтийн хүсэлт</h1>
          <p style={{ color: "var(--text-second)", marginTop: "4px" }}>7 хоногийн жинлэлт · PENDING</p>
        </div>
      </div>
      <div className="screen-body">
        <AdminWeightLogsClient logs={logs} />
      </div>
    </div>
  )
}
