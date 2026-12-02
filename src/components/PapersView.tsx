import { useMemo } from 'react';
import { absUrl, FIELDS, filesCount, filesOf, NEED, nm, PAPERS, type Paper } from '../data/papers';
import type { Marks } from '../state';
import { PaperCard } from './PaperCard';

export interface Filters { field: string; filesOnly: boolean; q: string; }

function matches(p: Paper, q: string) {
  const t = q.trim().toLowerCase();
  if (!t) return true;
  return [nm(p), p.title, p.field, p.poc, p.problem, NEED[p.id].parts].join(' ').toLowerCase().includes(t);
}

const shortAuthors = (a: string) => { const list = a.split(','); return list.slice(0, 3).join(',') + (list.length > 3 ? ' et al.' : ''); };

export function PapersView({ filters, setFilters, marks, onOpen }: {
  filters: Filters; setFilters: (f: Filters) => void; marks: Marks; onOpen: (id: string) => void;
}) {
  const list = useMemo(
    () => PAPERS.filter(p => (filters.field === 'All' || p.field === filters.field) && (!filters.filesOnly || filesOf(p) === 'yes') && matches(p, filters.q)),
    [filters],
  );
  const plain = filters.field === 'All' && !filters.q.trim();

  return (
    <>
      <div className="mb-8 grid grid-cols-1 items-end gap-x-8 gap-y-4 min-[621px]:grid-cols-[minmax(0,1fr)_auto]">
        <div>
          <span className="label">{PAPERS.length} papers · all openly licensed · {filesCount} with published files</span>
          <h1 className="text-[clamp(36px,5.4vw,54px)] leading-[1.02] tracking-[-.015em]">Research that works in the lab. Build it for the world.</h1>
          <p className="mt-3 mb-0 max-w-[60ch] text-ink-2">Open research papers with a working prototype, each summed up in plain words and checked against the paper: what already works, the hard problem it tackles, and what you’d need to act on it.</p>
        </div>
        <span className="hand max-w-[320px] -rotate-3 justify-self-start text-left min-[621px]:justify-self-end min-[621px]:text-right">read. check. build.</span>
      </div>

      <div className="mb-8 flex flex-wrap items-baseline gap-x-[18px] gap-y-1.5 border-b border-rule pb-3.5">
        <span className="label mr-1">Field:</span>
        {FIELDS.map(f => (
          <button key={f} type="button" aria-pressed={filters.field === f} onClick={() => setFilters({ ...filters, field: f })}
            className="cursor-pointer border-0 bg-transparent p-0 font-display text-[15px] leading-[22px] text-ink-2 aria-pressed:text-ink aria-pressed:underline aria-pressed:decoration-marigold aria-pressed:decoration-2 aria-pressed:underline-offset-[5px]">
            {f}
          </button>
        ))}
        <label className="label inline-flex cursor-pointer items-center gap-2">
          <input type="checkbox" checked={filters.filesOnly} onChange={e => setFilters({ ...filters, filesOnly: e.target.checked })} className="size-[15px] accent-moss" />
          files published ({filesCount})
        </label>
        <input type="text" value={filters.q} onChange={e => setFilters({ ...filters, q: e.target.value })} placeholder="Search: water, robot, ESP32…" aria-label="Search papers"
          className="w-full !px-2.5 !py-1.5 !text-sm min-[861px]:ml-auto min-[861px]:w-60" />
      </div>

      <div className="grid grid-cols-1 gap-x-8 gap-y-9 min-[621px]:grid-cols-2 min-[961px]:grid-cols-3">
        {list.length
          ? list.map((p, i) => <PaperCard key={p.id} paper={p} feature={i === 0 && list.length > 3 && plain} marks={marks} onOpen={onOpen} />)
          : <p className="text-ink-2">No papers match. Clear the search or a filter to see more.</p>}
      </div>

      <section className="mt-14 grid gap-3 border-t border-rule-strong pt-5">
        <span className="label">Sources · every paper is real and openly licensed (CC BY or CC BY-SA) on arXiv</span>
        <ol className="m-0 grid max-w-[82ch] gap-1.5 pl-[22px] text-sm leading-[21px]">
          {PAPERS.map(p => <li key={p.id}><a href={absUrl(p.arxiv)} target="_blank" rel="noopener">{p.title}</a> — {shortAuthors(p.authors)}, {p.year}.</li>)}
        </ol>
        <span className="note">No author has been contacted yet. The license is the paper’s; design files can carry their own.</span>
      </section>
    </>
  );
}
