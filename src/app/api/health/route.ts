import { NextResponse } from 'next/server';
import { getDbDiagnostics, getHomeStats } from '@/lib/db';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

export function GET() {
  return NextResponse.json({
    ok: true,
    database: getDbDiagnostics(),
    stats: getHomeStats(),
  });
}
