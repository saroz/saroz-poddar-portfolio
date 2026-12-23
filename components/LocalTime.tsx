'use client';

import { useEffect, useState } from 'react';

function format(timeZone: string) {
  return new Intl.DateTimeFormat('en-GB', { hour: '2-digit', minute: '2-digit', timeZone }).format(new Date());
}

/** Current time in Kathmandu. Renders "UTC+5:45" on the server, the live time after hydration. */
export function LocalTime({ timeZone }: { timeZone: string }) {
  const [time, setTime] = useState<string | null>(null);

  useEffect(() => {
    const tick = () => setTime(format(timeZone));
    tick();
    const id = window.setInterval(tick, 30_000);
    return () => window.clearInterval(id);
  }, [timeZone]);

  return <span className="tabular-nums">{time ?? '--:--'}</span>;
}
