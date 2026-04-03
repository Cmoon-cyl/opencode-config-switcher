import { NextRequest, NextResponse } from "next/server"

import { createProfile } from "@/lib/config/service"

export async function POST(request: NextRequest) {
  const body = await request.json()
  return NextResponse.json(await createProfile(body))
}
