import { useEffect, useRef, useState } from 'react';
import './Stats.scss';

interface AnimatedStatProps {
  value: string;
  startAnimation: boolean;
  duration?: number;
}

const AnimatedStat = ({ value, startAnimation, duration = 2 }: AnimatedStatProps) => {
  const parsed = value.match(/^([^\d]*)(\d+)(.*)$/);
  const prefix = parsed?.[1] ?? '';
  const end = parsed ? Number(parsed[2]) : 0;
  const suffix = parsed?.[3] ?? '';
  const isNumeric = Boolean(parsed);

  const [count, setCount] = useState(0);

  useEffect(() => {
    if (!startAnimation || !isNumeric) return;

    let frameId = 0;
    const startTime = performance.now();
    const totalMs = duration * 1000;

    const tick = (now: number) => {
      const elapsed = now - startTime;
      const progress = Math.min(elapsed / totalMs, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      setCount(Math.round(eased * end));

      if (progress < 1) {
        frameId = window.requestAnimationFrame(tick);
      } else {
        setCount(end);
      }
    };

    frameId = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(frameId);
  }, [startAnimation, isNumeric, end, duration]);

  if (!isNumeric) return <>{value}</>;

  return <>{`${prefix}${count}${suffix}`}</>;
};

const Stats = () => {
  const sectionRef = useRef<HTMLElement | null>(null);
  const [hasEntered, setHasEntered] = useState(false);

  const statsData = [
    { number: '2X', label: 'CAMPEÃ MUNDIAL' },
    { number: '7+', label: 'ANOS DE HISTÓRIA' },
    { number: '3+', label: 'TÍTULOS EXPRESSIVOS' },
    { number: '8X', label: 'CAMPEÃO BRASILEIRO' },
    { number: '40+', label: 'ANOS DO FUNDADOR GM ARTUR MARIANO' },
    { number: '10+', label: 'CAMPEÃO ESTADUAL' },
  ];

  useEffect(() => {
    const el = sectionRef.current;
    if (!el || hasEntered) return;

    const trigger = () => setHasEntered(true);

    if (!('IntersectionObserver' in window)) {
      trigger();
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          trigger();
          observer.disconnect();
        }
      },
      { threshold: 0.05 }
    );

    observer.observe(el);

    // Fallback de segurança caso o utilizador já esteja na secção ou a rolagem não dispare o observer
    const fallbackTimer = window.setTimeout(() => {
      const rect = el.getBoundingClientRect();
      if (rect.top < window.innerHeight && rect.bottom > 0) {
        trigger();
      }
    }, 600);

    return () => {
      observer.disconnect();
      window.clearTimeout(fallbackTimer);
    };
  }, [hasEntered]);

  return (
    <section ref={sectionRef} className="stats__section" id="sobre">
      <div className="stats-section__container">
        {statsData.map((item, index) => (
          <div className="stats-section__item" key={index}>
            <span className="stats-section__number">
              <AnimatedStat value={item.number} startAnimation={hasEntered} />
            </span>
            <span className="stats-section__label">{item.label}</span>
          </div>
        ))}
      </div>
    </section>
  );
};

export default Stats;
