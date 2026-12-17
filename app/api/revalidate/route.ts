import { revalidatePath } from 'next/cache';
import { NextResponse } from 'next/server';
import { serverClient, supabaseConfigured } from '@/lib/supabase';

/** Called by the admin panel after a save: refreshes every page of the public site. Admins only. */
export async function POST(req: Request) {
  if (!supabaseConfigured) return NextResponse.json({ ok: false, error: 'Supabase is not configured' }, { status: 400 });
  const token = req.headers.get('authorization')?.replace(/^Bearer\s+/i, '');
  if (!token) return NextResponse.json({ ok: false }, { status: 401 });
  // is_admin() runs as the caller (their token), so only a signed-in admin gets `true`.
  const { data, error } = await serverClient(token).rpc('is_admin');
  if (error || data !== true) return NextResponse.json({ ok: false }, { status: 403 });
  revalidatePath('/', 'layout');
  return NextResponse.json({ ok: true });
}
