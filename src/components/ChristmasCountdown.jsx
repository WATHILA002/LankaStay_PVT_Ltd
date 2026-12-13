import { useState, useEffect } from 'react';

function getNextChristmasTarget() {
  const now = new Date();
  const currentYear = now.getFullYear();
  // Target December 25 at 00:00:00 local time
  let target = new Date(currentYear, 11, 25, 0, 0, 0);
  if (now >= target) {
    target = new Date(currentYear + 1, 11, 25, 0, 0, 0);
  }
  return target;
}

function calculateTimeLeft(targetDate) {
  const diff = Math.max(0, targetDate.getTime() - Date.now());

  const days = Math.floor(diff / (1000 * 60 * 60 * 24));
  const hours = Math.floor((diff / (1000 * 60 * 60)) % 24);
  const minutes = Math.floor((diff / (1000 * 60)) % 60);
  const seconds = Math.floor((diff / 1000) % 60);

  return {
    days: String(days).padStart(2, '0'),
    hours: String(hours).padStart(2, '0'),
    minutes: String(minutes).padStart(2, '0'),
    seconds: String(seconds).padStart(2, '0'),
  };
}

export default function ChristmasCountdown({ label = 'X-MAS TIME REMAINING' }) {
  const [targetDate, setTargetDate] = useState(getNextChristmasTarget);
  const [timeLeft, setTimeLeft] = useState(() => calculateTimeLeft(targetDate));

  useEffect(() => {
    const timer = setInterval(() => {
      const updated = calculateTimeLeft(targetDate);
      setTimeLeft(updated);

      if (Date.now() >= targetDate.getTime()) {
        const nextTarget = getNextChristmasTarget();
        setTargetDate(nextTarget);
        setTimeLeft(calculateTimeLeft(nextTarget));
      }
    }, 1000);

    return () => clearInterval(timer);
  }, [targetDate]);

  const units = [
    { value: timeLeft.days, label: 'DAYS' },
    { value: timeLeft.hours, label: 'HOURS' },
    { value: timeLeft.minutes, label: 'MINUTES' },
    { value: timeLeft.seconds, label: 'SECONDS' },
  ];

  return (
    <section className="xmas-countdown-wrap" aria-label="Christmas Countdown">
      <p className="xmas-countdown-eyebrow">{label}</p>

      <div className="xmas-countdown-grid">
        {units.map((unit) => (
          <div key={unit.label} className="xmas-countdown-item">
            <div className="xmas-countdown-tile">
              <span className="xmas-countdown-number">{unit.value}</span>
            </div>
            <span className="xmas-countdown-label">{unit.label}</span>
          </div>
        ))}
      </div>
    </section>
  );
}