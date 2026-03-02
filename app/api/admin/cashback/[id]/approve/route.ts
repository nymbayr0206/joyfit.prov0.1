import { NextRequest, NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"
import { requireAuth } from "@/lib/auth"

export async function POST(req: NextRequest, { params }: { params: { id: string } }) {
  try {
    const session = await requireAuth()
    const role = (session.user as { role?: string })?.role
    if (role !== "ADMIN") return NextResponse.json({ error: "Forbidden" }, { status: 403 })

    const tx = await prisma.walletTransaction.findUnique({ where: { id: params.id } })
    if (!tx || tx.status !== "PENDING" || tx.type !== "WITHDRAWAL") {
      return NextResponse.json({ error: "Transaction not found or already processed" }, { status: 400 })
    }

    await prisma.walletTransaction.update({
      where: { id: params.id },
      data: { status: "COMPLETED" },
    })

    return NextResponse.json({ success: true })
  } catch (err) {
    console.error(err)
    return NextResponse.json({ error: "Server error" }, { status: 500 })
  }
}
