import { useEffect, useState } from 'react';

type Remaining = { days: number; hours: number; minutes: number; seconds: number };

function getRemaining(target: number): Remaining | null {
  const difference = target - Date.now();
  if (difference <= 0) return null;
  const totalSeconds = Math.floor(difference / 1000);
  return {
    days: Math.floor(totalSeconds / 86400),
    hours: Math.floor((totalSeconds % 86400) / 3600),
    minutes: Math.floor((totalSeconds % 3600) / 60),
    seconds: totalSeconds % 60,
  };
}

export default function Countdown({ date }: { date: string }) {
  const target = new Date(`${date}T00:00:00`).getTime();
  const [remaining, setRemaining] = useState<Remaining | null>(() =>
    Number.isFinite(target) ? getRemaining(target) : null
  );

  useEffect(() => {
    if (!Number.isFinite(target) || target <= Date.now()) return;
    const update = () => setRemaining(getRemaining(target));
    const timer = window.setInterval(update, 1000);
    update();
    return () => window.clearInterval(timer);
  }, [target]);

  if (!date || !Number.isFinite(target)) return null;
  if (!remaining) {
    return <div className="countdown-finished" role="status">The celebration day is here!</div>;
  }

  const units: { label: string; value: number }[] = [
    { label: 'Days', value: remaining.days },
    { label: 'Hours', value: remaining.hours },
    { label: 'Minutes', value: remaining.minutes },
    { label: 'Seconds', value: remaining.seconds },
  ];

  return (
    <section className="invite-countdown" aria-label="Countdown to the wedding">
      <p>COUNTING DOWN TO FOREVER</p>
      <div>
        {units.map(unit => (
          <span key={unit.label}>
            <strong>{String(unit.value).padStart(2, '0')}</strong>
            <small>{unit.label}</small>
          </span>
        ))}
      </div>
    </section>
  );
}
