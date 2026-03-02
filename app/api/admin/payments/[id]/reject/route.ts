import { NextRequest, NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"
import { requireAuth } from "@/lib/auth"

export async function POST(req: NextRequest, { params }: { params: { id: string } }) {
  try {
    const session = await requireAuth()
    const role = (session.user as { role?: string })?.role
    if (role !== "ADMIN") return NextResponse.json({ error: "Forbidden" }, { status: 403 })

    const id = params.id
    const payment = await prisma.payment.findUnique({ where: { id } })
    if (!payment || payment.status !== "PENDING") {
      return NextResponse.json({ error: "Payment not found or already processed" }, { status: 400 })
    }

    await prisma.payment.update({
      where: { id },
      data: { status: "REJECTED", approvedBy: session.user.id, approvedAt: new Date() },
    })

    return NextResponse.json({ success: true })
  } catch (err) {
    console.error(err)
    return NextResponse.json({ error: "Server error" }, { status: 500 })
  }
}
