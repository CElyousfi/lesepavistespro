import { after, NextResponse } from 'next/server';
import { Resend } from 'resend';
import { displayName, mileage, type LeadFormData } from '@/lib/email/lead';
import { notificationHtml, notificationText } from '@/lib/email/notification';
import { claimReply, sendReply } from '@/lib/email/reply';

// The reply to the customer leaves a few minutes later, after the response.
export const maxDuration = 300;

// Initialize Resend only if API key is available
const resend = process.env.RESEND_API_KEY ? new Resend(process.env.RESEND_API_KEY) : null;

// ── Déduplication côté serveur ──────────────────────────────────────────────
// Évite les doublons (11% du CSV analysé) causés par le double-clic ou le
// rechargement de page après soumission. Même téléphone → bloqué 5 min.
const DEDUP_WINDOW_MS = 5 * 60 * 1000; // 5 minutes
const recentSubmissions = new Map<string, number>(); // phone → timestamp

function isDuplicate(phone: string): boolean {
  const normalizedPhone = phone.replace(/\s/g, '');
  const lastSubmit = recentSubmissions.get(normalizedPhone);
  const now = Date.now();
  if (lastSubmit && now - lastSubmit < DEDUP_WINDOW_MS) {
    return true;
  }
  recentSubmissions.set(normalizedPhone, now);
  // Nettoyage périodique — évite une fuite mémoire sur longue durée
  if (recentSubmissions.size > 500) {
    for (const [key, ts] of recentSubmissions.entries()) {
      if (now - ts > DEDUP_WINDOW_MS) recentSubmissions.delete(key);
    }
  }
  return false;
}
// ─────────────────────────────────────────────────────────────────────────────


// ── Validation helpers ───────────────────────────────────────────────────────
const FRENCH_PHONE_REGEX = /^(?:(?:\+33|0033|0)[1-9])(?:\d{8})$/;

function isValidFrenchPhone(phone: string): boolean {
  const cleaned = phone.replace(/[\s.\-()]/g, '');
  return FRENCH_PHONE_REGEX.test(cleaned);
}
// ─────────────────────────────────────────────────────────────────────────────

export async function POST(request: Request) {
  try {
    const formData: LeadFormData = await request.json();

    // ── Honeypot anti-bot check ───────────────────────────────────────────
    // If the hidden field "website" is filled, it's a bot
    if (formData.website) {
      console.warn('🤖 Bot détecté (honeypot rempli) — rejet silencieux');
      // Return success to not alert the bot
      return NextResponse.json({ success: true, message: 'Demande envoyée avec succès' });
    }
    // ─────────────────────────────────────────────────────────────────────

    // ── Server-side phone validation ─────────────────────────────────────
    if (!formData.phone || !isValidFrenchPhone(formData.phone)) {
      return NextResponse.json(
        { success: false, message: 'Numéro de téléphone invalide. Format attendu : 06 12 34 56 78' },
        { status: 400 }
      );
    }
    // ─────────────────────────────────────────────────────────────────────

    // ── Déduplication — même téléphone dans les 5 min → silently ACK ──────
    if (formData.phone && isDuplicate(formData.phone)) {
      console.warn(`⚠️  Doublon détecté (${formData.phone}) — soumission ignorée`);
      return NextResponse.json({
        success: true,
        message: 'Demande envoyée avec succès',
        deduplicated: true,
      });
    }
    // ─────────────────────────────────────────────────────────────────────

    const autoReply = claimReply(formData);

    console.log('Form submission received:', formData);

    let emailSent = false;
    let sheetSent = false;

    // Send email using Resend (only if API key is configured)
    if (resend) {
      try {
        const { data, error } = await resend.emails.send({
          from: 'Les Épavistes Pro <onboarding@resend.dev>',
          to: ['lesepavistespro@gmail.com'],
          replyTo: formData.email,
          subject: `Nouvelle demande ${formData.service === 'epaviste' ? 'Épaviste' : 'Rachat'} — ${displayName(formData)} | ${formData.marque} ${formData.modele} | ${formData.phone}`,
          html: notificationHtml(formData, autoReply),
          text: notificationText(formData),
        });

        if (error) {
          console.error('❌ Resend error:', JSON.stringify(error, null, 2));
        } else {
          emailSent = true;
          console.log('✅ Email sent successfully! ID:', data?.id);
        }
      } catch (emailError) {
        console.error('❌ Email sending failed:', emailError instanceof Error ? emailError.message : emailError);
      }
    } else {
      console.warn('⚠️ Resend not configured - email not sent.');
    }

    // Send to Google Sheets
    const sheetsUrl = process.env.GOOGLE_SHEETS_WEBHOOK_URL;
    if (sheetsUrl) {
      try {
        const sheetRes = await fetch(sheetsUrl, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            date: new Date().toLocaleString('fr-FR'),
            service: formData.service === 'epaviste' ? 'Enlèvement d\'Épave' : 'Rachat de Voiture',
            vehicleType: formData.vehicleType === 'moto' ? 'Moto' : 'Auto',
            marque: formData.marque,
            modele: formData.modele,
            immatriculation: formData.immatriculation,
            kilometrage: mileage(formData),
            etat: formData.etat === 'roulante' ? 'Roulante' : formData.etat === 'non-roulante' ? 'Non roulante' : 'Accidentée',
            prenom: formData.prenom,
            phone: formData.phone,
            email: formData.email || '',
            codePostal: formData.codePostal,
            ville: formData.ville || '',
            sousSol: formData.sousSol ? 'Oui' : 'Non',
            source: formData.pageType || 'home',
            leadRegion: formData.leadRegionTag || 'lead_autre_region',
            page: formData.pagePath || '',
          }),
        });
        if (sheetRes.ok) {
          sheetSent = true;
          console.log('✅ Google Sheets: data sent');
        } else {
          console.error('❌ Google Sheets HTTP error:', sheetRes.status);
        }
      } catch (sheetError) {
        console.error('❌ Google Sheets error:', sheetError);
      }
    } else {
      console.warn('⚠️ GOOGLE_SHEETS_WEBHOOK_URL not set - skipping Sheets');
    }

    // ── Fallback durable storage if BOTH failed ──────────────────────────
    if (!emailSent && !sheetSent) {
      console.error('🚨 CRITICAL: Both Resend and Sheets failed! Logging to console as fallback.');
      console.error('FALLBACK_LEAD:', JSON.stringify({
        timestamp: new Date().toISOString(),
        prenom: formData.prenom,
        phone: formData.phone,
        email: formData.email,
        service: formData.service,
        marque: formData.marque,
        modele: formData.modele,
        codePostal: formData.codePostal,
        ville: formData.ville,
        leadRegion: formData.leadRegionTag,
      }));
      // Still return success to user — the lead is logged in server logs
      // which are persisted by Vercel. Manual recovery possible.
    }
    // ─────────────────────────────────────────────────────────────────────

    if (autoReply) {
      after(async () => {
        // Two to four minutes: the time it takes to read a request.
        await new Promise((r) => setTimeout(r, (120 + Math.random() * 120) * 1000));
        try {
          await sendReply(formData);
          console.log('✅ Réponse client envoyée');
        } catch (e) {
          console.error('❌ Réponse client non envoyée:', e instanceof Error ? e.message : e);
        }
      });
    }

    return NextResponse.json({ 
      success: true, 
      message: 'Demande envoyée avec succès' 
    });

  } catch (error) {
    console.error('Error processing form:', error);
    return NextResponse.json(
      { success: false, message: 'Erreur lors de l\'envoi' },
      { status: 500 }
    );
  }
}
