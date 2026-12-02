import { useState, type FormEvent } from 'react';
import { absUrl, FILES_TEXT, filesOf, license, NEED, nm, type Paper } from '../data/papers';
import type { MarkKey, Marks } from '../state';
import { Plate } from './Plate';

export function NeedBlock({ paper, narrow = false }: { paper: Paper; narrow?: boolean }) {
  const n = NEED[paper.id];
  return (
    <div className={`need ${narrow ? 'narrow' : ''}`}>
      <div><b>Parts cost</b><span>{n.cost}</span></div>
      <div><b>Main parts</b><span>{n.parts}</span></div>
      <div><b>Design files and code</b><span>{n.link ? <a href={n.link} target="_blank" rel="noopener">{n.linkLabel}</a> : FILES_TEXT[n.files]}</span></div>
      <div><b>Photos of the real thing</b><span><a href={absUrl(paper.arxiv)} target="_blank" rel="noopener">In the paper’s figures</a></span></div>
    </div>
  );
}

/** Says what was checked and what wasn't, so people know how far to trust the summary. */
function CheckBlock({ paper, confirmed }: { paper: Paper; confirmed: boolean }) {
  const f = filesOf(paper);
  return (
    <div className="need narrow">
      <div><b>License</b><span>{license(paper)}, read from the paper’s arXiv page</span></div>
      <div><b>Summary</b><span>Written from the paper’s abstract, in plain words</span></div>
      <div><b>Files</b><span>{f === 'yes' ? 'Link found in the paper’s full text' : f === 'none' ? 'Full text read; no link found' : 'Not checked yet'}</span></div>
      <div><b>Authors</b><span>{confirmed ? 'Confirmed by an author (you, in this prototype)' : 'Not confirmed by the authors yet'}</span></div>
      <div><b>Patents</b><span>Not checked</span></div>
    </div>
  );
}

const TOGGLES: [MarkKey, string, string][] = [['building', 'I’m building this', 'You’re building this'], ['following', 'Follow', 'Following'], ['wouldUse', 'I’d use this', 'You’d use this']];

export function DetailView({ paper, marks, reports, onBack, onToggle, onReport, onMakeReady }: {
  paper: Paper; marks: Marks; reports: string[];
  onBack: () => void; onToggle: (k: MarkKey, id: string) => void; onReport: (id: string, text: string) => void; onMakeReady: (id: string) => void;
}) {
  const [text, setText] = useState('');
  const submit = (e: FormEvent) => { e.preventDefault(); const v = text.trim(); if (!v) return; onReport(paper.id, v); setText(''); };
  const h2 = 'mb-2 font-display text-[22px] italic leading-[1.2] text-ink-2';
  const p = 'm-0 max-w-[64ch] text-[17px] leading-[27px]';
  const panel = 'grid content-start gap-3 border-t border-rule-strong pt-3.5';

  return (
    <>
      <button type="button" className="btn btn-ghost mb-5" onClick={onBack}>← All papers</button>
      <div className="grid items-start gap-10 min-[861px]:grid-cols-[minmax(0,1fr)_300px]">
        <article className="rounded-[2px] bg-paper shadow-[inset_0_0_0_1px_var(--rule),var(--sheet-shadow)]">
          <Plate paper={paper} w={300} h={160} salt="d" className="aspect-[300/160]" />
          <div className="grid gap-7 px-[22px] pb-7 pt-2 min-[861px]:px-10 min-[861px]:pb-10">
            <div>
              <h1 className="text-[clamp(28px,3.8vw,40px)] leading-[1.12]">{nm(paper)}</h1>
              <div className="museum mt-4">
                <div className="museum-row"><span>No. {paper.num}</span><span>{paper.field}</span></div>
                <h3 className="text-lg leading-[1.3]">{paper.title}</h3>
                <div className="museum-row"><span>{paper.year} · arXiv {paper.arxiv}</span><span>{license(paper)}</span></div>
              </div>
            </div>
            <section><h2 className={h2}>What already works</h2><p className={p}>{paper.poc}</p></section>
            <section><h2 className={h2}>The hard problem it tackles</h2><p className={p}>{paper.problem}</p></section>
            <section><h2 className={h2}>What you’ll need</h2><NeedBlock paper={paper} /></section>
            {paper.note && <section><h2 className={h2}>Before you start</h2><p className={p}>{paper.note}</p></section>}
            <section className="relative grid gap-2.5 border-t border-ink pt-5">
              <span className="hand -mb-2.5 -mt-1.5 -rotate-[4deg] justify-self-end">this part is yours</span>
              <h2 className="text-[28px] leading-[1.15]">How would you get this into people’s hands?</h2>
              <p className="m-0 max-w-[60ch] text-ink-2">Afterpaper doesn’t suggest a product or a plan. You decide who it’s for, what to build first and how it reaches them.</p>
            </section>
          </div>
        </article>

        <aside className="grid gap-7 min-[861px]:sticky min-[861px]:top-[120px]">
          <div className={panel}>
            <a className="btn btn-primary" href={absUrl(paper.arxiv)} target="_blank" rel="noopener">Read the paper</a>
            <div className="flex flex-wrap gap-2">
              {TOGGLES.map(([k, off, on]) => (
                <button key={k} type="button" className="btn btn-secondary btn-sm" aria-pressed={!!marks[k][paper.id]} onClick={() => onToggle(k, paper.id)}>
                  {marks[k][paper.id] ? on : off}
                </button>
              ))}
            </div>
            <span className="note">These show which papers people care about. That is what later partnerships and prizes will follow.</span>
          </div>
          <div className={panel}><h3 className="font-display text-[19px] italic leading-[1.2]">How we checked this</h3><CheckBlock paper={paper} confirmed={!!marks.confirmed[paper.id]} /></div>
          <div className={panel}>
            <h3 className="font-display text-[19px] italic leading-[1.2]">Spot a mistake?</h3>
            {reports.map((r, i) => <div key={i} className="grid grid-cols-[52px_1fr] gap-3 text-sm leading-[21px]"><span className="label">You</span><div>{r}</div></div>)}
            <form onSubmit={submit} className="flex flex-wrap items-center gap-2.5">
              <input type="text" value={text} onChange={e => setText(e.target.value)} placeholder="What did we get wrong?" aria-label="Describe the mistake" className="min-w-0 flex-1" />
              <button className="btn btn-secondary btn-sm">Report</button>
            </form>
          </div>
          <div className={panel}>
            <h3 className="font-display text-[19px] italic leading-[1.2]">The authors</h3>
            <div className="grid gap-1 text-sm leading-[21px]"><span>{paper.authors}</span><span className="label">Credit them in anything you build.</span></div>
            <button type="button" className="btn btn-ghost btn-sm justify-self-start" onClick={() => onMakeReady(paper.id)}>Are you an author? Make this AI-ready</button>
          </div>
        </aside>
      </div>
    </>
  );
}
