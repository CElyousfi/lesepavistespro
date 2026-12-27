'use client';

import { useState, useEffect, useId, useMemo, useRef } from 'react';
import { createPortal } from 'react-dom';
import { Phone, CheckCircle, X, ArrowRight, ArrowLeft, Car, Motorcycle } from '@phosphor-icons/react';
import { trackFormStart, trackFormSubmit } from '@/lib/analytics';
import { getLeadAttribution, type LeadAttribution } from '@/lib/lead-attribution';
import { getMarqueNames, getModelsForMarque } from '@/lib/vehicle-data';
import SearchableSelect, { type SelectHandle } from '@/components/SearchableSelect';
import { Photo } from '@/components/Photo';
import PostalCodeSelect from '@/components/PostalCodeSelect';
import { BUSINESS_CLAIMS } from '@/lib/business-claims';
import { REVIEW_CTA_ENABLED } from '@/lib/reviews';

interface FormData {
  service: 'epaviste' | 'rachat' | '';
  // Step 1: Vehicle
  vehicleType: 'auto' | 'moto';
  marque: string;
  modele: string;
  immatriculation: string;
  /** Digits only. Optional: a car that no longer starts often can't show it. */
  kilometrage: string;
  etat: 'roulante' | 'non-roulante' | 'accidentee' | '';
  // Step 2: Location
  codePostal: string;
  ville: string;
  sousSol: boolean;
  // Step 3: Contact
  prenom: string;
  phone: string;
  email: string;
  // Hidden tracking fields
  department?: string;
  city?: string;
  pageType?: string;
  // Honeypot anti-bot
  website?: string;
  // Page attribution (S2.4) — hidden, read from lib/lead-attribution at mount
  pagePath?: string;
  landingPath?: string;
  intent?: string;
}

interface ConversionFormProps {
  defaultService?: 'epaviste' | 'rachat';
  trigger?: 'button' | 'inline';
  buttonText?: string;
  cityName?: string;
  departmentName?: string;
  pageType?: 'home' | 'pillar' | 'department' | 'city';
  className?: string; // Add className prop
  /** Pre-fill (S3.5): the page's postal code, brand or vehicle type. */
  postalCode?: string;
  marque?: string;
  vehicleType?: 'auto' | 'moto';
}

/** « ab123cd » → « AB-123-CD ». Older plates (1234 AB 75) are left as typed. */
function formatPlate(raw: string): string {
  const up = raw.toUpperCase();
  const c = up.replace(/[^A-Z0-9]/g, '');
  if (!/^[A-Z]{2}\d/.test(c)) return up;
  return [c.slice(0, 2), c.slice(2, 5), c.slice(5, 7)].filter(Boolean).join('-');
}

/** « 185000 » → « 185 000 » */
const inThousands = (n: string) => n.replace(/\B(?=(\d{3})+$)/g, ' ');

/** Digits only, « +33 6… » → « 06… » (what phones autofill). */
const phoneDigits = (raw: string) => {
  const c = raw.replace(/[^\d+]/g, '').replace(/(?!^)\+/g, '').replace(/^(?:\+33|0033)0?([1-9])/, '0$1');
  return c.slice(0, /^0[1-9]/.test(c) ? 10 : 15);
};
const inPairs = (n: string) => (/^0[1-9]/.test(n) ? n.replace(/(\d{2})(?=\d)/g, '$1 ') : n);

/** A real keyboard: on touch screens we never force the on-screen one up. */
const hasKeyboard = () => typeof window !== 'undefined' && window.matchMedia('(hover: hover) and (pointer: fine)').matches;

export default function ConversionFormNew({
  defaultService,
  trigger = 'button',
  buttonText = BUSINESS_CLAIMS.responseTime.verified ? "Être rappelé en 15 min" : "Être rappelé rapidement",
  cityName,
  departmentName,
  pageType = 'home',
  className = '', // Default empty string
  postalCode,
  marque: defaultMarque,
  vehicleType: defaultVehicleType,
}: ConversionFormProps) {
  const uid = useId();
  const [isOpen, setIsOpen] = useState(trigger === 'inline');
  const [step, setStep] = useState(defaultService ? 2 : 1);
  const [showSuccess, setShowSuccess] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errors, setErrors] = useState<Partial<Record<keyof FormData, string>>>({});
  const [hasStartedForm, setHasStartedForm] = useState(false);

  const [formData, setFormData] = useState<FormData>({
    service: defaultService || '',
    vehicleType: defaultVehicleType || 'auto',
    marque: defaultMarque || '',
    modele: '',
    immatriculation: '',
    kilometrage: '',
    etat: '',
    codePostal: postalCode && /^\d{5}$/.test(postalCode) ? postalCode : '',
    ville: cityName || '',
    sousSol: false,
    prenom: '',
    phone: '',
    email: '',
    // Hidden tracking fields
    department: departmentName,
    city: cityName,
    pageType: pageType,
  });
  // A pre-filled vehicle type must not trigger the « reset brand » effect below.
  const prevVehicleType = useRef(formData.vehicleType);
  const prefilling = useRef(false);

  // Memoized vehicle data
  const marqueNames = useMemo(() => getMarqueNames(formData.vehicleType), [formData.vehicleType]);
  const modelNames = useMemo(() => getModelsForMarque(formData.marque, formData.vehicleType), [formData.marque, formData.vehicleType]);

  // Reset model when marque changes
  // Resetting a dependent field when its parent changes. React would prefer
  // this in the change handler, but that is lead-form logic we are not
  // authorised to restructure here, and the extra render is harmless on a
  // four-field step. See SEO-REMEDIATION-REPORT.md (Phase 5).
  useEffect(() => {
    if (formData.marque) {
      // eslint-disable-next-line react-hooks/set-state-in-effect -- dependent-field reset, see above
      setFormData(prev => ({ ...prev, modele: '' }));
    }
  }, [formData.marque]);

  // Reset marque and model when vehicle type changes
  useEffect(() => {
    if (prevVehicleType.current === formData.vehicleType) return;
    prevVehicleType.current = formData.vehicleType;
    if (prefilling.current) {
      prefilling.current = false;
      return;
    }
    // eslint-disable-next-line react-hooks/set-state-in-effect -- dependent-field reset, see above
    setFormData(prev => ({ ...prev, marque: '', modele: '' }));
  }, [formData.vehicleType]);

  // Page attribution (S2.4): the page the form sits on, the first page of the
  // session and the IDF situation slug, if any. Read once on the client after
  // mount (window/sessionStorage are unavailable during SSR).
  useEffect(() => {
    const attribution: LeadAttribution = getLeadAttribution();
    // Pre-fill from the URL (S3.5): links from GBP, SMS or partner pages can
    // carry ?service=, ?cp=, ?ville=, ?marque=, ?vehicule=. Only empty fields
    // are filled, and only with valid values.
    const q = new URLSearchParams(window.location.search);
    const fromUrl: Partial<FormData> = {};
    const svc = q.get('service');
    if (svc === 'epaviste' || svc === 'rachat') fromUrl.service = svc;
    const cp = q.get('cp');
    if (cp && /^\d{5}$/.test(cp)) fromUrl.codePostal = cp;
    const ville = q.get('ville');
    if (ville && ville.length <= 60) fromUrl.ville = ville;
    const vehicule = q.get('vehicule');
    if (vehicule === 'auto' || vehicule === 'moto') fromUrl.vehicleType = vehicule;
    const m = q.get('marque');
    if (m && getMarqueNames((fromUrl.vehicleType ?? 'auto') as 'auto' | 'moto').includes(m)) fromUrl.marque = m;
    setFormData(prev => {
      const next = { ...prev, ...attribution };
      (Object.keys(fromUrl) as Array<keyof FormData>).forEach((k) => {
        if (!prev[k] || k === 'vehicleType') (next as Record<string, unknown>)[k] = fromUrl[k];
      });
      if (next.vehicleType !== prev.vehicleType) prefilling.current = true;
      return next;
    });
    if (fromUrl.service && !defaultService) setStep(2);
  }, [defaultService]);

  const totalSteps = 4;

  const cardRef = useRef<HTMLDivElement>(null);
  const modelRef = useRef<SelectHandle>(null);
  const plateRef = useRef<HTMLInputElement>(null);
  const shownStep = useRef(step);

  // New step: keep the top of the card in view and, with a real keyboard, put
  // the cursor in the first field.
  useEffect(() => {
    if (shownStep.current === step) return;
    const forward = step > shownStep.current;
    shownStep.current = step;
    const card = cardRef.current;
    if (!card) return;
    if (card.scrollTop) card.scrollTop = 0;
    if (card.getBoundingClientRect().top < 72) card.scrollIntoView({ block: 'start', behavior: 'smooth' });
    if (forward && step > 2 && hasKeyboard()) card.querySelector<HTMLInputElement>('.lead__body input')?.focus({ preventScroll: true });
  }, [step]);

  const updateField = (field: keyof FormData, value: string | boolean) => {
    setFormData(prev => ({ ...prev, [field]: value }));

    if (!hasStartedForm) {
      setHasStartedForm(true);
      trackFormStart({
        // Overridden by the URL service on /epaviste|/rachat-voiture pages.
        service: formData.service || defaultService,
        form_service: formData.service || defaultService,
        department: formData.department,
        city: formData.city,
        page_path: formData.pagePath,
      });
    }

    if (errors[field]) {
      setErrors(prev => ({ ...prev, [field]: '' }));
    }
  };

  const validateStep = (currentStep: number): boolean => {
    const newErrors: Partial<Record<keyof FormData, string>> = {};

    if (currentStep === 1) {
      if (!formData.service) {
        newErrors.service = 'Choisissez un service';
      }
    }

    if (currentStep === 2) {
      if (!formData.marque) newErrors.marque = 'Indiquez la marque';
      if (!formData.modele) newErrors.modele = 'Indiquez le modèle';
      if (!formData.immatriculation) newErrors.immatriculation = 'Indiquez l\'immatriculation';
      if (!formData.etat) newErrors.etat = 'Précisez l\'état';
    }

    if (currentStep === 3) {
      if (!formData.codePostal) newErrors.codePostal = 'Code postal requis';
      if (formData.codePostal && !/^\d{5}$/.test(formData.codePostal)) {
        newErrors.codePostal = 'Code postal invalide (5 chiffres)';
      }
    }

    if (currentStep === 4) {
      if (!formData.prenom) newErrors.prenom = 'Votre prénom pour vous rappeler';
      if (!formData.email) newErrors.email = 'Email requis';
      if (formData.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) {
        newErrors.email = 'Email invalide';
      }
      if (!formData.phone) newErrors.phone = 'Numéro requis pour vous rappeler';
      if (formData.phone && !/^0[1-9]\d{8}$/.test(formData.phone.replace(/\s/g, ''))) {
        newErrors.phone = 'Numéro invalide (ex: 06 12 34 56 78)';
      }
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  // Détermine la catégorie de lead selon le code postal
  const getLeadRegionTag = (codePostal: string): 'lead_idf' | 'lead_domtom' | 'lead_autre_region' => {
    const cp = codePostal.replace(/\s/g, '');
    const IDF_PREFIXES = ['75', '77', '78', '91', '92', '93', '94', '95'];
    if (cp.startsWith('97') || cp.startsWith('98')) return 'lead_domtom';
    if (IDF_PREFIXES.some(p => cp.startsWith(p))) return 'lead_idf';
    return 'lead_autre_region';
  };

  const [submitError, setSubmitError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (step !== totalSteps) return;
    if (!validateStep(4)) return showFirstError();

    setIsSubmitting(true);
    setSubmitError(null);
    trackFormSubmit(formData.service || 'unknown');

    // ── Tracking GA4 régional ─────────────────────────────────────────────
    const leadRegionTag = getLeadRegionTag(formData.codePostal || '');
    if (typeof window !== 'undefined' && window.gtag) {
      window.gtag('event', leadRegionTag, {
        service: formData.service,
        code_postal: formData.codePostal,
        ville: formData.ville,
        page_type: formData.pageType,
        department: formData.department,
        intent: formData.intent,
      });
    }
    // ─────────────────────────────────────────────────────────────────────

    let success = false;
    try {
      const res = await fetch('/api/contact', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ ...formData, leadRegionTag }),
      });
      if (res.ok) {
        success = true;
      } else {
        const data = await res.json().catch(() => ({}));
        console.error('API error:', res.status, data);
      }
    } catch (error) {
      console.error('Network error submitting form:', error);
    }

    setIsSubmitting(false);

    if (success) {
      setShowSuccess(true);
      // Auto-close after 8 seconds
      setTimeout(() => {
        setShowSuccess(false);
        setFormData({
          service: defaultService || '',
          vehicleType: 'auto',
          marque: '',
          modele: '',
          immatriculation: '',
          kilometrage: '',
          etat: '',
          codePostal: '',
          ville: cityName || '',
          sousSol: false,
          prenom: '',
          phone: '',
          email: '',
        });
        setStep(defaultService ? 2 : 1);
        if (trigger === 'button') setIsOpen(false);
      }, 8000);
    } else {
      setSubmitError(
        'Une erreur est survenue. Veuillez réessayer ou nous appeler directement au 06 02 42 73 45.'
      );
    }
  };

  const handleNext = () => {
    if (isSubmitting) return; // Guard anti-double-clic
    if (validateStep(step)) {
      setStep(prev => Math.min(prev + 1, totalSteps));
    } else {
      showFirstError();
    }
  };

  /** Bring the first field to correct into view. */
  const showFirstError = () => {
    requestAnimationFrame(() => {
      const el = cardRef.current?.querySelector<HTMLElement>('.lead__body [aria-invalid="true"]');
      el?.scrollIntoView({ block: 'center', behavior: 'smooth' });
      if (el instanceof HTMLInputElement && hasKeyboard() && el.getAttribute('role') !== 'combobox') el.focus({ preventScroll: true });
    });
  };

  const handleBack = () => {
    if (isSubmitting) return; // Guard pendant envoi
    setStep(prev => Math.max(prev - 1, 1));
  };

  const getStepTitle = () => {
    if (step === 1) return 'Quel service ?';
    if (step === 2) return 'Votre véhicule';
    if (step === 3) return 'Lieu d\'enlèvement';
    if (step === 4) return 'Vos coordonnées';
    return '';
  };

  // Success Modal
  if (showSuccess) {
    return createPortal(
      <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/70 backdrop-blur-md lead__in">
        <div className="bg-white rounded-2xl shadow-2xl max-w-lg w-full overflow-hidden animate-scaleIn border border-neutral-200">
          <div className="p-12 text-center">
            <div className="w-20 h-20 bg-brand-red rounded-full flex items-center justify-center mx-auto mb-6">
              <CheckCircle size={40} weight="fill" className="text-white" />
            </div>
            <h3 className="text-2xl font-bold text-brand-navy mb-4">Demande Reçue !</h3>
            <p className="text-neutral-600 mb-6">
              {/* Unverified delays are never shown (lib/business-claims.ts). */}
              {BUSINESS_CLAIMS.responseTime.verified ? (
                <>Un conseiller va vous rappeler dans les <span className="font-bold text-brand-red">15 prochaines minutes</span> pour finaliser votre demande.</>
              ) : (
                <>Un conseiller vous rappelle rapidement pour finaliser votre demande. Pour aller plus vite, appelez le <a href="tel:+33602427345" className="font-bold text-brand-red">06 02 42 73 45</a>.</>
              )}
            </p>
            {/* Review ask (S3.5) — for after the service, never in exchange for anything. */}
            <p className="text-sm text-neutral-500 mb-8">
              Après notre passage, un avis {REVIEW_CTA_ENABLED ? 'Google' : ''} nous aide beaucoup :{' '}
              <a href="/avis?src=form" className="font-semibold text-brand-navy underline underline-offset-4">laisser un avis</a>.
            </p>
            <button
              onClick={() => setShowSuccess(false)}
              className="w-full px-8 py-4 bg-brand-red text-white rounded-xl font-bold hover:bg-brand-red/90 transition-colors"
            >
              Fermer
            </button>
          </div>
        </div>
      </div>,
      document.body
    );
  }

  // Render trigger button
  if (trigger === 'button' && !isOpen) {
    return (
      <button
        onClick={() => setIsOpen(true)}
        className={`w-full sm:w-auto px-8 py-4 bg-brand-red text-white hover:bg-brand-red/90 rounded-xl font-semibold transition-all flex items-center justify-center gap-3 active:scale-95 group ${className}`}
      >
        <Phone size={20} weight="bold" />
        {buttonText}
      </button>
    );
  }

  const formContent = (
    <div className={`${trigger === 'inline' ? 'relative' : 'fixed inset-0 z-[100] flex items-end sm:items-center justify-center sm:p-4 bg-brand-navy/90'}`}>
      <div ref={cardRef} className={`lead ${trigger === 'inline' ? '' : 'lead--modal max-h-[95dvh] overflow-y-auto max-sm:!rounded-b-none'}`}>
        {/* Header */}
        <div className="lead__head">
          {trigger === 'button' && (
            <button
              onClick={() => setIsOpen(false)}
              className="absolute top-4 right-4 z-10 p-3 grid place-items-center text-white hover:text-brand-gold"
              aria-label="Fermer"
            >
              <X size={24} weight="bold" />
            </button>
          )}

          <div>
            <div className="lead__step">
              Étape {step} sur 4
            </div>
            <h2>
              {getStepTitle()}
            </h2>
          </div>

          {/* Progress bar */}
          <div className="lead__bar">
            <div
              style={{ width: `${(step / totalSteps) * 100}%` }}
            />
          </div>
        </div>

        {/* Form */}
        <form
          noValidate
          onSubmit={handleSubmit}
          onKeyDown={(e) => {
            if (e.key === 'Enter' && step < totalSteps && e.target instanceof HTMLInputElement) {
              e.preventDefault();
              handleNext();
            }
          }}
        >
          {/* Honeypot anti-bot field — hidden from real users */}
          <div className="absolute -left-[9999px] opacity-0 h-0 w-0 overflow-hidden" aria-hidden="true">
            <label htmlFor="website">Website</label>
            <input
              type="text"
              id="website"
              name="website"
              tabIndex={-1}
              autoComplete="off"
              value={formData.website || ''}
              onChange={(e) => updateField('website' as keyof FormData, e.target.value)}
            />
          </div>
          {/* Page attribution (S2.4) — sent with the lead, never shown */}
          <input type="hidden" name="pagePath" value={formData.pagePath || ''} readOnly />
          <input type="hidden" name="landingPath" value={formData.landingPath || ''} readOnly />
          <input type="hidden" name="intent" value={formData.intent || ''} readOnly />
          <div className="lead__body">
            {/* Step 1: Service Selection */}
            {step === 1 && (
              <div className="space-y-4 lead__in">
                <div className="lead__choices">
                  <button
                    type="button"
                    onClick={() => {
                      updateField('service', 'epaviste');
                      setStep(2);
                    }}
                    className={`lead__choice ${formData.service === 'epaviste' ? 'is-on' : ''}`}
                  >
                    <span className="lead__pic">
                      <Photo name="enlevement" sizes="(max-width: 639px) 200px, 280px" />
                      <span className="sr-only">1</span>
                    </span>
                    <div>
                      <h3>Enlèvement d&apos;Épave</h3>
                      <p>Service 100% gratuit&nbsp;&bull; Certificat VHU</p>
                    </div>
                    <ArrowRight size={22} weight="bold" />
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      updateField('service', 'rachat');
                      setStep(2);
                    }}
                    className={`lead__choice ${formData.service === 'rachat' ? 'is-on' : ''}`}
                  >
                    <span className="lead__pic">
                      <Photo name="cles" sizes="(max-width: 639px) 200px, 280px" />
                      <span className="sr-only">&euro;</span>
                    </span>
                    <div>
                      <h3>Rachat de Voiture</h3>
                      <p>Paiement cash immédiat&nbsp;&bull; Meilleur prix</p>
                    </div>
                    <ArrowRight size={22} weight="bold" />
                  </button>
                </div>
              </div>
            )}

            {/* Step 2: Vehicle */}
            {step === 2 && (
              <div className="space-y-4 lead__in">
                {/* Auto / Moto toggle */}
                <div className="space-y-2">
                  <span className="lead__label">Type de véhicule</span>
                  <div className="lead__opts lead__opts--2">
                    <button type="button" aria-pressed={formData.vehicleType === 'auto'} onClick={() => updateField('vehicleType', 'auto')}>
                      <Car size={20} weight="bold" /> Auto
                    </button>
                    <button type="button" aria-pressed={formData.vehicleType === 'moto'} onClick={() => updateField('vehicleType', 'moto')}>
                      <Motorcycle size={20} weight="bold" /> Moto
                    </button>
                  </div>
                </div>

                <div className="grid md:grid-cols-2 gap-4">
                  <SearchableSelect
                    label="Marque"
                    options={marqueNames}
                    fallback={marqueNames[marqueNames.length - 1]}
                    value={formData.marque}
                    onChange={(val) => updateField('marque', val)}
                    onPicked={() => setTimeout(() => modelRef.current?.open(hasKeyboard()), 0)}
                    placeholder="Rechercher une marque..."
                    error={errors.marque}
                  />
                  <SearchableSelect
                    ref={modelRef}
                    label="Modèle"
                    options={modelNames}
                    fallback="Autre modèle"
                    value={formData.modele}
                    onChange={(val) => updateField('modele', val)}
                    onPicked={() => { if (!formData.immatriculation && hasKeyboard()) plateRef.current?.focus(); }}
                    placeholder={formData.marque ? 'Rechercher un modèle...' : 'Choisir la marque d\'abord'}
                    error={errors.modele}
                    disabled={!formData.marque}
                  />
                </div>

                <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-2">
                  <label htmlFor={`${uid}-plate`} className="block text-sm font-semibold text-brand-navy">Immatriculation</label>
                  <input
                    ref={plateRef}
                    id={`${uid}-plate`}
                    type="text"
                    autoComplete="off"
                    autoCapitalize="characters"
                    autoCorrect="off"
                    spellCheck={false}
                    enterKeyHint="next"
                    aria-invalid={!!errors.immatriculation}
                    value={formData.immatriculation}
                    onChange={(e) => updateField('immatriculation', formatPlate(e.target.value))}
                    placeholder="AA-123-BB"
                    className="plate-input w-full h-12 px-4 rounded-xl text-brand-navy outline-none uppercase"
                  />
                  {errors.immatriculation && <p role="alert" className="text-xs text-brand-red font-semibold">{errors.immatriculation}</p>}
                </div>

                <div className="space-y-2">
                  <label htmlFor={`${uid}-km`} className="block text-sm font-semibold text-brand-navy">Kilométrage <span className="font-normal text-neutral-500">(facultatif)</span></label>
                  <div className="relative">
                    <input
                      id={`${uid}-km`}
                      type="text"
                      inputMode="numeric"
                      autoComplete="off"
                      enterKeyHint="next"
                      value={inThousands(formData.kilometrage)}
                      onChange={(e) => updateField('kilometrage', e.target.value.replace(/\D/g, '').replace(/^0+(?=\d)/, '').slice(0, 7))}
                      placeholder="185 000"
                      className="w-full h-12 pl-4 pr-12 rounded-xl border border-neutral-200 bg-white text-brand-navy outline-none placeholder:text-neutral-400"
                    />
                    <span aria-hidden="true" className="pointer-events-none absolute inset-y-0 right-4 flex items-center text-sm text-neutral-500">km</span>
                  </div>
                </div>
                </div>

                <div className="space-y-2" role="group" aria-label="État">
                  <span className="lead__label">État</span>
                  <div className="lead__opts" aria-invalid={!!errors.etat}>
                    {([['roulante', 'Roulante'], ['non-roulante', 'Non roulante'], ['accidentee', 'Accidentée']] as const).map(([key, text]) => (
                      <button key={key} type="button" aria-pressed={formData.etat === key} onClick={() => updateField('etat', key)}>
                        {text}
                      </button>
                    ))}
                  </div>
                  {errors.etat && <p role="alert" className="text-xs text-brand-red font-semibold">{errors.etat}</p>}
                </div>
              </div>
            )}

            {/* Step 3: Location */}
            {step === 3 && (
              <div className="space-y-4 lead__in">
                <PostalCodeSelect
                  value={formData.codePostal}
                  cityValue={formData.ville}
                  onSelect={(code, city) => {
                    setFormData(prev => ({ ...prev, codePostal: code, ville: city }));
                    if (errors.codePostal) {
                      setErrors(prev => ({ ...prev, codePostal: '' }));
                    }
                  }}
                  error={errors.codePostal}
                />

                <div className="space-y-2">
                  <span className="lead__label">Sous-sol / Parking difficile ?</span>
                  <div className="lead__opts lead__opts--2">
                    <button type="button" aria-pressed={formData.sousSol} onClick={() => updateField('sousSol', true)}>OUI</button>
                    <button type="button" aria-pressed={!formData.sousSol} onClick={() => updateField('sousSol', false)}>NON</button>
                  </div>
                </div>
              </div>
            )}

            {/* Step 4: Contact */}
            {step === 4 && (
              <div className="space-y-5 lead__in">
                <div className="space-y-2">
                  <label htmlFor={`${uid}-prenom`} className="block text-sm font-semibold text-brand-navy">Prénom</label>
                  <input
                    type="text"
                    id={`${uid}-prenom`}
                    name="given-name" autoComplete="given-name" autoCapitalize="words" enterKeyHint="next"
                    aria-invalid={!!errors.prenom}
                    value={formData.prenom}
                    onChange={(e) => updateField('prenom', e.target.value)}
                    placeholder="Votre prénom"
                    className="w-full h-12 px-4 rounded-xl border border-neutral-200 bg-white text-brand-navy focus:border-brand-red/40 focus:ring-2 focus:ring-brand-red/10 outline-none transition-all placeholder:text-neutral-400"
                  />
                  {errors.prenom && <p className="text-xs text-brand-red font-semibold">{errors.prenom}</p>}
                </div>

                <div className="space-y-2">
                  <label htmlFor={`${uid}-email`} className="block text-sm font-semibold text-brand-navy">Email</label>
                  <input
                    type="email"
                    inputMode="email"
                    id={`${uid}-email`}
                    name="email" autoComplete="email" autoCapitalize="none" spellCheck={false} enterKeyHint="next"
                    aria-invalid={!!errors.email}
                    value={formData.email}
                    onChange={(e) => updateField('email', e.target.value)}
                    placeholder="votre@email.com"
                    className="w-full h-12 px-4 rounded-xl border border-neutral-200 bg-white text-brand-navy focus:border-brand-red/40 focus:ring-2 focus:ring-brand-red/10 outline-none transition-all placeholder:text-neutral-400"
                  />
                  {errors.email && <p className="text-xs text-brand-red font-semibold">{errors.email}</p>}
                </div>

                <div className="space-y-2">
                  <label htmlFor={`${uid}-phone`} className="block text-sm font-semibold text-brand-navy">Téléphone</label>
                  <input
                    type="tel"
                    inputMode="tel"
                    id={`${uid}-phone`}
                    name="tel" autoComplete="tel" enterKeyHint="send"
                    aria-invalid={!!errors.phone}
                    value={inPairs(formData.phone)}
                    onChange={(e) => updateField('phone', phoneDigits(e.target.value))}
                    placeholder="06 12 34 56 78"
                    className="w-full h-12 px-4 rounded-xl border border-neutral-200 bg-white text-brand-navy focus:border-brand-red/40 focus:ring-2 focus:ring-brand-red/10 outline-none transition-all placeholder:text-neutral-400"
                  />
                  {errors.phone && <p className="text-xs text-brand-red font-semibold">{errors.phone}</p>}
                </div>

                <div className="pt-1 flex items-start gap-3">
                  <CheckCircle size={20} weight="fill" className="text-brand-red mt-0.5" />
                  <p className="text-sm text-neutral-600">
                    <strong className="text-brand-navy">Réponse immédiate garantie.</strong> Vos données restent confidentielles et ne sont jamais revendues.
                  </p>
                </div>
              </div>
            )}

          </div>

          {submitError && (
            <div className="mt-4 p-4 bg-red-50 border border-red-200 rounded-xl text-sm text-red-700">
              <p className="font-semibold mb-1">Erreur d&apos;envoi</p>
              <p>{submitError}</p>
              <a href="tel:+33602427345" className="inline-block mt-2 font-bold text-brand-red hover:underline">
                Appeler le 06 02 42 73 45
              </a>
            </div>
          )}

          <div className="lead__nav">
            {step > 1 && (
              <button
                type="button"
                onClick={handleBack}
                className="text-brand-navy"
                aria-label="Retour"
              >
                <ArrowLeft size={22} weight="bold" />
              </button>
            )}

            <button
              key={step === totalSteps ? 'send' : 'next'}
              type={step === totalSteps ? 'submit' : 'button'}
              onClick={step === totalSteps ? undefined : handleNext}
              disabled={isSubmitting}
              aria-busy={isSubmitting}
              className={`flex-1 ${isSubmitting ? 'bg-neutral-200 text-neutral-400 cursor-not-allowed pointer-events-none' : 'lead__go'
                }`}
            >
              {isSubmitting ? (
                <><span className="animate-spin inline-block w-4 h-4 border-2 border-neutral-400 border-t-transparent rounded-full" />{'Envoi en cours…'}</>
              ) : step === totalSteps ? 'Valider ma demande' : 'Continuer'}
              {!isSubmitting && <ArrowRight size={20} weight="bold" />}
            </button>
          </div>
        </form>
      </div>
    </div>
  );

  if (trigger === 'button') {
    return createPortal(formContent, document.body);
  }

  return formContent;
}
