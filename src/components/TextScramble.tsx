import { useCallback, useEffect, useRef, useState } from 'react';

const DEFAULT_CHARSET = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789!@#$%&*<>/';

type TextScrambleProps = {
  text: string;
  /** Starts decoding once true (e.g. after intro curtain lifts). Defaults to true. */
  trigger?: boolean;
  /** Delay in ms before starting the decode animation. */
  delay?: number;
  /** Total decode duration in ms. */
  duration?: number;
  /** Re-run decode subtly on pointer hover. */
  replayOnHover?: boolean;
  className?: string;
};

function pickRandomGlyph(charset: string): string {
  return charset[Math.floor(Math.random() * charset.length)] ?? '#';
}

/**
 * Progressive left-to-right text scramble / decode effect.
 * Zero-CLS (invisible static flow placeholder + single-node overlay),
 * SSR-safe, screen-reader safe, and respects `prefers-reduced-motion`.
 */
export function TextScramble({
  text,
  trigger = true,
  delay = 0,
  duration = 850,
  replayOnHover = false,
  className,
}: TextScrambleProps) {
  const [displayText, setDisplayText] = useState(text);
  const [scrambling, setScrambling] = useState(false);
  const rafRef = useRef(0);
  const timerRef = useRef<number | null>(null);
  const isRunningRef = useRef(false);
  const hasPlayedRef = useRef(false);
  const lastTextRef = useRef(text);

  const stop = useCallback(() => {
    if (timerRef.current !== null) {
      window.clearTimeout(timerRef.current);
      timerRef.current = null;
    }
    if (rafRef.current) {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = 0;
    }
    isRunningRef.current = false;
  }, []);

  const runScramble = useCallback(
    (targetText: string, startDelay: number) => {
      stop();

      if (typeof window === 'undefined') return;
      if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
        setDisplayText(targetText);
        setScrambling(false);
        return;
      }

      const targetChars = Array.from(targetText);
      const total = targetChars.length;
      if (total === 0) {
        setDisplayText('');
        setScrambling(false);
        return;
      }

      const begin = () => {
        isRunningRef.current = true;
        setScrambling(true);
        const startTime = performance.now();
        let lastTick = 0;
        const tickInterval = 42;

        const tick = (now: number) => {
          const elapsed = now - startTime;
          const progress = Math.min(1, elapsed / duration);

          if (progress >= 1) {
            setDisplayText(targetText);
            setScrambling(false);
            rafRef.current = 0;
            isRunningRef.current = false;
            return;
          }

          if (now - lastTick >= tickInterval) {
            lastTick = now;
            const resolvedCount = Math.floor(Math.max(0, (progress - 0.12) / 0.88) * total);
            let out = targetChars.slice(0, resolvedCount).join('');
            for (let i = resolvedCount; i < total; i++) {
              const ch = targetChars[i];
              out += /\s/.test(ch) ? ch : pickRandomGlyph(DEFAULT_CHARSET);
            }
            setDisplayText(out);
          }

          rafRef.current = requestAnimationFrame(tick);
        };

        rafRef.current = requestAnimationFrame(tick);
      };

      if (startDelay > 0) {
        timerRef.current = window.setTimeout(begin, startDelay);
      } else {
        begin();
      }
    },
    [duration, stop]
  );

  useEffect(() => {
    const textChanged = lastTextRef.current !== text;
    lastTextRef.current = text;

    if (!trigger) {
      if (textChanged) {
        setDisplayText(text);
        setScrambling(false);
      }
      return;
    }

    if (!hasPlayedRef.current || textChanged) {
      hasPlayedRef.current = true;
      runScramble(text, textChanged ? 0 : delay);
    }

    return stop;
  }, [text, trigger, delay, runScramble, stop]);

  const handleMouseEnter = () => {
    if (!replayOnHover || isRunningRef.current) return;
    runScramble(text, 0);
  };

  return (
    <span
      className={className ? `scramble-text ${className}` : 'scramble-text'}
      onMouseEnter={replayOnHover ? handleMouseEnter : undefined}
    >
      <span className="sr-only">{text}</span>
      <span className="scramble-text__placeholder" aria-hidden="true">
        {text}
      </span>
      <span
        className={`scramble-text__live ${scrambling ? 'is-scrambling' : ''}`.trim()}
        aria-hidden="true"
      >
        {displayText}
      </span>
    </span>
  );
}
