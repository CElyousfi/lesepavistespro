import { fr } from '@/lib/typo';
import type { Metadata } from 'next';
import { HeroMedia } from '@/components/Photo';
import Link from 'next/link';
import Image from 'next/image';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import FloatingWhatsApp from '@/components/FloatingWhatsApp';
import { ArrowRight } from '@phosphor-icons/react/dist/ssr';
import { blogPosts } from '@/lib/blog-data';
import BlogAnimations from './BlogAnimations';
import { getBreadcrumbSchema } from '@/lib/schema';
import VHUCertification from '@/components/VHUCertification';

export const metadata: Metadata = {
  title: "Blog épaviste : conseils et démarches",
  description: "Découvrez nos articles sur l'enlèvement d'épave, le rachat de voiture, les démarches VHU et conseils pour vendre votre véhicule en France.",
  keywords: [
    "blog épaviste",
    "conseils enlèvement épave",
    "actualités VHU",
    "rachat voiture conseils",
    "démarches épave",
    "certificat destruction",
    "vendre voiture HS",
  ],
  openGraph: {
    title: "Blog épaviste : conseils et démarches | Les Épavistes Pro",
    description: "Tous nos conseils et actualités sur l'enlèvement d'épave et le rachat de voiture en France",
    type: "website",
  },
  alternates: {
    canonical: "https://www.lesepavistespro.fr/blog",
  },
};

export default function BlogPage() {
  const breadcrumbSchema = getBreadcrumbSchema([
    { name: 'Accueil', url: 'https://www.lesepavistespro.fr' },
    { name: 'Blog', url: 'https://www.lesepavistespro.fr/blog' },
  ]);

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbSchema) }}
      />
      <BlogAnimations />
      <Header />

      <main className="bg-white min-h-screen">
        {/* Hero Section */}
        <section className="hero-photo hero-photo--short">
        <HeroMedia name="signature" />
          <div className="container mx-auto px-4 relative z-10">
            <div className="max-w-4xl mx-auto text-center">
              <span className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-brand-navy/[0.05] border border-brand-navy/[0.08] text-sm font-medium text-brand-navy/70 mb-8">
                Actualités &amp; Conseils
              </span>
              <h1 className="text-4xl md:text-5xl lg:text-7xl font-bold mb-6 leading-tight tracking-tight text-brand-navy">
                Blog Épaviste Pro
              </h1>
              <p className="text-lg text-neutral-600 leading-relaxed max-w-2xl mx-auto">
                Tout savoir sur l&apos;enlèvement d&apos;épave, le rachat de voiture et les démarches VHU en France.
              </p>
            </div>
          </div>
        </section>

        {/* Blog Posts Grid */}
        <section className="py-16 md:py-20">
          <div className="container mx-auto px-4">
            <div className="max-w-7xl mx-auto">
              <div className="posts">
                {blogPosts.map((post) => (
                  <Link key={post.slug} href={`/blog/${post.slug}`} className="post">
                    <div className="post__img">
                      <Image
                        src={post.image}
                        alt={post.title}
                        width={640}
                        height={640}
                        sizes="(max-width: 1023px) 100vw, 34vw"
                      />
                    </div>
                    <div className="post__meta">
                      <strong>{post.category}</strong>
                      <span>{post.readTime}</span>
                      <span>{new Date(post.date).toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric' })}</span>
                    </div>
                    <div className="post__text">
                      <h2>{fr(post.title)}</h2>
                      <p>{fr(post.excerpt)}</p>
                      <div className="post__more">
                        <span>Lire l&apos;article</span>
                        <ArrowRight size={18} weight="bold" />
                      </div>
                    </div>
                  </Link>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* CTA Section */}
        <section className="py-24 bg-brand-surface border-t border-neutral-200">
          <div className="container mx-auto px-4">
            <div className="max-w-6xl mx-auto">
              <h2 className="text-3xl md:text-5xl font-bold text-brand-navy mb-6 tracking-tight">
                Besoin d&apos;un enlèvement d&apos;épave ?
              </h2>
              <p className="text-lg text-neutral-600 mb-10 max-w-2xl">
                Service gratuit, rapide et professionnel partout en France. Obtenez votre certificat de destruction immédiatement.
              </p>
              <div className="flex flex-col sm:flex-row items-center gap-3">
                <a
                  href="tel:+33602427345"
                  className="inline-flex items-center justify-center gap-3 bg-brand-red text-white px-8 py-4 rounded-xl font-semibold text-base hover:bg-brand-red/90 transition-all w-full sm:w-auto"
                >
                  <span>06 02 42 73 45</span>
                </a>
                <Link
                  href="/epaviste"
                  className="inline-flex items-center justify-center gap-3 bg-white border-2 border-brand-navy text-brand-navy hover:bg-brand-navy hover:text-white px-8 py-4 rounded-xl font-semibold text-base transition-all w-full sm:w-auto"
                >
                  En savoir plus
                </Link>
              </div>
            </div>
          </div>
        </section>
      </main>

      <VHUCertification />
      <Footer />
      <FloatingWhatsApp />
    </>
  );
}
