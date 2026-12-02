import { absUrl, license, nm, PAPERS } from '../data/papers';
import type { Draft } from '../state';

/** The three things an author takes away: a build card, a schema.org summary and a provenance line. */
export function buildKit(d: Draft, confirmed: boolean) {
  const s = PAPERS.find(x => x.id === d.id)!;
  const id = `Afterpaper No. ${s.num}`;
  const card = `BUILD CARD · ${id}\n${s.title}\n\nWhat already works: ${d.poc}\n\nThe hard problem it tackles: ${d.problem}\n\nDesign files and code: ${d.files || 'not published yet'}\nLicense: ${license(s)}\nCheck this card: afterpaper.example/paper/${s.num}`;
  const meta = JSON.stringify({
    '@context': 'https://schema.org', '@type': 'ScholarlyArticle', name: s.title,
    author: s.authors.split(',').map(n => ({ '@type': 'Person', name: n.trim() })), datePublished: String(s.year),
    url: absUrl(s.arxiv), license: license(s), identifier: id,
    additionalProperty: [
      { '@type': 'PropertyValue', name: 'whatAlreadyWorks', value: d.poc },
      { '@type': 'PropertyValue', name: 'hardProblem', value: d.problem },
      { '@type': 'PropertyValue', name: 'designFiles', value: d.files || 'not published' },
      { '@type': 'PropertyValue', name: 'confirmedByAuthor', value: confirmed },
    ],
  }, null, 2);
  const mark = `${id} · summary ${confirmed ? 'confirmed by an author' : 'not yet confirmed by an author'} · ${license(s)}`;
  return { card, meta, mark };
}

function KitOutput({ title, where, text, onCopy }: { title: string; where: string; text: string; onCopy: (t: string) => void }) {
  return (
    <div className="grid content-start gap-3 border-t border-rule-strong pt-3.5">
      <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1.5">
        <h3 className="font-display text-[19px] italic leading-[1.2]">{title}</h3>
        <button type="button" className="btn btn-secondary btn-sm" onClick={() => onCopy(text)}>Copy</button>
      </div>
      <span className="note">{where}</span>
      <pre tabIndex={0} className="m-0 max-h-[260px] overflow-auto whitespace-pre-wrap break-words border border-rule bg-paper-2 p-3 font-type text-[12.5px] leading-[19px] text-ink [overflow-wrap:anywhere]">{text}</pre>
    </div>
  );
}

export function ResearchersView({ draft, setDraft, choosePaper, confirmed, setConfirmed, onCopy }: {
  draft: Draft; setDraft: (d: Draft) => void; choosePaper: (id: string) => void;
  confirmed: boolean; setConfirmed: (v: boolean) => void; onCopy: (t: string) => void;
}) {
  const s = PAPERS.find(x => x.id === draft.id)!;
  const kit = buildKit(draft, confirmed);
  const label = 'label';
  const area = 'min-h-[120px] w-full resize-y !text-[15px] !leading-[23px]';

  return (
    <>
      <div className="mb-8 grid grid-cols-1 items-end gap-x-8 gap-y-4 min-[621px]:grid-cols-[minmax(0,1fr)_auto]">
        <div>
          <span className="label">For authors of listed papers</span>
          <h1 className="text-[clamp(36px,5.4vw,54px)] leading-[1.02] tracking-[-.015em]">Make your paper AI-ready.</h1>
          <p className="mt-3 mb-0 max-w-[60ch] text-ink-2">More and more people find research through AI tools, and those tools often get papers wrong. Check our summary of your work, fix what’s off, and take away three things to add to your paper or project so people and AI both read it right.</p>
        </div>
        <span className="hand max-w-[320px] -rotate-3 justify-self-start min-[621px]:justify-self-end min-[621px]:text-right">visible on purpose</span>
      </div>

      <div className="grid items-start gap-10 min-[861px]:grid-cols-2">
        <div className="grid min-w-0 content-start gap-9">
          <section>
            <h2 className="mb-2 font-display text-[22px] italic leading-[1.2] text-ink-2">Your paper</h2>
            <div className="grid gap-2">
              <label className={label} htmlFor="rsPaper">Paper</label>
              <select id="rsPaper" className="w-full" value={draft.id} onChange={e => choosePaper(e.target.value)}>
                {PAPERS.map(x => <option key={x.id} value={x.id}>{nm(x)}</option>)}
              </select>
              <span className="label">{s.title}</span>
              <label className={label} htmlFor="rsPoc">What already works</label>
              <textarea id="rsPoc" className={area} value={draft.poc} onChange={e => setDraft({ ...draft, poc: e.target.value })} />
              <label className={label} htmlFor="rsProblem">The hard problem it tackles</label>
              <textarea id="rsProblem" className={area} value={draft.problem} onChange={e => setDraft({ ...draft, problem: e.target.value })} />
              <label className={label} htmlFor="rsFiles">Link to design files or code</label>
              <input id="rsFiles" type="text" className="w-full" value={draft.files} onChange={e => setDraft({ ...draft, files: e.target.value })} placeholder="Paste a link, or leave empty if not published" />
              <label className="label mt-2 inline-flex cursor-pointer items-center gap-2 !text-ink">
                <input type="checkbox" className="size-4 accent-moss" checked={confirmed} onChange={e => setConfirmed(e.target.checked)} />
                I’m an author of this paper and this summary is accurate
              </label>
              <span className="note">In the real product we’d verify you by your institutional email. Here the box is enough.</span>
            </div>
          </section>
          <section>
            <h2 className="mb-2 font-display text-[22px] italic leading-[1.2] text-ink-2">Why visible, not hidden</h2>
            <p className="m-0 max-w-[64ch] text-[17px] leading-[27px]">We don’t make white or hidden text. In 2025, papers with hidden instructions for AI reviewers were reported in the press and widely criticized, so hidden text of any kind now invites suspicion. Everything in this kit is in plain sight, so it helps your paper and can’t be mistaken for a trick.</p>
          </section>
        </div>
        <aside className="grid gap-5">
          <KitOutput title="1. Build card" where="Readable by people and AI alike. Paste it into your README, project page or an appendix." text={kit.card} onCopy={onCopy} />
          <KitOutput title="2. Machine-readable summary" where="For AI tools and search engines. Add it to your project page, or keep it as a file beside your code." text={kit.meta} onCopy={onCopy} />
          <KitOutput title="3. Provenance line" where="A visible mark that ties the paper to its checked listing. Put it in a footer or on the first page." text={kit.mark} onCopy={onCopy} />
        </aside>
      </div>
    </>
  );
}
