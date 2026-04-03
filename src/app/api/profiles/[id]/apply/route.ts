import { NextRequest, NextResponse } from "next/server"

import { applyProfile } from "@/lib/config/service"

export async function POST(_: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  return NextResponse.json(await applyProfile(id))
}
