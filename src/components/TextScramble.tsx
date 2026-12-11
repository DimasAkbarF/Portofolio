import { useCallback, useEffect, useRef, useState } from 'react';

const DEFAULT_CHARSET = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789!@#$%&*<>/';

type CharState = {
  char: string;
  resolved: boolean;
};

type TextScrambleProps = {
  text: string;
  /** Starts decoding once true (e.g. after intro curtain lifts). Defaults to true. */
  trigger?: boolean;
  /** Delay in ms before starting the decode animation. */
  delay?: number;
  /** Total decode duration in ms. */
  duration?: number;
  /** Re-run decode on pointer hover. */
  replayOnHover?: boolean;
  className?: string;
};

function toResolvedChars(value: string): CharState[] {
  return Array.from(value).map((char) => ({ char, resolved: true }));
}

function pickRandomGlyph(charset: string): string {
  return charset[Math.floor(Math.random() * charset.length)] ?? '#';
}

/**
 * Progressive left-to-right text scramble / decode effect.
 * Renders inline in natural document flow (no absolute overlay clipping),
 * SSR-safe, screen-reader safe, and respects `prefers-reduced-motion`.
 */
export function TextScramble({
  text,
  trigger = true,
  delay = 0,
  duration = 900,
  replayOnHover = false,
  className,
}: TextScrambleProps) {
  const [chars, setChars] = useState<CharState[]>(() => toResolvedChars(text));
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
        setChars(toResolvedChars(targetText));
        return;
      }

      const targetChars = Array.from(targetText);
      const total = targetChars.length;
      if (total === 0) {
        setChars([]);
        return;
      }

      const begin = () => {
        isRunningRef.current = true;
        const startTime = performance.now();
        let lastTick = 0;
        const tickInterval = 36;

        const thresholds = targetChars.map((_, idx) => {
          const ratio = total > 1 ? idx / (total - 1) : 1;
          return 0.16 + ratio * 0.84;
        });

        // Show initial scrambled frame immediately
        setChars(
          targetChars.map((ch) =>
            /\s/.test(ch)
              ? { char: ch, resolved: true }
              : { char: pickRandomGlyph(DEFAULT_CHARSET), resolved: false }
          )
        );

        const frame = (now: number) => {
          const elapsed = now - startTime;
          const progress = Math.min(1, elapsed / duration);

          if (progress >= 1) {
            setChars(toResolvedChars(targetText));
            rafRef.current = 0;
            isRunningRef.current = false;
            return;
          }

          if (now - lastTick >= tickInterval) {
            lastTick = now;
            setChars(
              targetChars.map((ch, idx) => {
                if (/\s/.test(ch) || progress >= thresholds[idx]) {
                  return { char: ch, resolved: true };
                }
                return { char: pickRandomGlyph(DEFAULT_CHARSET), resolved: false };
              })
            );
          }

          rafRef.current = requestAnimationFrame(frame);
        };

        rafRef.current = requestAnimationFrame(frame);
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
        setChars(toResolvedChars(text));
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
      <span aria-hidden="true">
        {chars.map((item, idx) =>
          item.resolved ? (
            item.char
          ) : (
            <span key={idx} className="scramble-glyph">
              {item.char}
            </span>
          )
        )}
      </span>
    </span>
  );
}
