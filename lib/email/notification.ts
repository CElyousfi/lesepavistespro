/** The "nouvelle demande" email the team receives. Same look as the website. */
import { whatsappUrl } from '@/lib/whatsapp';
import { displayName, esc, etatLabel, intlPhone, prettyPhone, vehicleName, type LeadFormData } from './lead';

const SITE = 'https://www.lesepavistespro.fr';
const NAVY = '#142641', RED = '#A92020', GOLD = '#D4B372', SOFT = '#56627A', LINE = '#DDE1E8', MIST = '#F1F3F6';
const FONT = "Archivo,'Helvetica Neue',Helvetica,Arial,sans-serif";

/** Paths come from the browser: keep URL characters only, cap the length. */
function cleanPath(value: unknown): string {
  if (typeof value !== 'string') return '';
  return value.replace(/[^\w\-./?=&%~+]/g, '').slice(0, 200);
}

/** Origin of the lead, for the email's "Provenance" block. */
export function describeAttribution(lead: LeadFormData) {
  const pagePath = cleanPath(lead.pagePath);
  const landingPath = cleanPath(lead.landingPath);
  const intent = cleanPath(lead.intent);
  const idf = /^\/(epaviste|rachat-voiture)\/(ile-de-france|paris-75|seine-et-marne-77|yvelines-78|essonne-91|hauts-de-seine-92|seine-saint-denis-93|val-de-marne-94|val-d-oise-95)(\/|$)/;
  return { pagePath, landingPath, intent, isIdf: idf.test(pagePath) || idf.test(landingPath) };
}

/** Date in France, where the customer is (the server runs in UTC). */
export const frenchDate = () =>
  new Date().toLocaleString('fr-FR', { timeZone: 'Europe/Paris', weekday: 'long', day: 'numeric', month: 'long', year: 'numeric', hour: '2-digit', minute: '2-digit' });

export function notificationHtml(lead: LeadFormData, autoReply: boolean): string {
  const epave = lead.service === 'epaviste';
  const name = esc(displayName(lead));
  const vehicle = esc(vehicleName(lead) || [lead.marque, lead.modele].filter(Boolean).join(' ') || 'Véhicule non précisé');
  const place = [esc(lead.ville), lead.codePostal ? `(${esc(lead.codePostal)})` : ''].filter(Boolean).join(' ');
  const tel = intlPhone(lead.phone);
  const service = epave ? "Enlèvement d'épave" : 'Rachat de voiture';
  const hello = `Bonjour ${displayName(lead)}, Les Épavistes Pro. Je vous contacte au sujet de votre demande ${epave ? "d'enlèvement" : 'de rachat'} (${[lead.marque, lead.modele].filter(Boolean).join(' ')}).`;
  const wa = whatsappUrl(hello, tel);
  const a = describeAttribution(lead);

  const row = (label: string, value: string, last = false) => `
    <tr>
      <td class="k" width="150" valign="top" style="padding:13px 0;${last ? '' : `border-bottom:1px solid ${LINE};`}font:400 15px/22px ${FONT};color:${SOFT};">${label}</td>
      <td valign="top" style="padding:13px 0;${last ? '' : `border-bottom:1px solid ${LINE};`}font:700 15px/22px ${FONT};color:${NAVY};">${value || '—'}</td>
    </tr>`;
  const rows = (list: [string, string][]) =>
    `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0">${list.map(([k, v], i) => row(k, v, i === list.length - 1)).join('')}</table>`;
  const button = (href: string, label: string, style: string) =>
    `<a href="${href}" target="_blank" style="display:block;padding:14px 6px;border-radius:999px;font:700 15px/20px ${FONT};text-align:center;text-decoration:none;white-space:nowrap;${style}">${label}</a>`;
  const link = (path: string) => `<a href="${SITE}${esc(path)}" target="_blank" style="color:${NAVY};text-decoration:underline;word-break:break-word;">${path === '/' ? 'Accueil' : esc(path)}</a>`;
  const title = (t: string) => `<h2 style="margin:0 0 6px;font:800 20px/26px ${FONT};color:${NAVY};letter-spacing:-.2px;">${t}</h2>`;

  const from: [string, string][] = [];
  if (a.pagePath) {
    from.push(['Page du formulaire', link(a.pagePath)]);
    if (a.landingPath && a.landingPath !== a.pagePath) from.push(["Page d'arrivée", link(a.landingPath)]);
    if (a.intent) from.push(['Situation', esc(a.intent)]);
    from.push(['Île-de-France', a.isIdf ? 'Oui' : 'Non']);
  }

  return `<!DOCTYPE html>
<html lang="fr">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="color-scheme" content="light only">
<meta name="supported-color-schemes" content="light only">
<meta name="format-detection" content="telephone=no">
<title>${service} : ${name}</title>
<style>
@font-face{font-family:Archivo;font-weight:100 900;font-stretch:62% 125%;src:url(${SITE}/email/archivo.woff2) format('woff2');}
a{text-decoration:none}
h1,h2,.tel{font-stretch:112%}
@media (max-width:560px){
  .out{padding:0!important}
  .card{border-radius:0!important}
  .px{padding-left:22px!important;padding-right:22px!important}
  .svc{font-size:13px!important}
  .name{font-size:36px!important;line-height:40px!important}
  .txt{display:block!important;width:auto!important;padding:26px 22px 0!important}
  .pic{display:block!important;width:auto!important;padding:4px 22px 0!important;text-align:center!important}
  .pic img{width:100%!important;max-width:290px!important;margin:0 auto!important}
  .tel{font-size:30px!important;line-height:36px!important}
  .btn a{font-size:14px!important;padding:12px 2px!important}
  .logo{width:172px!important;height:auto!important}
  .k{width:118px!important}
}
</style>
</head>
<body style="margin:0;padding:0;background:${MIST};-webkit-text-size-adjust:100%;">
<div style="display:none;max-height:0;overflow:hidden;font-size:1px;line-height:1px;color:${MIST};">${esc(prettyPhone(lead.phone))} · ${vehicle} · ${place}</div>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" bgcolor="${MIST}"><tr><td class="out" align="center" style="padding:32px 12px;">
<table role="presentation" class="card" width="100%" cellpadding="0" cellspacing="0" border="0" bgcolor="#ffffff" style="max-width:620px;background:#ffffff;border-radius:18px;overflow:hidden;">

  <tr><td class="px" style="padding:20px 36px;border-bottom:1px solid ${LINE};">
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0"><tr>
      <td><a href="${SITE}" target="_blank"><img src="${SITE}/email/marque.png" class="logo" width="232" height="40" alt="LesEpavistespro" style="display:block;border:0;font:800 19px/40px ${FONT};color:${NAVY};"></a></td>
      <td class="svc" align="right" style="font:700 15px/20px ${FONT};color:${RED};">${service}</td>
    </tr></table>
  </td></tr>

  <tr><td>
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0"><tr>
      <td class="txt" valign="middle" style="padding:30px 0 26px 36px;">
        <h1 class="name" style="margin:0;font:800 42px/46px ${FONT};letter-spacing:-1.2px;color:${NAVY};word-break:break-word;">${name}</h1>
        <p style="margin:12px 0 0;font:700 17px/24px ${FONT};color:${NAVY};">${vehicle}${place ? `<br>${place}` : ''}</p>
        <p style="margin:10px 0 0;font:400 14px/20px ${FONT};color:${SOFT};">Reçue ${frenchDate()} (heure de Paris)</p>
      </td>
      <td class="pic" width="290" valign="bottom" align="right" style="padding:18px 20px 0 10px;"><img src="${SITE}/email/depanneuse.jpg" width="280" height="190" alt="" style="display:block;border:0;height:auto;"></td>
    </tr></table>
  </td></tr>

  <tr><td class="px" bgcolor="${NAVY}" style="background:${NAVY};padding:28px 36px 30px;">
    <a class="tel" href="tel:+${tel}" style="font:800 34px/40px ${FONT};letter-spacing:-.5px;color:#ffffff;white-space:nowrap;">${esc(prettyPhone(lead.phone))}</a><br>
    ${lead.email ? `<a href="mailto:${esc(lead.email)}" style="font:400 16px/28px ${FONT};color:${GOLD};word-break:break-all;">${esc(lead.email)}</a>` : ''}
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="margin-top:20px;"><tr>
      <td class="btn" width="33%" style="padding-right:8px;">${button(`tel:+${tel}`, 'Appeler', `background:${RED};border:2px solid ${RED};color:#ffffff;`)}</td>
      <td class="btn" width="34%" style="padding-right:8px;">${button(esc(wa), 'WhatsApp', `background:#ffffff;border:2px solid #ffffff;color:${NAVY};`)}</td>
      ${lead.email ? `<td class="btn" width="33%">${button(`mailto:${esc(lead.email)}`, 'Écrire', `border:2px solid #ffffff;color:#ffffff;`)}</td>` : ''}
    </tr></table>
  </td></tr>

  <tr><td class="px" style="padding:30px 36px 0;">
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0"><tr>
      <td valign="middle">${title('Véhicule')}</td>
      ${lead.immatriculation ? `<td align="right" valign="middle" style="padding-bottom:6px;">
        <table role="presentation" cellpadding="0" cellspacing="0" border="0" style="border:2px solid ${NAVY};border-radius:6px;border-collapse:separate;overflow:hidden;"><tr>
          <td bgcolor="#1F4FA3" style="background:#1F4FA3;padding:0 6px;font:700 12px/34px ${FONT};color:#ffffff;">F</td>
          <td style="padding:0 12px;font:800 19px/34px ${FONT};letter-spacing:1px;color:${NAVY};white-space:nowrap;">${esc(lead.immatriculation)}</td>
          <td bgcolor="#1F4FA3" style="background:#1F4FA3;width:12px;font-size:1px;">&nbsp;</td>
        </tr></table></td>` : ''}
    </tr></table>
    ${rows([
      ['Type', lead.vehicleType === 'moto' ? 'Moto' : 'Auto'],
      ['Marque', esc(lead.marque)],
      ['Modèle', esc(lead.modele)],
      ['État', etatLabel(lead.etat)],
    ])}
  </td></tr>

  <tr><td class="px" style="padding:28px 36px 0;">
    ${title('Lieu')}
    ${rows([
      ['Ville', esc(lead.ville)],
      ['Code postal', esc(lead.codePostal)],
      ['Sous-sol', lead.sousSol ? `<span style="color:${RED};">Oui, accès difficile</span>` : 'Non'],
    ])}
  </td></tr>

  ${lead.message ? `<tr><td class="px" style="padding:28px 36px 0;">${title('Message')}<p style="margin:6px 0 0;font:400 16px/25px ${FONT};color:${NAVY};">${esc(lead.message).replace(/\n/g, '<br>')}</p></td></tr>` : ''}

  ${from.length ? `<tr><td class="px" style="padding:28px 36px 0;">${title('Provenance')}${rows(from)}</td></tr>` : ''}

  <tr><td style="padding:30px 0 0;font-size:1px;line-height:1px;">&nbsp;</td></tr>
  <tr><td class="px" style="border-top:1px solid ${LINE};padding:18px 36px 22px;font:400 14px/21px ${FONT};color:${SOFT};">
    ${autoReply
      ? `Votre réponse part toute seule vers ce client dans quelques minutes. Vous la retrouverez dans vos messages envoyés.`
      : `Aucune réponse n'a été envoyée à ce client. Répondez à cet email pour lui écrire.`}
  </td></tr>
</table>
</td></tr></table>
</body>
</html>`;
}

export function notificationText(lead: LeadFormData): string {
  const a = describeAttribution(lead);
  return `Nouvelle demande : ${lead.service === 'epaviste' ? "enlèvement d'épave" : 'rachat de voiture'}
${frenchDate()} (heure de Paris)

${displayName(lead)}
Téléphone : ${prettyPhone(lead.phone)}
Email : ${lead.email || 'Non renseigné'}

VÉHICULE
Type : ${lead.vehicleType === 'moto' ? 'Moto' : 'Auto'}
Marque : ${lead.marque}
Modèle : ${lead.modele}
Immatriculation : ${lead.immatriculation || '—'}
État : ${etatLabel(lead.etat)}

LIEU
Ville : ${lead.ville || 'Non renseignée'}
Code postal : ${lead.codePostal}
Sous-sol : ${lead.sousSol ? 'Oui' : 'Non'}
${lead.message ? `\nMESSAGE\n${lead.message}\n` : ''}
PROVENANCE
Page du formulaire : ${a.pagePath || 'Non renseignée'}
Page d'arrivée : ${a.landingPath || 'Non renseignée'}
Situation : ${a.intent || '—'}
Île-de-France : ${a.isIdf ? 'Oui' : 'Non'}
`;
}
