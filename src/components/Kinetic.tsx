import {
  Fragment,
  type ReactNode,
  useEffect,
  useRef,
  useState,
} from 'react';

export function prefersReducedMotion(): boolean {
  return (
    typeof window !== 'undefined' &&
    Boolean(window.matchMedia?.('(prefers-reduced-motion: reduce)').matches)
  );
}

interface SplitHeadingProps {
  id?: string;
  as?: 'h1' | 'h2';
  className?: string;
  text: string;
}

/**
 * Masked word-by-word kinetic heading reveal inspired by Outcrowd's SplitType choreography.
 */
export function SplitHeading({
  id,
  as = 'h2',
  className = '',
  text,
}: SplitHeadingProps) {
  const ref = useRef<HTMLHeadingElement | null>(null);
  const [visible, setVisible] = useState(() => prefersReducedMotion());

  useEffect(() => {
    if (prefersReducedMotion()) {
      setVisible(true);
      return;
    }

    const el = ref.current;
    if (!el || typeof IntersectionObserver === 'undefined') {
      setVisible(true);
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          setVisible(true);
          observer.disconnect();
        }
      },
      { rootMargin: '0px 0px -2% 0px', threshold: 0.01 },
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  const words = text.split(' ');
  const Tag = as;

  return (
    <Tag
      ref={ref}
      id={id}
      className={`kinetic-heading ${visible ? 'is-visible' : ''} ${className}`.trim()}
      aria-label={text}
    >
      {words.map((word, index) => (
        <Fragment key={`${word}-${index}`}>
          <span className="kinetic-word-mask" aria-hidden="true">
            <span
              className="kinetic-word"
              style={{ transitionDelay: `${Math.min(index * 45, 360)}ms` }}
            >
              {word}
            </span>
          </span>
          {index < words.length - 1 ? ' ' : ''}
        </Fragment>
      ))}
    </Tag>
  );
}

interface ScrollScrubStatementProps {
  text: string;
  className?: string;
  as?: 'p' | 'h2';
}

/**
 * Scroll-scrubbed word illumination: words smoothly brighten from muted ink to full contrast
 * as the text travels through the viewport.
 */
export function ScrollScrubStatement({
  text,
  className = '',
  as = 'p',
}: ScrollScrubStatementProps) {
  const containerRef = useRef<HTMLParagraphElement & HTMLHeadingElement>(null);
  const [progress, setProgress] = useState(() => (prefersReducedMotion() ? 1 : 0.15));

  useEffect(() => {
    if (prefersReducedMotion()) {
      setProgress(1);
      return;
    }

    let rafId = 0;

    const update = () => {
      rafId = 0;
      const el = containerRef.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      const vh = window.innerHeight || 900;
      const maxScroll = Math.max(0, document.documentElement.scrollHeight - vh);
      const remainingScroll = Math.max(0, maxScroll - window.scrollY);
      const minReachableTop = rect.top - remainingScroll;

      const startY = vh * 0.94;
      const naturalEndY = vh * 0.38;
      // Elements near the bottom of the page can never scroll above minReachableTop,
      // so clamp endY downward to their final resting position (+16px margin).
      const endY = Math.min(startY - 60, Math.max(naturalEndY, minReachableTop + 16));
      const raw = (startY - rect.top) / Math.max(startY - endY, 1);
      setProgress(Math.max(0, Math.min(1, raw)));
    };

    const onScroll = () => {
      if (!rafId) rafId = requestAnimationFrame(update);
    };

    update();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll, { passive: true });
    window.addEventListener('load', onScroll, { passive: true });

    return () => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
      window.removeEventListener('load', onScroll);
      if (rafId) cancelAnimationFrame(rafId);
    };
  }, []);

  const words = text.split(' ');
  const Tag = as;

  return (
    <Tag ref={containerRef} className={`scrub-statement ${className}`.trim()} aria-label={text}>
      {words.map((word, index) => {
        const start = (index / words.length) * 0.75;
        const span = 0.25;
        const wordLevel = Math.max(0, Math.min(1, (progress - start) / span));
        const opacity = 0.18 + wordLevel * 0.82;

        return (
          <span
            key={`${word}-${index}`}
            aria-hidden="true"
            style={{ opacity: opacity.toFixed(3) }}
            className="scrub-word"
          >
            {word}
            {index < words.length - 1 ? ' ' : ''}
          </span>
        );
      })}
    </Tag>
  );
}

interface ScrollRevealProps {
  children: ReactNode;
  className?: string;
  delayMs?: number;
}

/**
 * Directional clip-path + vertical glide reveal triggered once on scroll entry.
 */
export function ScrollReveal({
  children,
  className = '',
  delayMs = 0,
}: ScrollRevealProps) {
  const ref = useRef<HTMLDivElement | null>(null);
  const [visible, setVisible] = useState(() => prefersReducedMotion());

  useEffect(() => {
    if (prefersReducedMotion()) {
      setVisible(true);
      return;
    }

    const el = ref.current;
    if (!el || typeof IntersectionObserver === 'undefined') {
      setVisible(true);
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          setVisible(true);
          observer.disconnect();
        }
      },
      { rootMargin: '0px 0px -2% 0px', threshold: 0.01 },
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  return (
    <div
      ref={ref}
      className={`scroll-reveal ${visible ? 'is-visible' : ''} ${className}`.trim()}
      style={delayMs > 0 ? { transitionDelay: `${delayMs}ms` } : undefined}
    >
      {children}
    </div>
  );
}

interface AnimatedMetricProps {
  value: string;
  className?: string;
}

/**
 * Counts numeric part up smoothly once on viewport entry.
 */
export function AnimatedMetric({ value, className = '' }: AnimatedMetricProps) {
  const ref = useRef<HTMLSpanElement | null>(null);
  const [display, setDisplay] = useState(value);
  const hasPlayedRef = useRef(false);

  useEffect(() => {
    if (prefersReducedMotion() || hasPlayedRef.current) return;

    const match = value.match(/^([^0-9]*)([0-9][0-9,]*)([^0-9]*)$/);
    if (!match) return;

    const [, prefix, numStr, suffix] = match;
    const target = Number(numStr.replace(/,/g, ''));
    const useCommas = numStr.includes(',');

    const el = ref.current;
    if (!el || typeof IntersectionObserver === 'undefined') return;

    let rafId = 0;

    const observer = new IntersectionObserver(
      (entries) => {
        if (!entries.some((e) => e.isIntersecting) || hasPlayedRef.current) return;
        hasPlayedRef.current = true;
        observer.disconnect();

        const duration = 820;
        const start = performance.now();

        const tick = (now: number) => {
          const t = Math.min(1, (now - start) / duration);
          const eased = 1 - Math.pow(1 - t, 3);
          const current = Math.round(target * eased);
          const formatted = useCommas ? current.toLocaleString('en-US') : String(current);
          setDisplay(`${prefix}${formatted}${suffix}`);

          if (t < 1) {
            rafId = requestAnimationFrame(tick);
          } else {
            setDisplay(value);
          }
        };

        rafId = requestAnimationFrame(tick);
      },
      { threshold: 0.25 },
    );

    observer.observe(el);
    return () => {
      observer.disconnect();
      if (rafId) cancelAnimationFrame(rafId);
    };
  }, [value]);

  return (
    <span ref={ref} className={className}>
      {display}
    </span>
  );
}

/**
 * Scroll-scrubbed width/border-radius expansion for contrasting band.
 */
export function useContrastBandExpand() {
  const ref = useRef<HTMLElement | null>(null);
  const [style, setStyle] = useState<{ width: string; borderRadius: string }>({
    width: '100%',
    borderRadius: '0px',
  });

  useEffect(() => {
    if (prefersReducedMotion()) return;

    let rafId = 0;

    const update = () => {
      rafId = 0;
      const el = ref.current;
      if (!el) return;

      if (window.innerWidth < 768) {
        setStyle({ width: '100%', borderRadius: '0px' });
        return;
      }

      const rect = el.getBoundingClientRect();
      const vh = window.innerHeight || 900;
      const raw = (vh * 0.94 - rect.top) / Math.max(vh * 0.56, 1);
      const t = Math.max(0, Math.min(1, raw));

      const widthPct = 92 + t * 8;
      const radiusPx = (1 - t) * 28;

      setStyle({
        width: `${widthPct.toFixed(2)}%`,
        borderRadius: `${radiusPx.toFixed(1)}px`,
      });
    };

    const onScroll = () => {
      if (!rafId) rafId = requestAnimationFrame(update);
    };

    update();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll, { passive: true });
    window.addEventListener('load', onScroll, { passive: true });

    return () => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
      window.removeEventListener('load', onScroll);
      if (rafId) cancelAnimationFrame(rafId);
    };
  }, []);

  return { ref, style };
}

/**
 * Staggers entrance animation of grid cards once on viewport entry + attaches pointer spotlight coordinates.
 */
export function useRevealGrid<T extends HTMLElement>() {
  const ref = useRef<T | null>(null);
  const [revealed, setRevealed] = useState(() => prefersReducedMotion());

  useEffect(() => {
    if (prefersReducedMotion()) {
      setRevealed(true);
      return;
    }

    const el = ref.current;
    if (!el || typeof IntersectionObserver === 'undefined') {
      setRevealed(true);
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          setRevealed(true);
          observer.disconnect();
        }
      },
      { rootMargin: '0px 0px -2% 0px', threshold: 0.01 },
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  const onPointerMove = (e: React.PointerEvent<T>) => {
    const container = ref.current;
    if (!container || prefersReducedMotion()) return;
    const cards = container.children;
    for (let i = 0; i < cards.length; i++) {
      const card = cards[i] as HTMLElement;
      const rect = card.getBoundingClientRect();
      card.style.setProperty('--mx', `${e.clientX - rect.left}px`);
      card.style.setProperty('--my', `${e.clientY - rect.top}px`);
    }
  };

  return { ref, revealed, onPointerMove };
}

/**
 * Scroll-parallax wrapper for Hero visual elements.
 */
export function HeroParallax({ children }: { children: ReactNode }) {
  const ref = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (prefersReducedMotion()) return;

    let rafId = 0;

    const update = () => {
      rafId = 0;
      const el = ref.current;
      if (!el) return;
      if (window.innerWidth < 960) {
        el.style.transform = '';
        return;
      }
      const scrollY = Math.min(window.scrollY, 600);
      const ty = scrollY * 0.09;
      const scale = 1 - Math.min(scrollY / 3200, 0.05);
      el.style.transform = `translate3d(0, ${ty.toFixed(1)}px, 0) scale(${scale.toFixed(4)})`;
    };

    const onScroll = () => {
      if (!rafId) rafId = requestAnimationFrame(update);
    };

    window.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', onScroll);
      if (rafId) cancelAnimationFrame(rafId);
    };
  }, []);

  return (
    <div ref={ref} className="hero-parallax">
      {children}
    </div>
  );
}

/**
 * Subtle magnetic cursor pull on primary CTA buttons (desktop pointer only).
 */
export function useMagneticButton<T extends HTMLElement>() {
  const ref = useRef<T | null>(null);

  const onPointerMove = (e: React.PointerEvent<T>) => {
    const el = ref.current;
    if (!el || prefersReducedMotion() || e.pointerType === 'touch') return;
    const rect = el.getBoundingClientRect();
    const dx = ((e.clientX - (rect.left + rect.width / 2)) / rect.width) * 9;
    const dy = ((e.clientY - (rect.top + rect.height / 2)) / rect.height) * 7;
    el.style.transform = `translate3d(${dx.toFixed(1)}px, ${dy.toFixed(1)}px, 0)`;
  };

  const onPointerLeave = () => {
    const el = ref.current;
    if (el) el.style.transform = '';
  };

  return { ref, onPointerMove, onPointerLeave };
}
