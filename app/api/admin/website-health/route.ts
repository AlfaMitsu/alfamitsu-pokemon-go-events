import {NextRequest,NextResponse} from 'next/server';
import {ADMIN_COOKIE,verifyAdminSession} from '@/lib/admin-auth';
import {checkWebsite} from '@/lib/website-health.mjs';
export const dynamic='force-dynamic';export const runtime='nodejs';
export async function GET(req:NextRequest){const headers={'Cache-Control':'private, no-store'};if(!verifyAdminSession(req.cookies.get(ADMIN_COOKIE)?.value))return NextResponse.json({error:'Unauthorized'},{status:401,headers});return NextResponse.json({checkedAt:new Date().toISOString(),checks:await checkWebsite()},{headers})}
