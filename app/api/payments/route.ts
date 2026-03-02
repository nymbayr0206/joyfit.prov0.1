import { NextRequest, NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"
import { requireAuth } from "@/lib/auth"
import { writeFile, mkdir } from "fs/promises"
import path from "path"

export async function POST(req: NextRequest) {
  try {
    const session = await requireAuth()
    const formData = await req.formData()
    const proof = formData.get("proof") as File | null

    let proofUrl: string | undefined
    if (proof && proof.size > 0) {
      const uploadDir = path.join(process.cwd(), "public", "uploads", "payments")
      await mkdir(uploadDir, { recursive: true })
      const bytes = await proof.arrayBuffer()
      const buffer = Buffer.from(bytes)
      const filename = `${session.user.id}-${Date.now()}${path.extname(proof.name) || ".jpg"}`
      await writeFile(path.join(uploadDir, filename), buffer)
      proofUrl = `/uploads/payments/${filename}`
    }

    const payment = await prisma.payment.create({
      data: {
        userId: session.user.id,
        amount: 89000,
        type: "SUBSCRIPTION",
        status: "PENDING",
        proofUrl,
      },
    })

    return NextResponse.json(payment, { status: 201 })
  } catch (err) {
    console.error(err)
    return NextResponse.json({ error: "Server error" }, { status: 500 })
  }
}
