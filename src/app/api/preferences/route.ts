import { NextRequest, NextResponse } from "next/server"

import { updateAppPreferences } from "@/lib/config/service"

export async function POST(request: NextRequest) {
  const text = await request.text()
  if (!text.trim()) {
    return new NextResponse("Missing preferences payload", { status: 400 })
  }

  const body = JSON.parse(text)
  return NextResponse.json(await updateAppPreferences(body))
}
