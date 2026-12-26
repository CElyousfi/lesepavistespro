import { getIdfDepartments } from '@/lib/idf-cities';
import IdfMap from '../home/IdfMap';
import type { Service } from './nav';

/** Île-de-France on the inner pages: each department leads to its page. */
export default function IdfNav({ service }: { service: Service }) {
  return (
    <section className="pm">
      <div className="hm-wrap">
        <IdfMap service={service} departments={getIdfDepartments().map(({ name, code, slug }) => ({ name, code, slug }))} />
      </div>
    </section>
  );
}
