import { Button } from '@/components/Button';
import { copy } from '@/content/resume';
import type { Progress } from '../engine/progress';
import type { PracticeChoice } from '../engine/rounds';
import type { Level } from '../engine/types';
import { allTerms, levels, tracks } from '../terms';
import { Chip } from './Chip';

const text = copy.game.setup;

type Props = {
  progress: Progress;
  today: string | null;
  choice: PracticeChoice;
  onChoice: (choice: PracticeChoice) => void;
  onDaily: () => void;
  onPractice: () => void;
  onShareDaily: () => void;
};

export function Setup({ progress, today, choice, onChoice, onDaily, onPractice, onShareDaily }: Props) {
  const done = today ? progress.daily[today] : undefined;
  const streak = today && (progress.streak.last === today || done) ? progress.streak.count : 0;
  const pool = allTerms.filter(
    (t) => (choice.track === 'mixed' || t.track === choice.track) && (choice.level === 'all' || t.level === choice.level),
  ).length;

  return (
    <div className="grid gap-12 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.4fr)] lg:gap-16">
      {/* Daily challenge */}
      <section aria-labelledby="daily-title" className="grid content-start gap-5 rounded-[6px] border border-line bg-surface p-6 sm:p-8">
        <p className="m-0 font-mono text-[12px] tracking-[0.08em] text-muted uppercase">{text.dailyLabel(today)}</p>
        <h2 id="daily-title" className="m-0 font-display text-[clamp(26px,2.4vw,36px)] leading-[1.1] font-extrabold tracking-[-0.03em]">
          {text.dailyTitle}
        </h2>
        <p className="m-0 text-[15px] leading-relaxed text-muted">
          {text.dailyIntro}
        </p>
        {done ? (
          <div className="grid gap-4">
            <p className="m-0 text-[15px]">
              {text.doneBefore}
              <strong className="font-semibold">{done.score}</strong>
              {text.doneAfter}{' '}
              <span aria-label={text.resultsLabel} className="tracking-[2px]">
                {done.squares}
              </span>
            </p>
            <div className="flex flex-wrap gap-3">
              <Button variant="outline" lead="share" onClick={onShareDaily}>
                {text.shareResult}
              </Button>
            </div>
            <p className="m-0 font-mono text-[12px] text-faint">{text.newWords}</p>
          </div>
        ) : (
          <div className="flex flex-wrap items-center gap-4">
            <Button onClick={onDaily} arrow="arrow-right">
              {text.playDaily}
            </Button>
          </div>
        )}
        <p className="m-0 font-mono text-[12px] text-faint">
          {streak ? text.streak(streak) : ''}
          {text.learned(progress.learned.length, allTerms.length)}
        </p>
      </section>

      {/* Practice */}
      <section aria-labelledby="practice-title" className="grid content-start gap-6">
        <h2 id="practice-title" className="m-0 font-display text-[clamp(26px,2.4vw,36px)] leading-[1.1] font-extrabold tracking-[-0.03em]">
          {text.practiceTitle}
        </h2>
        <fieldset className="m-0 grid gap-3 border-0 p-0">
          <legend className="mb-3 font-mono text-[12px] tracking-[0.08em] text-muted uppercase">{text.track}</legend>
          <div className="flex flex-wrap gap-2">
            <Chip pressed={choice.track === 'mixed'} onClick={() => onChoice({ ...choice, track: 'mixed' })} sub={text.allTracks}>
              {text.mixed}
            </Chip>
            {tracks.map((t) => (
              <Chip key={t.id} pressed={choice.track === t.id} onClick={() => onChoice({ ...choice, track: t.id })}>
                {t.name}
              </Chip>
            ))}
          </div>
        </fieldset>
        <fieldset className="m-0 grid gap-3 border-0 p-0">
          <legend className="mb-3 font-mono text-[12px] tracking-[0.08em] text-muted uppercase">{text.level}</legend>
          <div className="flex flex-wrap gap-2">
            <Chip pressed={choice.level === 'all'} onClick={() => onChoice({ ...choice, level: 'all' })} sub={text.everyLevel}>
              {text.all}
            </Chip>
            {levels.map((l) => (
              <Chip key={l.id} pressed={choice.level === l.id} onClick={() => onChoice({ ...choice, level: l.id as Level })} sub={l.who}>
                {l.name}
              </Chip>
            ))}
          </div>
        </fieldset>
        <div className="flex flex-wrap items-center gap-4">
          <Button onClick={onPractice} arrow="arrow-right">
            {text.start}
          </Button>
          <span className="font-mono text-[13px] text-muted">{text.perRound(Math.min(10, pool))}</span>
        </div>
      </section>
    </div>
  );
}
