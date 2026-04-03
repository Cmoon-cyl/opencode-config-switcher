import { NextResponse } from "next/server"

import { getAppState } from "@/lib/config/service"

export async function GET() {
  return NextResponse.json(await getAppState())
}
