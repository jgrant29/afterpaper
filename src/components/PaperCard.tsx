import { FILES_TAG, filesOf, nm, type Paper } from '../data/papers';
import type { Marks } from '../state';
import { Plate } from './Plate';

const firstSentence = (t: string) => t.split('. ')[0] + '.';

/** A herbarium sheet: the drawing, a typed museum label, and the two plain-language lines. */
export function PaperCard({ paper, feature, marks, onOpen }: { paper: Paper; feature: boolean; marks: Marks; onOpen: (id: string) => void }) {
  const [tagClass, tagText] = FILES_TAG[filesOf(paper)];
  return (
    <button
      type="button"
      onClick={() => onOpen(paper.id)}
      aria-label={nm(paper)}
      className={`flex cursor-pointer flex-col rounded-[2px] border-0 bg-paper p-0 text-left text-inherit shadow-[inset_0_0_0_1px_var(--rule),var(--sheet-shadow)] transition-transform duration-300 hover:-translate-y-[3px] hover:-rotate-[.25deg] ${feature ? 'min-[621px]:col-span-2 min-[961px]:row-span-2' : ''}`}
    >
      {feature
        ? <Plate paper={paper} w={520} h={300} className="w-full flex-1 min-h-[320px]" />
        : <Plate paper={paper} w={300} h={230} className="aspect-[300/230] w-full" />}
      <span className="flex flex-1 flex-col gap-3 px-[22px] pb-[22px] pt-1">
        <span className="museum">
          <span className="museum-row"><span>No. {paper.num}</span><span>{paper.field} · {paper.year}</span></span>
          <h3 className={feature ? 'text-[26px] leading-[1.2]' : 'text-lg leading-[1.3]'}>{nm(paper)}</h3>
        </span>
        <span className={`grid gap-2.5 ${feature ? 'text-[15px] leading-[23px] min-[621px]:grid-cols-2 min-[621px]:gap-6' : 'text-sm leading-[21px]'}`}>
          <span><b className="mb-0.5 block font-display text-sm font-normal italic leading-[18px] text-ink-2">What already works</b>{feature ? paper.poc : firstSentence(paper.poc)}</span>
          <span><b className="mb-0.5 block font-display text-sm font-normal italic leading-[18px] text-ink-2">The hard problem it tackles</b>{feature ? paper.problem : firstSentence(paper.problem)}</span>
        </span>
        <span className="mt-auto flex flex-wrap justify-between gap-x-4 gap-y-2 pt-1">
          <span className={`tag ${tagClass}`}>{tagText}</span>
          {marks.confirmed[paper.id] && <span className="tag author">Author-confirmed</span>}
          {marks.building[paper.id] ? <span className="tag student">You’re building this</span> : marks.following[paper.id] ? <span className="tag">Following</span> : null}
        </span>
      </span>
    </button>
  );
}
