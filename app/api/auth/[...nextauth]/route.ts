import { NextResponse } from 'next/server'
export const dynamic = 'force-dynamic'
export async function GET() { return NextResponse.json({ error: '功能暂未开放' }, { status: 503, headers: { 'Cache-Control': 'no-store' } }) }
export async function POST() { return NextResponse.json({ error: '功能暂未开放' }, { status: 503, headers: { 'Cache-Control': 'no-store' } }) }
