import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { motion, useMotionTemplate, useMotionValue, useSpring } from "framer-motion";

// ─── Role labels (one per nav category, 01–05) ───────────────────────────────
const roles = [
  "Textile Design",
  "Surface Pattern",
  "Model & Stylist",
  "Fashion Prints",
  "Home Textiles",
] as const;

type CalendarState = { current: number; next: number; flipping: boolean; serial: number };

function DeskCalendar() {
  const [calendar, setCalendar] = useState<CalendarState>({
    current: 0,
    next: 1,
    flipping: false,
    serial: 0,
  });

  useEffect(() => {
    const timer = window.setInterval(
      () =>
        setCalendar((v) =>
          v.flipping ? v : { ...v, flipping: true, serial: v.serial + 1 }
        ),
      2700
    );
    return () => window.clearInterval(timer);
  }, []);

  const finishFlip = () =>
    setCalendar((v) =>
      v.flipping
        ? {
            current: v.next,
            next: (v.next + 1) % roles.length,
            flipping: false,
            serial: v.serial + 1,
          }
        : v
    );

  const pad = (n: number) => String(n + 1).padStart(2, "0");

  return (
    <div className="cal calendar-shadow" aria-label={`Role: ${roles[calendar.current]}`}>
      <div className="cal__body">
        {/* Hidden sizer ensures card width tightly hugs the longest role */}
        <span className="cal__sizer" aria-hidden="true">Surface Pattern</span>
        <div className="cal__stand" />
        <div className="cal__stack">
          {/* Under-page (next role, visible behind the flipping leaf) */}
          <div className="cal__page">
            <span className="cal__holes" aria-hidden="true">
              {Array.from({ length: 11 }, (_, i) => <i key={i} />)}
            </span>
            <span className="cal__word">{roles[calendar.next]}</span>
            <span className="cal__no">{pad(calendar.next)} / {pad(roles.length - 1)}</span>
            <motion.span
              key={`under-shadow-${calendar.serial}`}
              className="cal__shade"
              initial={{ opacity: 0 }}
              animate={{ opacity: calendar.flipping ? [0.7, 0] : 0 }}
              transition={{ duration: 0.9, ease: [0.3, 0.6, 0.4, 1] }}
            />
          </div>
          {/* Flipping leaf */}
          <motion.div
            key={calendar.serial}
            className="cal__leaf"
            initial={{ rotateX: 0 }}
            animate={{ rotateX: calendar.flipping ? -180 : 0 }}
            transition={{
              duration: calendar.flipping ? 1 : 0,
              ease: [0.16, 1, 0.3, 1],
            }}
            style={{ transformOrigin: "top center" }}
            onAnimationComplete={finishFlip}
          >
            <div className="cal__face">
              <span className="cal__holes" aria-hidden="true">
                {Array.from({ length: 11 }, (_, i) => <i key={i} />)}
              </span>
              <span className="cal__word">{roles[calendar.current]}</span>
              <span className="cal__no">{pad(calendar.current)} / {pad(roles.length - 1)}</span>
              <motion.span
                key={`face-shadow-${calendar.serial}`}
                className="cal__shade"
                initial={{ opacity: 0 }}
                animate={{ opacity: calendar.flipping ? [0, 0.45, 0] : 0 }}
                transition={{
                  duration: calendar.flipping ? 1 : 0,
                  ease: [0.16, 1, 0.3, 1],
                }}
              />
            </div>
            <div className="cal__rear" />
          </motion.div>
        </div>
        {/* Spiral rings overlapping top edge */}
        <span className="cal__rings" aria-hidden="true">
          {Array.from({ length: 11 }, (_, i) => <i key={i} />)}
        </span>
      </div>
    </div>
  );
}

const PORTRAIT_SRCSET =
  "/portfolio/manshi-portrait-800.webp 800w, /portfolio/manshi-portrait-1600.webp 1600w, /portfolio/manshi-portrait.webp 2560w";
const PORTRAIT_SIZES = "(max-width:768px) 84vw, (max-width:1280px) 44vw, 520px";
const PORTRAIT_ALT = "Manshi Kholi in a blue outfit holding a printed embroidered clutch";

export default function Hero({
  onHire,
  onSeeWork,
  onAbility,
}: {
  onHire: () => void;
  onSeeWork: () => void;
  onAbility: () => void;
}) {
  const figRef = useRef<HTMLDivElement>(null);

  // Feathered cursor reveal plus a permanent colour spot over the embroidered clutch.
  const mouseX = useMotionValue(260);
  const mouseY = useMotionValue(420);
  const smoothX = useSpring(mouseX, { stiffness: 180, damping: 25 });
  const smoothY = useSpring(mouseY, { stiffness: 180, damping: 25 });
  const [hasInteracted, setHasInteracted] = useState(false);
  const revealMask = useMotionTemplate`radial-gradient(circle 125px at ${smoothX}px ${smoothY}px, black 0%, black 18%, rgba(0,0,0,.85) 38%, transparent 100%), radial-gradient(ellipse 19% 13% at 66% 78%, black 0%, rgba(0,0,0,.92) 58%, transparent 100%)`;

  // Show full colour unconditionally on touch devices or reduced motion
  const [showFullColour, setShowFullColour] = useState(false);
  useEffect(() => {
    const coarse = window.matchMedia("(pointer: coarse)");
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
    const sync = () => setShowFullColour(coarse.matches || reduced.matches);
    sync();
    coarse.addEventListener("change", sync);
    reduced.addEventListener("change", sync);
    return () => {
      coarse.removeEventListener("change", sync);
      reduced.removeEventListener("change", sync);
    };
  }, []);

  const resetToClutch = () => {
    const rect = figRef.current?.getBoundingClientRect();
    if (!rect || !rect.width || !rect.height) return;
    const cx = rect.width * 0.66;
    const cy = rect.height * 0.78;
    mouseX.set(cx);
    mouseY.set(cy);
  };

  useLayoutEffect(() => {
    const rect = figRef.current?.getBoundingClientRect();
    if (rect && rect.width && rect.height) {
      const cx = rect.width * 0.66;
      const cy = rect.height * 0.78;
      mouseX.jump(cx);
      mouseY.jump(cy);
      smoothX.jump(cx);
      smoothY.jump(cy);
    }
    const onResize = () => {
      if (!hasInteracted) resetToClutch();
    };
    window.addEventListener("resize", onResize);
    return () => window.removeEventListener("resize", onResize);
  }, [hasInteracted, mouseX, mouseY, smoothX, smoothY]);

  // Subtle magnetic hover on primary CTA
  const buttonX = useSpring(useMotionValue(0), { stiffness: 300, damping: 20 });
  const buttonY = useSpring(useMotionValue(0), { stiffness: 300, damping: 20 });

  const scrollToWork = () => {
    const doors = document.getElementById("doors");
    if (doors) {
      const top = doors.getBoundingClientRect().top + window.scrollY - 62;
      window.scrollTo({
        top,
        behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth",
      });
    } else {
      onSeeWork();
    }
  };

  return (
    <section id="home" className="hero">
      <div className="hero__main">
        {/* Left column: typography, role card, CTAs */}
        <div className="hero__content">
          <div className="hero-copy">
            <motion.p
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className="hero-kicker"
            >
              <span className="hero-kicker__dot" aria-hidden="true" />
              Third-year textile design student · NIFT Daman
            </motion.p>

            <motion.h1
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
              className="hero-heading"
            >
              Hi, I&apos;m Manshi.
            </motion.h1>

            <div className="hero-role">
              <motion.p
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.12 }}
                className="hero-sub"
              >
                I am a
              </motion.p>

              <DeskCalendar />
            </div>

            <div className="hero-actions">
              <motion.button
                type="button"
                data-cursor="view"
                onClick={onHire}
                onMouseMove={(e) => {
                  const b = e.currentTarget.getBoundingClientRect();
                  buttonX.set((e.clientX - b.left - b.width / 2) * 0.12);
                  buttonY.set((e.clientY - b.top - b.height / 2) * 0.12);
                }}
                onMouseLeave={() => {
                  buttonX.set(0);
                  buttonY.set(0);
                }}
                style={{ x: buttonX, y: buttonY }}
                whileTap={{ scale: 0.96 }}
                className="hero-btn-primary"
              >
                <span>Contact me</span>
                <span className="hero-btn-chip" aria-hidden="true">→</span>
              </motion.button>

              <motion.button
                type="button"
                onClick={onSeeWork}
                whileHover={{ y: -2 }}
                className="hero-btn-secondary"
              >
                See my work
              </motion.button>
            </div>
          </div>
        </div>

        {/* Right column: full-height portrait focal point */}
        <div className="hero__stage">
          <div
            ref={figRef}
            className="fig portrait-image"
            role="button"
            tabIndex={0}
            aria-label="Open Manshi's ability card"
            onClick={onAbility}
            onKeyDown={(e) => {
              if (e.key === "Enter" || e.key === " ") {
                e.preventDefault();
                onAbility();
              }
            }}
            onMouseMove={(e) => {
              if (showFullColour) return;
              const rect = e.currentTarget.getBoundingClientRect();
              setHasInteracted(true);
              mouseX.set(e.clientX - rect.left);
              mouseY.set(e.clientY - rect.top);
            }}
            onMouseLeave={() => {
              if (showFullColour) return;
              resetToClutch();
            }}
          >
            {showFullColour ? (
              <picture>
                <source type="image/webp" srcSet={PORTRAIT_SRCSET} sizes={PORTRAIT_SIZES} />
                <img
                  src="/portfolio/manshi-portrait.webp"
                  alt={PORTRAIT_ALT}
                  className="portrait-cutout"
                />
              </picture>
            ) : (
              <>
                <picture>
                  <source type="image/webp" srcSet={PORTRAIT_SRCSET} sizes={PORTRAIT_SIZES} />
                  <img
                    src="/portfolio/manshi-portrait.webp"
                    alt={PORTRAIT_ALT}
                    className="portrait-cutout grayscale"
                  />
                </picture>
                <picture>
                  <source type="image/webp" srcSet={PORTRAIT_SRCSET} sizes={PORTRAIT_SIZES} />
                  <motion.img
                    src="/portfolio/manshi-portrait.webp"
                    alt=""
                    aria-hidden="true"
                    className="portrait-cutout"
                    style={{ maskImage: revealMask, WebkitMaskImage: revealMask }}
                  />
                </picture>
              </>
            )}

            {/* Anchored to left-middle of figure, never covering face or clutch */}
            <motion.span
              aria-hidden="true"
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.45 }}
              whileHover={{ scale: 1.04, y: -2 }}
              className="ability-pill"
              onClick={(e) => {
                e.stopPropagation();
                onAbility();
              }}
            >
              My ability card
            </motion.span>
          </div>
        </div>
      </div>

      {/* Inset hairline divider + 3-column hero footer strip */}
      <div className="hero__footer">
        <div className="hero__footer-rule" />
        <div className="hero__footer-bar">
          <span>TEXTILE DESIGN STUDENT</span>
          <span className="hero__footer-center">NIFT DAMAN · INDIA</span>
          <button type="button" onClick={scrollToWork} className="hero__footer-scroll">
            SCROLL TO EXPLORE <span aria-hidden="true">↓</span>
          </button>
        </div>
      </div>
    </section>
  );
}
