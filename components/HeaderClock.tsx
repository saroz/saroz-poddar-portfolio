'use client';

import { useEffect, useState } from 'react';

type Now = { hour: number; minute: number; label: string };

function read(timeZone: string): Now {
  const parts = new Intl.DateTimeFormat('en-GB', { hour: '2-digit', minute: '2-digit', timeZone }).formatToParts(new Date());
  const get = (type: string) => parts.find((p) => p.type === type)?.value ?? '00';
  return { hour: Number(get('hour')), minute: Number(get('minute')), label: `${get('hour')}:${get('minute')}` };
}

/** "UTC+5:45" for the zone. Nepal has no daylight saving, so this is the same on the server and the client. */
function offset(timeZone: string) {
  const parts = new Intl.DateTimeFormat('en-GB', { timeZone, timeZoneName: 'shortOffset' }).formatToParts(new Date());
  return (parts.find((p) => p.type === 'timeZoneName')?.value ?? '').replace('GMT', 'UTC');
}

/** Wall clock showing the time where I am, with the place and its UTC offset. The hands appear after hydration. */
export function HeaderClock({ location, timeZone }: { location: string; timeZone: string }) {
  const [now, setNow] = useState<Now | null>(null);

  useEffect(() => {
    const tick = () => setNow(read(timeZone));
    tick();
    const id = window.setInterval(tick, 15_000);
    return () => window.clearInterval(id);
  }, [timeZone]);

  return (
    <div className="flex items-center gap-2 text-ink sm:gap-2.5">
      {/* Transparent face with a fine rim; everything is drawn in the ink colour. */}
      <svg viewBox="0 0 36 36" aria-hidden="true" className="size-5 shrink-0 max-[399px]:hidden sm:size-6" fill="none" stroke="currentColor" strokeLinecap="round">
        <circle cx="18" cy="18" r="17" strokeWidth="1.5" />
        {[0, 90, 180, 270].map((deg) => (
          <line key={deg} x1="18" y1="4.5" x2="18" y2="6.5" strokeWidth="1.25" transform={`rotate(${deg} 18 18)`} />
        ))}
        {now && (
          <>
            <line x1="18" y1="18" x2="18" y2="11" strokeWidth="2" transform={`rotate(${(now.hour % 12) * 30 + now.minute / 2} 18 18)`} />
            <line x1="18" y1="18" x2="18" y2="7.5" strokeWidth="1.5" transform={`rotate(${now.minute * 6} 18 18)`} />
          </>
        )}
        <circle cx="18" cy="18" r="1.5" fill="currentColor" stroke="none" />
      </svg>
      <p className="m-0 text-[0.625rem] leading-[1.35] whitespace-nowrap">
        <span className="block font-semibold">{location}</span>
        <span className="block tabular-nums">
          <span className="font-semibold">{now?.label ?? '--:--'}</span>
          <span className="ml-1.5 text-ink/70">{offset(timeZone)}</span>
        </span>
      </p>
    </div>
  );
}
