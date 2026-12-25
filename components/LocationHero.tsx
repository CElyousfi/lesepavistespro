import React from 'react';
import { HeroMedia, type PhotoName } from './Photo';

interface LocationHeroProps {
  children: React.ReactNode;
  accentColor?: 'red' | 'gold';
  photo?: PhotoName;
}

const LocationHero = ({ children, accentColor = 'red', photo }: LocationHeroProps) => (
  <section className="hero-photo">
    <HeroMedia name={photo ?? (accentColor === 'gold' ? 'cles' : 'pavillon')} />
    <div className="container mx-auto px-4">
      <div>{children}</div>
    </div>
  </section>
);

export default LocationHero;
