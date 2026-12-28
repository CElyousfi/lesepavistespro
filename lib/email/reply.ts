/**
 * The reply a customer receives after sending the form.
 *
 * A plain message from the company's own domain (verified in Resend). Customers
 * answer it normally: their answer goes to the Gmail mailbox, which also gets a
 * copy of every reply sent. Production only, so tests never write to anyone.
 */
import { createHash } from 'node:crypto';
import type { Resend } from 'resend';
import { esc, firstName, mileage, vehicleName, type LeadFormData } from './lead';

const MAILBOX = 'lesepavistespro@gmail.com';

// ── The text. Edit here. ─────────────────────────────────────────────────────
const SIGNATURE = ['Cordialement,', 'James Eden Richard', 'Responsable Clients', 'Tél : 06 02 42 73 45'];

const ASK = {
  rachat: {
    subject: 'Votre demande de rachat',
    ask: 'Pouvez-vous me faire parvenir les éléments suivants :',
    items: ['Photos intérieures et extérieures.', 'Kilométrage.', 'Problèmes actuels sur le véhicule.'],
  },
  epaviste: {
    subject: "Votre demande d'enlèvement",
    ask: "Pour organiser l'enlèvement, pouvez-vous me faire parvenir les éléments suivants :",
    items: ["Photos du véhicule et de l'endroit où il se trouve.", 'Adresse exacte.', 'Photo de la carte grise.'],
  },
};
// ─────────────────────────────────────────────────────────────────────────────

export function buildReply(lead: LeadFormData) {
  const t = lead.service === 'epaviste' ? ASK.epaviste : ASK.rachat;
  const name = firstName(lead.prenom);
  const vehicle = vehicleName(lead);
  const about = vehicle ? `votre ${vehicle}` : lead.vehicleType === 'moto' ? 'votre moto' : 'votre véhicule';
  // Already given in the form: not asked twice.
  const items = mileage(lead) ? t.items.filter((i) => i !== 'Kilométrage.') : t.items;
  const lines = [
    name ? `Bonjour ${name},` : 'Bonjour,',
    '',
    `Merci d'avoir contacté notre service au sujet de ${about}.`,
    '',
    t.ask,
    '',
    ...items,
    '',
    "Dans l'attente de votre retour.",
    '',
    ...SIGNATURE,
  ];
  return {
    subject: vehicle ? `${t.subject} – ${vehicle}` : t.subject,
    text: lines.join('\n'),
    html: `<div dir="ltr">${lines.map((l) => (l ? `<div>${esc(l)}</div>` : '<div><br></div>')).join('')}</div>`,
  };
}

// ── Limits: one reply per address a day, and a ceiling against form abuse ────
const DAY = 24 * 60 * 60 * 1000;
const sentTo = new Map<string, number>();
const MAX_PER_DAY = 60;

/** Reserve a reply for this address, or return false when none should be sent. */
function claim(to: string): boolean {
  if (process.env.VERCEL_ENV !== 'production' || to.length > 120 || !/^[^\s@,;<>"]+@[^\s@,;<>"]+\.[a-z]{2,}$/.test(to) || to === MAILBOX) return false;
  const now = Date.now();
  for (const [k, ts] of sentTo) if (now - ts > DAY) sentTo.delete(k);
  if (sentTo.has(to) || sentTo.size >= MAX_PER_DAY) return false;
  sentTo.set(to, now);
  return true;
}

/**
 * Hand the reply to Resend, which sends it two to four minutes later.
 * Returns true only when Resend accepted it. Never throws: a lead must always
 * reach the team, whatever happens to the reply.
 */
export async function scheduleReply(resend: Resend | null, lead: LeadFormData): Promise<boolean> {
  const to = String(lead.email ?? '').trim().toLowerCase();
  if (!resend || !claim(to)) return false;
  try {
    const { error } = await resend.emails.send(
      {
        from: 'Les Epavistes Pro <contact@lesepavistespro.fr>',
        to,
        bcc: MAILBOX,
        replyTo: MAILBOX,
        ...buildReply(lead),
        scheduledAt: new Date(Date.now() + (120 + Math.random() * 120) * 1000).toISOString(),
        // Not visible to the reader: stops out-of-office robots from answering back.
        headers: { 'Auto-Submitted': 'auto-generated' },
      },
      // Same address within 24 h, even on another server: refused by Resend.
      { idempotencyKey: `reply-${createHash('sha256').update(to).digest('hex').slice(0, 32)}` },
    );
    if (!error) return true;
    console.error('❌ Réponse client refusée:', error.message);
  } catch (e) {
    console.error('❌ Réponse client non envoyée:', e instanceof Error ? e.message : e);
  }
  sentTo.delete(to);
  return false;
}
