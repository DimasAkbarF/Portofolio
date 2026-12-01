import { forwardRef, useCallback, useEffect, useImperativeHandle, useRef, useState } from 'react';

export type CurtainHandle = {
  playIntro: () => void;
  transitionTo: (targetSelector: string, label: string) => void;
};

type CurtainProps = {
  onIntroReveal?: () => void;
};

const GREETINGS = [
  'Halo',
  'Hello',
  'Bonjour',
  'Olá',
  'こんにちは',
  'Ciao',
  'Hallo',
  'Selamat datang',
];

const CURVED_PATH = 'M0,0 L1440,0 L1440,10 Q720,200 0,10 Z';
const FLAT_PATH = 'M0,0 L1440,0 L1440,0 Q720,0 0,0 Z';

/**
 * Multi-language curved SVG preloader and section-transition curtain.
 * Renders null during SSR / initial hydration so static HTML stays fully
 * indexable and hydration never mismatches.
 */
export const Curtain = forwardRef<CurtainHandle, CurtainProps>(function Curtain(
  { onIntroReveal },
  ref
) {
  const [mounted, setMounted] = useState(false);
  const [phase, setPhase] = useState<'up' | 'cover' | 'down'>('up');
  const [wordVisible, setWordVisible] = useState(false);
  const [word, setWord] = useState(GREETINGS[0]);
  const [pathD, setPathD] = useState(FLAT_PATH);
  const timersRef = useRef<number[]>([]);
  const onIntroRevealRef = useRef(onIntroReveal);

  useEffect(() => {
    onIntroRevealRef.current = onIntroReveal;
  }, [onIntroReveal]);

  const clearTimers = useCallback(() => {
    timersRef.current.forEach((id) => window.clearTimeout(id));
    timersRef.current = [];
  }, []);

  const schedule = useCallback((fn: () => void, ms: number) => {
    const id = window.setTimeout(fn, ms);
    timersRef.current.push(id);
  }, []);

  const playIntro = useCallback(() => {
    clearTimers();
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      setPhase('up');
      setWordVisible(false);
      document.body.classList.remove('is-locked');
      onIntroRevealRef.current?.();
      return;
    }

    document.body.classList.add('is-locked');
    setPhase('cover');
    setPathD(CURVED_PATH);
    setWord(GREETINGS[0]);
    setWordVisible(false);

    requestAnimationFrame(() => setWordVisible(true));

    let elapsed = 480;
    for (let i = 1; i < GREETINGS.length; i++) {
      const greeting = GREETINGS[i];
      schedule(() => setWord(greeting), elapsed);
      elapsed += i === 1 ? 240 : 135;
    }

    schedule(() => {
      setWordVisible(false);
      setPhase('up');
      setPathD(FLAT_PATH);
      document.body.classList.remove('is-locked');
      onIntroRevealRef.current?.();
    }, elapsed + 220);
  }, [clearTimers, schedule]);

  const transitionTo = useCallback(
    (targetSelector: string, label: string) => {
      clearTimers();
      const target = document.querySelector(targetSelector);
      if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
        target?.scrollIntoView({ behavior: 'auto' });
        return;
      }

      setPhase('down');
      setWord(label || 'Dimas Akbar');
      setWordVisible(false);
      setPathD(CURVED_PATH);

      requestAnimationFrame(() => {
        requestAnimationFrame(() => {
          setPhase('cover');
          schedule(() => setWordVisible(true), 170);
          schedule(() => {
            target?.scrollIntoView({ behavior: 'instant' as ScrollBehavior });
          }, 480);
          schedule(() => {
            setWordVisible(false);
            setPhase('up');
            setPathD(FLAT_PATH);
          }, 740);
        });
      });
    },
    [clearTimers, schedule]
  );

  useImperativeHandle(ref, () => ({ playIntro, transitionTo }), [playIntro, transitionTo]);

  useEffect(() => {
    const id = window.setTimeout(() => {
      setMounted(true);
      playIntro();
    }, 0);
    return () => {
      window.clearTimeout(id);
      clearTimers();
      document.body.classList.remove('is-locked');
    };
  }, [playIntro, clearTimers]);

  if (!mounted) return null;

  const phaseClass =
    phase === 'up' ? 'is-up' : phase === 'down' ? 'is-down' : '';

  return (
    <div className={`curtain ${phaseClass}`.trim()} aria-hidden="true">
      <div className="curtain__grid" aria-hidden="true" />
      <div className={`curtain__word ${wordVisible ? 'visible' : ''}`.trim()}>
        <span className="curtain__dot" />
        <span>{word}</span>
      </div>
      <svg
        className="curtain__curve-bottom"
        viewBox="0 0 1440 200"
        preserveAspectRatio="none"
      >
        <path d={pathD} />
      </svg>
    </div>
  );
});
