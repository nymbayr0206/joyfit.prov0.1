import { redirect } from "next/navigation"
import { getSession } from "@/lib/auth"
import { AppShell } from "@/components/layout/AppShell"
import { prisma } from "@/lib/prisma"

export default async function AppLayout({ children }: { children: React.ReactNode }) {
  const session = await getSession()
  if (!session) redirect("/login")
  const role = (session.user as { role?: string })?.role
  const isAdmin = role === "ADMIN"

  // Check if user has an organization (for B2B nav item)
  const orgCheck = await prisma.user.findUnique({
    where: { id: session.user.id },
    select: { orgId: true },
  })
  const hasOrg = !!orgCheck?.orgId

  if (!isAdmin) {
    const user = await prisma.user.findUnique({
      where: { id: session.user.id },
      select: {
        subscriptionStatus: true,
        subscriptionEndsAt: true,
        trialEndsAt: true,
        trialStartedAt: true,
      },
    })

    const now = new Date()

    // Check active paid subscription
    const hasActiveSub =
      user?.subscriptionStatus === "ACTIVE" &&
      user?.subscriptionEndsAt != null &&
      new Date(user.subscriptionEndsAt) > now

    // Check active trial
    const hasActiveTrial =
      user?.subscriptionStatus === "TRIAL" &&
      user?.trialEndsAt != null &&
      new Date(user.trialEndsAt) > now

    // TRIAL_PENDING: bank transfer screenshot submitted, awaiting admin approval — allow access, show pending banner
    const hasTrialPending = user?.subscriptionStatus === "TRIAL_PENDING"

    // Legacy: old users with subscriptionEndsAt but no subscriptionStatus
    const hasLegacySub =
      !user?.subscriptionStatus &&
      user?.subscriptionEndsAt != null &&
      new Date(user.subscriptionEndsAt) > now

    if (!hasActiveSub && !hasActiveTrial && !hasLegacySub && !hasTrialPending) {
      // Check if they have a pending payment (legacy Payment model)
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
      redirect("/paywall")
    }
  }

  return <AppShell isAdmin={isAdmin} hasOrg={hasOrg}>{children}</AppShell>
}
