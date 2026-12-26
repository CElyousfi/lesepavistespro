'use client';

import type { Service } from './nav';

/** Which of the two services the map leads to. Labels are drawn from data-label. */
export default function ServiceToggle({ value, onChange }: { value: Service; onChange: (s: Service, e: React.MouseEvent) => void }) {
  return (
    <div className="svc" role="group" aria-label="Service">
      <button type="button" data-label="Épaviste" aria-label="Épaviste" aria-pressed={value === 'epaviste'} onClick={(e) => onChange('epaviste', e)} />
      <button type="button" data-label="Rachat voiture" aria-label="Rachat voiture" aria-pressed={value === 'rachat-voiture'} onClick={(e) => onChange('rachat-voiture', e)} />
    </div>
  );
}
