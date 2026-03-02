import { NextRequest, NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"
import { requireAuth } from "@/lib/auth"
import { addDays } from "date-fns"

export async function POST(req: NextRequest, { params }: { params: { id: string } }) {
  try {
    const session = await requireAuth()
    const role = (session.user as { role?: string })?.role
    if (role !== "ADMIN") return NextResponse.json({ error: "Forbidden" }, { status: 403 })

    const id = params.id
    const payment = await prisma.payment.findUnique({ where: { id }, include: { user: true } })
    if (!payment || payment.status !== "PENDING") {
      return NextResponse.json({ error: "Payment not found or already processed" }, { status: 400 })
    }

    const now = new Date()
    const newEndsAt = payment.user.subscriptionEndsAt && payment.user.subscriptionEndsAt > now
      ? addDays(payment.user.subscriptionEndsAt, 30)
      : addDays(now, 30)

    await prisma.$transaction([
      prisma.payment.update({
        where: { id },
        data: { status: "APPROVED", approvedBy: session.user.id, approvedAt: now },
      }),
      prisma.user.update({
        where: { id: payment.userId },
        data: { subscriptionEndsAt: newEndsAt },
      }),
    ])

    return NextResponse.json({ success: true })
  } catch (err) {
    console.error(err)
    return NextResponse.json({ error: "Server error" }, { status: 500 })
  }
}
