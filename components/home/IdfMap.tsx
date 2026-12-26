'use client';

import { useState } from 'react';
import Link from 'next/link';
import { ArrowRight } from '@phosphor-icons/react';
import type { IdfCoverageDepartment } from '../IdfCoverage';
import ServiceToggle from '../map/ServiceToggle';
import { useMapNav, type Service } from '../map/nav';

/** Where each number sits on the map (viewBox units) — outlines: /cartes/ile-de-france.svg */
const VIEW = { x: -130, y: 0, w: 1130, h: 1000 };
const LENS = { x: 110, y: 760, r: 236 };
const ZOOM = 0.4;
const OUTER: Record<string, [number, number]> = { '77': [752, 444], '78': [195, 330], '91': [385, 530], '95': [361, 112] };
const INNER: Record<string, [number, number]> = { '75': [440, 480], '92': [152, 600], '93': [690, 320], '94': [660, 720] };
const lens = ([x, y]: [number, number]): [number, number] => [LENS.x + (x - 500) * ZOOM, LENS.y + (y - 500) * ZOOM];
const pct = ([x, y]: [number, number]) => ({ left: `${((x - VIEW.x) / VIEW.w) * 100}%`, top: `${((y - VIEW.y) / VIEW.h) * 100}%` });

/**
 * The 8 departments on their real outline; Paris and the inner suburbs are
 * magnified in the red sun. A click on the map opens the department's page for
 * the chosen service. On the homepage every department also stays in the HTML
 * and the number plates preview it; with `service` (inner pages) the plates
 * lead straight to the pages.
 */
export default function IdfMap({ departments, service }: { departments: Array<Pick<IdfCoverageDepartment, 'name' | 'code' | 'slug'> & { cityCount?: number }>; service?: Service }) {
  const [picked, setPicked] = useState<Service>(service ?? 'epaviste');
  const [chosen, setChosen] = useState(service ? '' : departments[0]?.code);
  const [over, setOver] = useState<string | null>(null);
  const { go, warm, going } = useMapNav();
  const active = over ?? chosen;
  const href = (code: string) => `/${picked}/${departments.find((d) => d.code === code)?.slug}`;
  const area = (code: string, id: string, transform?: string) => (
    <use
      key={id}
      href={`/cartes/ile-de-france.svg#${id}`}
      transform={transform}
      className={code === active || going === href(code) ? 'is-on' : ''}
      onClick={(e) => go(e, href(code))}
      onPointerEnter={() => { setOver(code); warm(href(code)); }}
      onPointerLeave={() => setOver(null)}
    />
  );
  return (
    <div className="idf">
      <div className="idf__map" aria-hidden="true">
        <svg viewBox={`${VIEW.x} ${VIEW.y} ${VIEW.w} ${VIEW.h}`}>
          <g className="idf__land">{Object.keys(OUTER).concat(Object.keys(INNER)).map((c) => area(c, `d${c}`))}</g>
          <circle className="idf__beam" cx={442} cy={281} r={104} />
          <circle className="idf__sun" cx={LENS.x} cy={LENS.y} r={LENS.r} />
          <g className="idf__near">
            {Object.keys(INNER).map((c) => area(c, `z${c}`, `translate(${LENS.x - 500 * ZOOM} ${LENS.y - 500 * ZOOM}) scale(${ZOOM})`))}
          </g>
        </svg>
        {Object.entries(OUTER).map(([c, p]) => <i key={c} data-code={c} style={pct(p)} />)}
        {Object.entries(INNER).map(([c, p]) => <i key={c} data-code={c} className={`is-near ${c === active ? 'is-on' : ''}`} style={pct(lens(p))} />)}
      </div>
      <div className="idf__side">
        <ServiceToggle value={picked} onChange={(to, e) => { if (!service) setPicked(to); else if (to !== service) go(e, `/${to}/ile-de-france`); }} />
        {service && <div className="pm__name" aria-hidden="true"><span data-name={departments.find((d) => d.code === active)?.name ?? 'Île-de-France'} /></div>}
        <div className="idf__plates" role="group" aria-label="Choisir un département">
          {departments.map((d) => (
            <button key={d.code} type="button" data-code={d.code} aria-label={`${d.name} (${d.code})`} aria-pressed={d.code === active} onClick={(e) => (service ? go(e, href(d.code)) : setChosen(d.code))} onPointerEnter={() => setOver(d.code)} onPointerLeave={() => setOver(null)} />
          ))}
        </div>
        {!service && <ul className="idf__cards">
          {departments.map((dept) => (
            <li key={dept.slug} className={dept.code === active ? 'is-on' : ''}>
              <span className="plate">{dept.code}</span>
              <h3>{dept.name}</h3>
              <p>{dept.cityCount} communes</p>
              <div>
                <Link href={`/epaviste/${dept.slug}`} className="hm-btn hm-btn--red">Épaviste {dept.name}<ArrowRight size={18} weight="bold" /></Link>
                <Link href={`/rachat-voiture/${dept.slug}`} className="hm-btn hm-btn--line">Rachat voiture {dept.name}<ArrowRight size={18} weight="bold" /></Link>
              </div>
            </li>
          ))}
        </ul>}
      </div>
    </div>
  );
}
