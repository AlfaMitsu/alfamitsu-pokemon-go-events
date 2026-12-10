import {NextResponse} from 'next/server';
import updates from '@/lib/public-updates.json';
export function GET(){return NextResponse.json({entries:updates.slice(0,10),source:'published-content',note:'Player-facing updates bundled with this website release.'})}
