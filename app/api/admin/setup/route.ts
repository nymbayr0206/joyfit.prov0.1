/**
 * One-time migration route: adds the dayNumber column to the meals table.
 * Call POST /api/admin/setup once from the running app (Windows machine where
 * the Prisma engine runs). After that, run `npx prisma generate` to regenerate
 * the Prisma client types.
 *
 * This route is safe to call multiple times — it uses IF NOT EXISTS.
 */
import { NextResponse } from "next/server"
import { requireAuth } from "@/lib/auth"
import { prisma } from "@/lib/prisma"

export async function POST() {
  try {
    await requireAuth()

    // Add dayNumber column if it doesn't exist yet
    await prisma.$executeRaw`
      ALTER TABLE meals
      ADD COLUMN IF NOT EXISTS "dayNumber" INTEGER NOT NULL DEFAULT 1
    `

    // Back-fill dayNumber for existing meals using their date offset from the
    // earliest meal per user.
    await prisma.$executeRaw`
      WITH ranked AS (
        SELECT
          id,
          "userId",
          date,
          ROW_NUMBER() OVER (PARTITION BY "userId" ORDER BY date) AS rn,
          MIN(DATE_TRUNC('day', date)) OVER (PARTITION BY "userId") AS plan_start
        FROM meals
      )
      UPDATE meals
      SET    "dayNumber" = GREATEST(1,
               EXTRACT(DAY FROM DATE_TRUNC('day', ranked.date) - ranked.plan_start)::INT + 1)
      FROM   ranked
      WHERE  meals.id = ranked.id
        AND  meals."dayNumber" = 1
    `

    return NextResponse.json({
      success: true,
      message: "dayNumber column added and back-filled successfully.",
    })
  } catch (err: any) {
    console.error("[setup] migration error:", err?.message)
    return NextResponse.json({ error: String(err?.message) }, { status: 500 })
  }
}
