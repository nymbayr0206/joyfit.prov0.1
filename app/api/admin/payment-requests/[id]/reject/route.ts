import { NextRequest, NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"
import { requireAuth } from "@/lib/auth"

export async function POST(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const session = await requireAuth()
    const role = (session.user as { role?: string })?.role
    if (role !== "ADMIN") return NextResponse.json({ error: "Forbidden" }, { status: 403 })

    const { id } = await params
    const pr = await prisma.paymentRequest.findUnique({ where: { id } })
    if (!pr || pr.status !== "PENDING") {
      return NextResponse.json({ error: "Хүсэлт олдсонгүй эсвэл аль хэдийн боловсруулагдсан" }, { status: 400 })
    }

    const now = new Date()

    await prisma.$transaction([
      prisma.paymentRequest.update({
        where: { id },
        data: { status: "REJECTED", reviewedAt: now, reviewedByAdminId: session.user.id },
      }),
      prisma.user.update({
        where: { id: pr.userId },
        data: { subscriptionStatus: "REJECTED" },
      }),
    ])

    return NextResponse.json({ success: true })
  } catch (err) {
    console.error(err)
    return NextResponse.json({ error: "Серверийн алдаа" }, { status: 500 })
  }
}
