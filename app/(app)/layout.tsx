import { redirect } from "next/navigation"
import { getSession } from "@/lib/auth"
import { AppShell } from "@/components/layout/AppShell"
import { prisma } from "@/lib/prisma"

export default async function AppLayout({ children }: { children: React.ReactNode }) {
  const session = await getSession()
  if (!session) redirect("/login")
  const role = (session.user as { role?: string })?.role
  const isAdmin = role === "ADMIN"

  if (!isAdmin) {
    const user = await prisma.user.findUnique({
      where: { id: session.user.id },
      select: { subscriptionEndsAt: true },
    })
    const now = new Date()
    const hasActiveSubscription = user?.subscriptionEndsAt && new Date(user.subscriptionEndsAt) > now
    if (!hasActiveSubscription) {
      const pendingPayment = await prisma.payment.findFirst({
        where: { userId: session.user.id, status: "PENDING" },
      })
      if (pendingPayment) {
        return (
          <AppShell isAdmin={false}>
            <div className="screen active flex-col" style={{ display: "flex", padding: 32, alignItems: "center", justifyContent: "center", textAlign: "center" }}>
              <div style={{ fontSize: 48, marginBottom: 16 }}>⏳</div>
              <h1 style={{ fontSize: "1.5rem", fontWeight: 800, marginBottom: 8 }}>Төлбөр шалгагдаж байна</h1>
              <p style={{ color: "var(--text-second)", maxWidth: 320 }}>Таны баримт шалгагдаж байна. Admin баталгаажуулсны дараа апп ашиглах боломжтой болно.</p>
            </div>
          </AppShell>
        )
      }
      redirect("/payment")
    }
  }

  return <AppShell isAdmin={isAdmin}>{children}</AppShell>
}