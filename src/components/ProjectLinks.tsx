import { ArrowRight } from 'lucide-react';
import { projects } from '../utils/projects';

export default function ProjectLinks() {
  return (
    <section className="bg-white py-12 sm:py-16">
      <div className="mx-auto max-w-7xl px-5 sm:px-8">
        <div className="mb-8 flex flex-wrap items-end justify-between gap-5">
          <div>
            <p className="mb-2 text-xs font-bold uppercase tracking-widest text-brand-green-800">Étude · Installation · Maintenance</p>
            <h2 className="text-3xl font-bold tracking-tight text-brand-green-900 sm:text-4xl">Quel site souhaitez-vous sécuriser ?</h2>
            <p className="mt-3 max-w-2xl text-slate-600">Choisissez votre type de bâtiment pour préparer un devis avec notre équipe à Abidjan.</p>
          </div>
          <a href="/catalog" className="flex items-center gap-2 font-semibold text-brand-green-900 underline underline-offset-4">Je connais ma référence <ArrowRight size={17} /></a>
        </div>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {projects.map(({ id, icon: Icon, label, summary }) => (
            <a key={id} href={'/solutions/' + id} className="group flex gap-4 rounded-2xl border border-brand-green-200 bg-brand-green-50/60 p-5 transition-colors hover:border-brand-green-700 hover:bg-brand-green-50">
              <Icon size={25} className="shrink-0 text-brand-green-800" />
              <div className="flex-1">
                <h3 className="flex items-center justify-between gap-2 font-bold text-brand-green-900">{label}<ArrowRight size={17} className="shrink-0" /></h3>
                <p className="mt-2 text-sm leading-6 text-slate-600">{summary}</p>
              </div>
            </a>
          ))}
        </div>
      </div>
    </section>
  );
}
