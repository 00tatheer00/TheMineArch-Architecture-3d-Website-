import { NextResponse } from 'next/server';

// Validates enquiries. Connect an email provider (e.g. Resend, Postmark) here before launch.
export async function POST(req: Request) {
  let body: Record<string, unknown>;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ ok: false }, { status: 400 });
  }
  const name = String(body.name ?? '').trim();
  const email = String(body.email ?? '').trim();
  const message = String(body.message ?? '').trim();
  if (!name || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || message.length < 2 || message.length > 5000) {
    return NextResponse.json({ ok: false }, { status: 422 });
  }
  // TODO: send the enquiry to the studio inbox.
  console.log('New enquiry', { name, email, service: body.service, message });
  return NextResponse.json({ ok: true });
}
