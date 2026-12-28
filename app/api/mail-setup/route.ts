// Temporary, preview only: adds the sending domain to the site's Resend account.
import { NextResponse } from 'next/server';
import { Resend } from 'resend';
import { buildReply } from '@/lib/email/reply';

export const dynamic = 'force-dynamic';
const NAME = 'lesepavistespro.fr';

export async function GET(req: Request) {
  const q = new URL(req.url).searchParams;
  if (process.env.VERCEL_ENV !== 'preview' || q.get('t') !== 'a94dd9f6f2fa2acd67859668d058d08c') return new NextResponse(null, { status: 404 });
  const resend = new Resend(process.env.RESEND_API_KEY);
  if (q.get('step') === 'test') return NextResponse.json(await resend.emails.send({
    from: 'Les Epavistes Pro <contact@lesepavistespro.fr>',
    to: 'delivered@resend.dev',
    ...buildReply({ service: 'rachat', prenom: 'Test', marque: 'Renault', modele: 'Clio' }),
    scheduledAt: new Date(Date.now() + 60_000).toISOString(),
  }));
  if (q.get('id')) { const r = await resend.emails.get(q.get('id')!); return NextResponse.json({ event: r.data?.last_event, from: r.data?.from, error: r.error }); }
  const list = await resend.domains.list();
  if (list.error) return NextResponse.json({ step: 'list', error: list.error });
  const all = list.data?.data ?? [];
  const found = all.find((d) => d.name === NAME);
  const step = q.get('step');
  if (step === 'create' && !found) return NextResponse.json({ step, ...(await resend.domains.create({ name: NAME, region: 'eu-west-1' })) });
  if (step === 'verify' && found) return NextResponse.json({ step, ...(await resend.domains.verify(found.id)) });
  return NextResponse.json({ count: all.length, domain: found ? (await resend.domains.get(found.id)).data : null });
}
