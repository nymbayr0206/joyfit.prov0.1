import { NextRequest, NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"
import { requireAuth } from "@/lib/auth"

export async function GET() {
  try {
    const session = await requireAuth()
    const wallet = await prisma.wallet.findUnique({
      where: { userId: session.user.id },
    })
    const transactions = await prisma.walletTransaction.findMany({
      where: { userId: session.user.id },
      orderBy: { createdAt: "desc" },
      take: 20,
    })
    const badges = await prisma.userBadge.findMany({
      where: { userId: session.user.id },
      include: { badge: true },
      orderBy: { awardedAt: "desc" },
    })
    return NextResponse.json({ wallet, transactions, badges })
  } catch {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  }
}

export async function POST(req: NextRequest) {
  try {
    const session = await requireAuth()
    const { amount, bankAccount, bankName } = await req.json()
    if (!amount || amount <= 0) return NextResponse.json({ error: "Invalid amount" }, { status: 400 })

    const wallet = await prisma.wallet.findUnique({ where: { userId: session.user.id } })
    if (!wallet || wallet.balance < amount) {
      return NextResponse.json({ error: "Insufficient balance" }, { status: 400 })
    }

    const [tx] = await prisma.$transaction([
      prisma.walletTransaction.create({
        data: {
          userId: session.user.id,
          type: "WITHDRAWAL",
          amount: -amount,
          description: "Мөнгө татах хүсэлт",
          bankAccount,
          bankName,
          status: "PENDING",
        },
      }),
      prisma.wallet.update({
        where: { userId: session.user.id },
        data: { balance: { decrement: amount } },
      }),
    ])

    return NextResponse.json(tx, { status: 201 })
  } catch (err) {
    console.error(err)
    return NextResponse.json({ error: "Server error" }, { status: 500 })
  }
}