/**
 * The reply a customer receives after sending the form.
 *
 * It leaves from the company's own Gmail mailbox, as a plain message: customers
 * answer it normally, and every reply sent is visible in Gmail's "Envoyés".
 * Needs GMAIL_APP_PASSWORD (Vercel, Production only). Without it nothing is sent.
 */
import nodemailer from 'nodemailer';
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

export function replyEnabled(): boolean {
  return process.env.VERCEL_ENV === 'production' && !!process.env.GMAIL_APP_PASSWORD;
}

/** Reserve a reply for this lead, or return false when none should be sent. */
export function claimReply(lead: LeadFormData): boolean {
  const to = String(lead.email ?? '').trim().toLowerCase();
  if (!replyEnabled() || to.length > 120 || !/^[^\s@,;<>"]+@[^\s@,;<>"]+\.[a-z]{2,}$/.test(to) || to === MAILBOX) return false;
  const now = Date.now();
  for (const [k, ts] of sentTo) if (now - ts > DAY) sentTo.delete(k);
  if (sentTo.has(to) || sentTo.size >= MAX_PER_DAY) return false;
  sentTo.set(to, now);
  return true;
}

export async function sendReply(lead: LeadFormData): Promise<void> {
  const transport = nodemailer.createTransport({
    host: 'smtp.gmail.com',
    port: 465,
    secure: true,
    auth: { user: MAILBOX, pass: process.env.GMAIL_APP_PASSWORD!.replace(/\s/g, '') },
  });
  await transport.sendMail({
    from: { name: 'Les Epavistes Pro', address: MAILBOX },
    to: String(lead.email).trim(),
    ...buildReply(lead),
    // Not visible to the reader: stops out-of-office robots from answering back.
    headers: { 'Auto-Submitted': 'auto-generated' },
  });
}
