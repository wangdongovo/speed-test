import { NextRequest, NextResponse } from 'next/server'

export async function POST(req: NextRequest) {
  // Consume the body to measure upload speed
  const reader = req.body?.getReader()
  if (reader) {
    while (true) {
      const { done } = await reader.read()
      if (done) break
    }
  }
  return NextResponse.json({ success: true })
}
