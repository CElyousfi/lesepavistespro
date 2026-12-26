import Image from 'next/image';

/**
 * Site photography. Decorative on purpose (empty alt): the pages' text is
 * unchanged and the pictures illustrate it, they do not document real jobs.
 */
export const PHOTOS = {
  paris: { src: '/photos/paris-depanneuse.webp', focus: '72% 60%' },
  pavillon: { src: '/photos/banlieue-depanneuse.webp', focus: '72% 60%' },
  parking: { src: '/photos/sous-sol.webp', focus: '97% 60%' },
  route: { src: '/photos/route-depart.webp', focus: '74% 60%' },
  cles: { src: '/photos/remise-cle.webp', focus: '50% 40%' },
  signature: { src: '/photos/signature-dossier.webp', focus: '78% 60%' },
  vhu: { src: '/photos/parc-vhu.webp', focus: '62% 45%' },
  enlevement: { src: '/photos/service-enlevement.webp', focus: '50% 60%' },
  rachat: { src: '/photos/service-rachat.webp', focus: '50% 60%' },
  appel: { src: '/photos/panne-appel.webp', focus: '55% 45%' },
} as const;

export type PhotoName = keyof typeof PHOTOS;

export function Photo({ name, sizes, priority = false, className = '' }: { name: PhotoName; sizes: string; priority?: boolean; className?: string }) {
  const p = PHOTOS[name];
  return (
    <Image src={p.src} alt="" fill sizes={sizes} priority={priority} fetchPriority={priority ? 'high' : undefined} className={`object-cover ${className}`} style={{ objectPosition: p.focus }} />
  );
}

/** The photograph of a `.hero-photo` section, framed by the red sun. */
export function HeroMedia({ name }: { name: PhotoName }) {
  return (
    <div className="hero-photo__media" aria-hidden="true">
      <div className="hero-photo__lens">
        <Photo name={name} sizes="(max-width: 1023px) 150vw, 84vw" priority />
      </div>
    </div>
  );
}

/** Sticky picture beside a long text (`.with-aside`). */
export function AsidePhoto({ name }: { name: PhotoName }) {
  return (
    <div className="aside-photo" aria-hidden="true">
      <Photo name={name} sizes="(max-width: 1023px) 120vw, 80vw" />
    </div>
  );
}

/** Hero picture for a department: Paris, inner suburbs, or open road. */
export function photoForDepartment(code: string | undefined, isRachat = false): PhotoName {
  if (isRachat) return 'cles';
  if (code === '75') return 'paris';
  if (code && ['77', '78', '91', '92', '93', '94', '95'].includes(code)) return 'pavillon';
  return 'route';
}
