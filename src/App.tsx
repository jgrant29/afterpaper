import { useCallback, useEffect, useRef, useState } from 'react';
import { NEED, PAPERS } from './data/papers';
import { bigBloom, logoSVG } from './lib/draw';
import type { Draft, MarkKey, Marks, View } from './state';
import { Svg } from './components/Plate';
import { PapersView, type Filters } from './components/PapersView';
import { DetailView } from './components/DetailView';
import { ResearchersView } from './components/ResearchersView';

const LOGO = logoSVG();
const BLOOM = bigBloom();
const TABS: [View, string][] = [['papers', 'Papers'], ['researchers', 'For researchers']];

const draftFor = (id: string): Draft => { const s = PAPERS.find(x => x.id === id)!; return { id, poc: s.poc, problem: s.problem, files: NEED[id].link || '' }; };

/** Routes: #papers, #researchers, #paper/<id>. */
function readHash(): { view: View; spec: string | null } {
  const h = decodeURIComponent(location.hash.slice(1));
  if (h.startsWith('paper/') && PAPERS.some(p => p.id === h.slice(6))) return { view: 'detail', spec: h.slice(6) };
  if (h === 'researchers') return { view: 'researchers', spec: null };
  return { view: 'papers', spec: null };
}

export default function App() {
  const [{ view, spec }, setRoute] = useState(readHash);
  const [filters, setFilters] = useState<Filters>({ field: 'All', filesOnly: false, q: '' });
  const [marks, setMarks] = useState<Marks>({ following: {}, wouldUse: {}, building: {}, confirmed: {} });
  const [reports, setReports] = useState<Record<string, string[]>>({});
  const [draft, setDraft] = useState<Draft>(() => draftFor(PAPERS[0].id));
  const [toast, setToast] = useState('');
  const [dark, setDark] = useState(() => matchMedia('(prefers-color-scheme: dark)').matches);
  const timer = useRef<number>(0);

  const say = useCallback((m: string) => { setToast(m); clearTimeout(timer.current); timer.current = window.setTimeout(() => setToast(''), 2400); }, []);
  const go = useCallback((v: View, id: string | null = null) => {
    const hash = v === 'detail' && id ? `paper/${id}` : v;
    if (location.hash.slice(1) !== hash) history.pushState(null, '', `#${hash}`);
    setRoute({ view: v, spec: id }); window.scrollTo({ top: 0 });
  }, []);

  useEffect(() => { const on = () => { setRoute(readHash()); window.scrollTo({ top: 0 }); }; addEventListener('popstate', on); return () => removeEventListener('popstate', on); }, []);
  useEffect(() => { document.documentElement.dataset.theme = dark ? 'dark' : 'light'; }, [dark]);
  // Shown inside a portfolio viewer, Esc asks the page around it to close the viewer.
  useEffect(() => {
    if (window.parent === window) return;
    const on = (e: KeyboardEvent) => { if (e.key === 'Escape') window.parent.postMessage('close-viewer', '*'); };
    addEventListener('keydown', on); return () => removeEventListener('keydown', on);
  }, []);

  const toggle = (k: MarkKey, id: string) => {
    const on = !marks[k][id];
    setMarks({ ...marks, [k]: { ...marks[k], [id]: on } });
    say(on ? { building: 'Marked. Tell us how it goes.', following: 'Following', wouldUse: 'Noted' }[k] : 'Removed');
  };
  const copy = (t: string) => { navigator.clipboard?.writeText(t).then(() => say('Copied'), () => say('Couldn’t copy. Select the text instead.')); };
  const paper = spec ? PAPERS.find(p => p.id === spec) : undefined;
  const current = view === 'detail' ? 'papers' : view;

  return (
    <>
      <div className="pointer-events-none fixed -right-[120px] -top-20 z-0 h-[320px] w-[380px] opacity-55 min-[621px]:h-[520px] min-[621px]:w-[620px]"><Svg html={BLOOM} className="block size-full [&>svg]:size-full" /></div>
      <header className="sticky top-0 z-20 border-b border-rule bg-paper">
        <div className="mx-auto flex max-w-[1140px] flex-wrap items-center gap-x-7 gap-y-2.5 px-4 pt-3.5">
          <button type="button" onClick={() => go('papers')} aria-label="Afterpaper, go to start" className="flex cursor-pointer items-end gap-2 border-0 bg-transparent p-0 font-display text-[30px] italic leading-none text-ink">
            <Svg html={LOGO} className="-mb-1 inline-flex size-9 [&>svg]:size-full" />Afterpaper
          </button>
          <span className="flex-1" />
          <button type="button" onClick={() => setDark(!dark)} className="cursor-pointer border-0 bg-transparent p-1 font-type text-[13px] leading-[18px] text-ink-2 underline decoration-rule-strong underline-offset-[3px]">{dark ? 'Light' : 'Dark'}</button>
          <nav aria-label="Sections" className="flex w-full gap-6 overflow-x-auto">
            {TABS.map(([id, name]) => (
              <button key={id} type="button" onClick={() => go(id)} aria-current={current === id ? 'page' : undefined}
                className="cursor-pointer whitespace-nowrap border-0 border-b-2 border-transparent bg-transparent pb-3 pt-2.5 font-sans text-[15px] font-medium leading-5 text-ink-2 aria-[current=page]:border-marigold aria-[current=page]:text-ink">
                {name}
              </button>
            ))}
          </nav>
        </div>
      </header>

      <div className="relative z-[1] mx-auto max-w-[1140px] px-4">
        <main className="pt-10">
          {view === 'papers' && <PapersView filters={filters} setFilters={setFilters} marks={marks} onOpen={id => go('detail', id)} />}
          {view === 'detail' && paper && (
            <DetailView paper={paper} marks={marks} reports={reports[paper.id] || []} onBack={() => go('papers')} onToggle={toggle}
              onReport={(id, t) => { setReports({ ...reports, [id]: [...(reports[id] || []), t] }); say('Thanks. A reviewer will check it.'); }}
              onMakeReady={id => { setDraft(draftFor(id)); go('researchers'); }} />
          )}
          {view === 'researchers' && (
            <ResearchersView draft={draft} setDraft={setDraft} choosePaper={id => setDraft(draftFor(id))}
              confirmed={!!marks.confirmed[draft.id]} onCopy={copy}
              setConfirmed={v => { setMarks({ ...marks, confirmed: { ...marks.confirmed, [draft.id]: v } }); say(v ? 'Marked as author-confirmed' : 'Confirmation removed'); }} />
          )}
        </main>
        <footer className="mb-14 mt-16 flex flex-wrap items-baseline gap-x-6 gap-y-2 border-t border-rule-strong pt-4">
          <span className="label">Later, once people are using this: partnerships and prizes on the papers they follow most.</span>
          <span className="label ml-auto">Prototype. No author has been contacted.</span>
        </footer>
      </div>
      {toast && <div role="status" className="fixed bottom-6 left-1/2 z-40 -translate-x-1/2 rounded-[3px] bg-ink px-[18px] py-2.5 font-type text-[13px] leading-[18px] text-paper">{toast}</div>}
    </>
  );
}
