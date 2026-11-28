import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

let registered = false;

export function registerMotionPlugins(): void {
  if (registered || typeof window === 'undefined') return;
  gsap.registerPlugin(ScrollTrigger);
  registered = true;
}

export { gsap, ScrollTrigger };

/**
 * Subtle magnetic button interaction on desktop fine pointers using GPU transforms.
 */
export function attachMagneticEffect(
  element: HTMLElement,
  strength = 0.18,
): () => void {
  if (
    window.matchMedia('(prefers-reduced-motion: reduce)').matches ||
    !window.matchMedia('(pointer: fine)').matches
  ) {
    return () => {};
  }
  const xTo = gsap.quickTo(element, 'x', { duration: 0.35, ease: 'power3.out' });
  const yTo = gsap.quickTo(element, 'y', { duration: 0.35, ease: 'power3.out' });

  const onMove = (e: MouseEvent) => {
    const rect = element.getBoundingClientRect();
    const relX = e.clientX - (rect.left + rect.width / 2);
    const relY = e.clientY - (rect.top + rect.height / 2);
    xTo(relX * strength);
    yTo(relY * strength);
  };

  const onLeave = () => {
    xTo(0);
    yTo(0);
  };

  element.addEventListener('mousemove', onMove, { passive: true });
  element.addEventListener('mouseleave', onLeave, { passive: true });

  return () => {
    element.removeEventListener('mousemove', onMove);
    element.removeEventListener('mouseleave', onLeave);
  };
}

/**
 * Subtle 3D perspective tilt on desktop fine pointers.
 */
export function attachPerspectiveTilt(
  element: HTMLElement,
  maxTilt = 3.5,
): () => void {
  if (
    window.matchMedia('(prefers-reduced-motion: reduce)').matches ||
    !window.matchMedia('(pointer: fine)').matches
  ) {
    return () => {};
  }
  gsap.set(element, { transformPerspective: 1000, transformStyle: 'preserve-3d' });
  const rotXTo = gsap.quickTo(element, 'rotationX', { duration: 0.35, ease: 'power2.out' });
  const rotYTo = gsap.quickTo(element, 'rotationY', { duration: 0.35, ease: 'power2.out' });

  const onMove = (e: MouseEvent) => {
    const rect = element.getBoundingClientRect();
    const nx = ((e.clientX - rect.left) / rect.width) * 2 - 1;
    const ny = ((e.clientY - rect.top) / rect.height) * 2 - 1;
    rotXTo(-ny * maxTilt);
    rotYTo(nx * maxTilt);
  };

  const onLeave = () => {
    rotXTo(0);
    rotYTo(0);
  };

  element.addEventListener('mousemove', onMove, { passive: true });
  element.addEventListener('mouseleave', onLeave, { passive: true });

  return () => {
    element.removeEventListener('mousemove', onMove);
    element.removeEventListener('mouseleave', onLeave);
  };
}

/**
 * Crisp architectural hero entrance choreography using GPU transforms and opacity only.
 */
export function runHeroEntrance(container: HTMLElement): gsap.Context {
  registerMotionPlugins();
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  return gsap.context(() => {
    if (reduced) return;

    const tl = gsap.timeline({ defaults: { ease: 'power3.out' } });

    tl.from('[data-hero-spec]', {
      y: 8,
      opacity: 0,
      duration: 0.4,
      stagger: 0.05,
      clearProps: 'transform,opacity',
    })
      .from(
        '[data-hero-line]',
        {
          yPercent: 105,
          opacity: 0,
          duration: 0.65,
          stagger: 0.09,
          clearProps: 'transform,opacity',
        },
        '-=0.25',
      )
      .from(
        '[data-hero-intro]',
        {
          y: 14,
          opacity: 0,
          duration: 0.48,
          clearProps: 'transform,opacity',
        },
        '-=0.35',
      )
      .from(
        '[data-hero-cta]',
        {
          y: 12,
          opacity: 0,
          duration: 0.38,
          stagger: 0.06,
          clearProps: 'transform,opacity',
        },
        '-=0.28',
      );
  }, container);
}

/**
 * Architectural ScrollTrigger choreography tailored per section.
 * Uses compositor-friendly properties only (transform, opacity, clip-path, strokeDashoffset).
 */
export function initScrollChoreography(root: HTMLElement): gsap.Context {
  registerMotionPlugins();
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  return gsap.context(() => {
    if (reduced) return;

    // 1. Section kicker hairline draw
    gsap.utils.toArray<HTMLElement>('[data-kicker-line]').forEach((line) => {
      gsap.from(line, {
        scaleX: 0,
        transformOrigin: 'left center',
        duration: 0.65,
        ease: 'power2.inOut',
        scrollTrigger: {
          trigger: line,
          start: 'top 90%',
          once: true,
        },
      });
    });

    // 2. Project 01 (CineBook): Sharp horizontal aperture reveal
    const cineVisual = root.querySelector('[data-project-visual="cinebook"]');
    if (cineVisual) {
      gsap.from(cineVisual, {
        clipPath: 'inset(0 100% 0 0)',
        duration: 0.72,
        ease: 'power3.inOut',
        scrollTrigger: {
          trigger: cineVisual,
          start: 'top 86%',
          once: true,
        },
      });
    }

    // 3. Project 02 (NetSentry): Right-to-left aperture reveal
    const netVisual = root.querySelector('[data-project-visual="netsentry"]');
    if (netVisual) {
      gsap.from(netVisual, {
        clipPath: 'inset(0 0 0 100%)',
        opacity: 0,
        duration: 0.68,
        ease: 'power3.out',
        clearProps: 'clipPath,opacity',
        scrollTrigger: {
          trigger: netVisual,
          start: 'top 86%',
          once: true,
        },
      });
    }

    // 4. Project 03 (Secure Bank): Vertical shutter reveal
    const bankVisual = root.querySelector('[data-project-visual="secure-bank"]');
    if (bankVisual) {
      gsap.from(bankVisual, {
        clipPath: 'inset(100% 0 0 0)',
        duration: 0.7,
        ease: 'power3.out',
        scrollTrigger: {
          trigger: bankVisual,
          start: 'top 86%',
          once: true,
        },
      });
    }

    // 5. Case study ledger cells stagger
    gsap.utils.toArray<HTMLElement>('[data-case-grid]').forEach((grid) => {
      const cells = grid.querySelectorAll('[data-case-cell]');
      gsap.from(cells, {
        y: 12,
        opacity: 0,
        duration: 0.45,
        stagger: 0.05,
        ease: 'power2.out',
        clearProps: 'transform,opacity',
        scrollTrigger: {
          trigger: grid,
          start: 'top 88%',
          once: true,
        },
      });
    });

    // 6. Journey timeline emerald spine scrub
    const journeySpine = root.querySelector<HTMLElement>('[data-journey-spine]');
    if (journeySpine) {
      gsap.from(journeySpine, {
        scaleY: 0,
        transformOrigin: 'top center',
        ease: 'none',
        scrollTrigger: {
          trigger: journeySpine,
          start: 'top 80%',
          end: 'bottom 65%',
          scrub: 0.4,
        },
      });
    }

    // 7. About SVG system boundary vectors drawn on scroll
    gsap.utils.toArray<SVGGeometryElement>('[data-draw-svg]').forEach((path) => {
      const len = path.getTotalLength ? path.getTotalLength() : 320;
      gsap.set(path, { strokeDasharray: len, strokeDashoffset: len });
      gsap.to(path, {
        strokeDashoffset: 0,
        duration: 1.0,
        ease: 'power2.inOut',
        scrollTrigger: {
          trigger: path,
          start: 'top 86%',
          once: true,
        },
      });
    });

    // 7. Toolkit matrix cells clean settle
    gsap.utils.toArray<HTMLElement>('[data-skill-card]').forEach((card, index) => {
      gsap.from(card, {
        y: 16,
        opacity: 0,
        duration: 0.48,
        delay: (index % 2) * 0.06,
        ease: 'power3.out',
        clearProps: 'transform,opacity',
        scrollTrigger: {
          trigger: card,
          start: 'top 88%',
          once: true,
        },
      });
    });

    // 8. Workflow spine scroll draw
    const spine = root.querySelector<SVGPathElement>('[data-workflow-spine]');
    if (spine && spine.getTotalLength) {
      const length = spine.getTotalLength();
      gsap.set(spine, { strokeDasharray: length, strokeDashoffset: length });
      gsap.to(spine, {
        strokeDashoffset: 0,
        ease: 'none',
        scrollTrigger: {
          trigger: '[data-workflow-list]',
          start: 'top 78%',
          end: 'bottom 68%',
          scrub: 0.4,
        },
      });
    }

    // 9. Recognition tabular rows
    gsap.utils.toArray<HTMLElement>('[data-recognition-row]').forEach((row, index) => {
      gsap.from(row, {
        y: 12,
        opacity: 0,
        duration: 0.42,
        delay: index * 0.05,
        ease: 'power2.out',
        clearProps: 'transform,opacity',
        scrollTrigger: {
          trigger: row,
          start: 'top 90%',
          once: true,
        },
      });
    });
  }, root);
}
