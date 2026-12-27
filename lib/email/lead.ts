/** Lead payload posted by <ConversionForm />, and the helpers both emails share. */
export interface LeadFormData {
  service?: string;
  vehicleType?: string;
  marque?: string;
  modele?: string;
  immatriculation?: string;
  kilometrage?: string;
  etat?: string;
  codePostal?: string;
  ville?: string;
  sousSol?: boolean;
  prenom?: string;
  phone?: string;
  email?: string;
  message?: string;
  department?: string;
  city?: string;
  pageType?: string;
  leadRegionTag?: string;
  /** Honeypot — a filled value means a bot. */
  website?: string;
  /** Path of the page the form was submitted from. */
  pagePath?: string;
  /** First path of the session. */
  landingPath?: string;
  /** Situation slug on /{service}/ile-de-france/<intent> pages. */
  intent?: string;
}

/** Everything typed by a visitor is escaped before it goes into HTML. */
export const esc = (v: unknown): string =>
  String(v ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]!);

/** Keep letters (and digits when asked) only: no links or markup can travel in an email we send. */
function words(value: unknown, max: number, digits: boolean): string {
  const v = String(value ?? '').trim();
  const ok = digits ? /^[\p{L}\p{M}\d'’ .\-+()/]+$/u : /^[\p{L}\p{M}'’ \-]+$/u;
  if (!v || v.length > max || !ok.test(v) || /\w\.\w{2,}|\/\/|www/i.test(v)) return '';
  return v.replace(/\s+/g, ' ');
}

/** First name as a person would write it: "nasser" and "NASSER" → "Nasser". */
export function firstName(value: unknown): string {
  const v = words(value, 40, false);
  if (!v) return '';
  const flat = v === v.toLowerCase() || v === v.toUpperCase();
  return flat ? v.toLowerCase().replace(/(^|[ \-'’])(\p{L})/gu, (_, a, b) => a + b.toUpperCase()) : v;
}

/** Name shown to the team: tidied when possible, otherwise exactly what was typed. */
export const displayName = (lead: LeadFormData) => firstName(lead.prenom) || lead.prenom || 'Client';

/** "Renault Grand Scénic", or an empty string when nothing usable was given. */
export function vehicleName(lead: LeadFormData): string {
  const other = /^autre/i;
  const marque = words(lead.marque, 40, true);
  const modele = words(lead.modele, 60, true);
  if (!marque || other.test(marque)) return '';
  return modele && !other.test(modele) ? `${marque} ${modele}` : marque;
}

/** "185000" → "185 000 km", or an empty string when not given. */
export function mileage(lead: LeadFormData): string {
  const d = String(lead.kilometrage ?? '').replace(/\D/g, '').slice(0, 7);
  return d ? `${d.replace(/\B(?=(\d{3})+$)/g, ' ')} km` : '';
}

export const etatLabel = (etat?: string) =>
  etat === 'roulante' ? 'Roulante' : etat === 'non-roulante' ? 'Non roulante' : 'Accidentée';

/** 0780700337 / +33780700337 → 33780700337 (wa.me and tel: format). */
export function intlPhone(phone?: string): string {
  const d = String(phone ?? '').replace(/\D/g, '').replace(/^00/, '');
  return d.startsWith('0') ? `33${d.slice(1)}` : d;
}

/** 0780700337 → 07 80 70 03 37 */
export function prettyPhone(phone?: string): string {
  const i = intlPhone(phone);
  return i.length === 11 && i.startsWith('33') ? `0${i.slice(2)}`.replace(/(\d\d)(?=\d)/g, '$1 ') : String(phone ?? '');
}
