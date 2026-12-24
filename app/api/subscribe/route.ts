import { NextResponse } from 'next/server'

export async function POST() {
  // No mailing-list integration is available; do not log or accept personal email addresses.
  return NextResponse.json({error:'Subscription is not currently available'}, {status:503})
}
