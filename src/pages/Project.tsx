import { useState } from 'react';
import { ArrowRight, Check, MessageCircle } from 'lucide-react';
import { findProject, projects } from '../utils/projects';
import { whatsapp } from '../utils/contact';
import ProjectLinks from '../components/ProjectLinks';

export default function Project({ id, onQuote }: { id: string | null; onQuote: (text: string) => void }) {
  const project = findProject(id);
  const [step, setStep] = useState(1);
  const [town, setTown] = useState('');
  const [needs, setNeeds] = useState<string[]>([]);
  const [size, setSize] = useState('');
  const [install, setInstall] = useState('Fourniture et installation');
  const [details, setDetails] = useState('');
  const [remote, setRemote] = useState('À définir');
  const [retention, setRetention] = useState('À définir');
  const [cameras, setCameras] = useState('');
  const [bitrate, setBitrate] = useState('');
  if (!project) return <ProjectLinks />;

  const video = needs.some(n => /vidéo(?!phone)|caméra/i.test(n));
  const days = Number.parseInt(retention, 10);
  // Decimal TB for constant average bitrate, continuous recording, before redundancy.
  const tb = Number(cameras) * Number(bitrate) * 86400 * days / 8e6;
  const volume = video && tb > 0 && Number.isFinite(tb)
    ? 'Vidéo continue, ' + cameras + ' caméra(s) à ' + bitrate + ' Mbit/s chacune, environ ' +
      tb.toLocaleString('fr-FR', { maximumSignificantDigits: 3 }) + ' To bruts sur ' + retention + ', hors marge et redondance.'
    : '';
  const message = [
    'Bonjour Secunologie, je souhaite un devis pour ce projet.',
    project.label + ' • ' + town.trim(),
    needs.length ? needs.join(', ') : 'Besoin à préciser avec un technicien',
    size && project.size + ' — ' + size,
    install,
    video && 'Consultation à distance — ' + remote + '. Conservation — ' + retention + '.',
    volume, details.trim(),
  ].filter(Boolean).join('\n');
  const field = 'mt-2 block w-full rounded-lg border border-slate-300 bg-white p-3 text-base font-normal text-slate-900';
  const action = 'inline-flex items-center justify-center gap-2 rounded-lg bg-brand-green-800 px-5 py-3 font-semibold text-white hover:bg-brand-green-900';
  const changeStep = (next: number) => {
    setStep(next);
    document.getElementById('project-form')?.scrollIntoView({ block: 'start' });
  };

  return (
    <div className="bg-brand-green-50 px-4 py-10 sm:px-8 lg:py-16">
      <div className="mx-auto grid max-w-6xl gap-8 lg:grid-cols-[4fr_5fr] lg:gap-16">
        <section className="text-brand-green-900">
          <a className="mb-4 inline-block text-sm font-semibold underline" href="/devis">Tous les projets</a>
          <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">{project.title}</h1>
          <p className="my-4 text-lg">{project.summary}</p>
          <details className="mb-6 rounded-xl bg-white/80 p-4" open={window.innerWidth >= 1024}>
            <summary className="cursor-pointer font-bold">Les points à vérifier lors de la visite</summary>
            <ul className="mt-4 space-y-4 text-sm leading-6 text-slate-700">{project.checks.map(c => (
              <li key={c} className="flex gap-3"><Check size={17} className="shrink-0 text-brand-green-800" />{c}</li>
            ))}</ul>
          </details>
          <a href={'/catalog?q=' + encodeURIComponent(project.search)} className="font-semibold underline">Voir les équipements associés</a>
        </section>
        <form id="project-form" className="min-w-0 scroll-mt-20 rounded-2xl bg-white p-5 text-slate-800 shadow-sm sm:p-8"
          onSubmit={e => { e.preventDefault(); if (step < 3) changeStep(step + 1); else onQuote(message); }}>
          <div className="mb-5 flex items-center justify-between gap-2 text-sm font-semibold text-brand-green-800">
            Devis gratuit <span>Étape {step} sur 3</span>
          </div>
          <div className="mb-6 flex gap-2" aria-hidden="true">{[1,2,3].map(i => <div key={i} className={'h-1 flex-1 rounded-full ' + (step >= i ? 'bg-brand-green-800' : 'bg-gray-100')} />)}</div>
          {step === 1 && <div className="space-y-5">
            <h2 className="text-xl font-bold">Votre site</h2>
            <label className="block font-semibold">Type de site
              <select className={field} value={project.id} onChange={e => window.location.assign('/solutions/' + e.target.value)}>
                {projects.map(p => <option key={p.id} value={p.id}>{p.label}</option>)}
              </select>
            </label>
            <label className="block font-semibold">Commune ou ville *
              <input required pattern=".*\S.*" maxLength={80} className={field} value={town} onChange={e => setTown(e.target.value)} placeholder="Ex. Cocody" autoComplete="address-level2" />
            </label>
            <label className="block font-semibold">{project.size}
              <input className={field} type="number" min="1" placeholder="Facultatif" value={size} onChange={e => setSize(e.target.value)} />
            </label>
          </div>}
          {step === 2 && <div className="space-y-4">
            <fieldset className="space-y-2">
              <legend className="mb-2 text-xl font-bold">Vos besoins</legend>
              {project.options.map(option => <label key={option} className="flex items-center gap-3 rounded-lg border p-3">
                <input type="checkbox" className="h-5 w-5 accent-brand-green-800" checked={needs.includes(option)}
                  onChange={e => setNeeds(e.target.checked ? [...needs, option] : needs.filter(n => n !== option))} />{option}
              </label>)}
            </fieldset>
            <label className="block font-semibold">Prestation
              <select className={field} value={install} onChange={e => setInstall(e.target.value)}>
                <option>Fourniture et installation</option><option>Matériel seul</option><option>Modernisation de l’existant</option><option>Maintenance</option>
              </select>
            </label>
            {video && <>
              <label className="block font-semibold">Consultation à distance
                <select className={field} value={remote} onChange={e => setRemote(e.target.value)}><option>À définir</option><option>Oui</option><option>Non</option></select>
              </label>
              <label className="block font-semibold">Conservation des images
                <select className={field} value={retention} onChange={e => setRetention(e.target.value)}>
                  <option>À définir</option>{[7,14,30,60,90].map(n => <option key={n}>{n} jours</option>)}
                </select>
              </label>
              {days > 0 && <details className="rounded-lg bg-brand-green-50 p-4">
                <summary className="cursor-pointer font-semibold">Estimer le stockage vidéo</summary>
                <label className="mt-3 block">Nombre de caméras<input className={field} type="number" min="1" value={cameras} onChange={e => setCameras(e.target.value)} /></label>
                <label className="mt-3 block">Débit moyen par caméra (Mbit/s)<input type="number" step="any" min="0.01" className={field} value={bitrate} onChange={e => setBitrate(e.target.value)} /></label>
                <p role="status" className="mt-3 text-sm">{volume || 'Renseignez le débit de vos caméras si vous le connaissez.'}</p>
              </details>}
            </>}
            <label className="block font-semibold">Autres précisions
              <textarea className={field} rows={3} maxLength={450} value={details} onChange={e => setDetails(e.target.value)} placeholder="Équipements déjà installés, date de visite souhaitée…" />
            </label>
          </div>}
          {step === 3 && <>
            <h2 className="text-xl font-bold">Vérifiez votre demande</h2>
            <p className="my-4 whitespace-pre-line break-words rounded-xl bg-brand-green-50 p-4 leading-7">{message}</p>
            <p className="mb-4 text-sm text-slate-600">Le technicien confirmera les matériels compatibles et le tarif. Choisissez comment transmettre votre demande.</p>
            <a className={action + ' w-full'} href={whatsapp(message)} target="_blank" rel="noopener noreferrer"><MessageCircle size={18} />Continuer sur WhatsApp</a>
          </>}
          <div className="mt-6 flex flex-wrap items-center justify-between gap-3">
            {step > 1 && <button type="button" onClick={() => changeStep(step - 1)} className="p-2 font-semibold underline">Retour</button>}
            <button type="submit" className={step === 3 ? 'font-bold text-brand-green-900 underline' : action + ' ml-auto'}>
              {step === 3 ? 'Utiliser le formulaire' : 'Continuer'}{step !== 3 && <ArrowRight size={18} />}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
