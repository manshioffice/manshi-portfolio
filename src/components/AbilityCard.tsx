import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useMotionTemplate, useMotionValue, useSpring } from "framer-motion";

const CARD_NAME = "Manshi Kholi";

// TODO: Replace these placeholder ratings with Manshi's real values.
const SKILLS = [
  { name: "Design development", value: 90 },
  { name: "Surface exploration", value: 85 },
  { name: "Digital illustration", value: 85 },
  { name: "Graphic design", value: 80 },
  { name: "Modelling · styling · draping", value: 75 },
] as const;

const SPARKLES = [
  { top: "8%", left: "12%", delay: "0s", size: "7px", dur: "2.4s" },
  { top: "14%", left: "78%", delay: "0.5s", size: "5px", dur: "2.0s" },
  { top: "5%", left: "52%", delay: "1.1s", size: "8px", dur: "2.8s" },
  { top: "22%", left: "92%", delay: "0.3s", size: "5px", dur: "2.2s" },
  { top: "72%", left: "6%", delay: "0.8s", size: "6px", dur: "2.5s" },
  { top: "80%", left: "88%", delay: "1.4s", size: "7px", dur: "2.1s" },
  { top: "90%", left: "42%", delay: "0.6s", size: "5px", dur: "2.6s" },
  { top: "55%", left: "95%", delay: "1.8s", size: "6px", dur: "2.3s" },
  { top: "35%", left: "4%", delay: "1.2s", size: "5px", dur: "2.7s" },
  { top: "92%", left: "16%", delay: "2.0s", size: "6px", dur: "2.0s" },
  { top: "3%", left: "30%", delay: "1.6s", size: "4px", dur: "2.4s" },
  { top: "48%", left: "97%", delay: "0.9s", size: "5px", dur: "2.9s" },
] as const;

const BACKDROP_PARTICLES = Array.from({ length: 42 }, (_, index) => ({
  left: `${(index * 47 + 9) % 100}%`,
  top: `${(index * 71 + 13) % 100}%`,
  size: `${2 + ((index * 13) % 5)}px`,
  opacity: 0.2 + ((index * 17) % 55) / 100,
  duration: `${7 + ((index * 11) % 9)}s`,
  delay: `${-((index * 7) % 15)}s`,
  blur: index % 7 === 0 ? "1.5px" : "0px",
}));

function BackdropParticles() {
  return <>
    {BACKDROP_PARTICLES.map((particle, index) => (
      <span
        key={index}
        aria-hidden="true"
        className="ability-particle"
        style={{
          left: particle.left,
          top: particle.top,
          width: particle.size,
          height: particle.size,
          opacity: particle.opacity,
          filter: `blur(${particle.blur})`,
          animationDuration: particle.duration,
          animationDelay: particle.delay,
        }}
      />
    ))}
  </>;
}

function GlitterSparkles() {
  return <>
    {SPARKLES.map((sparkle, index) => (
      <span
        key={index}
        aria-hidden="true"
        style={{
          position: "absolute",
          top: sparkle.top,
          left: sparkle.left,
          width: sparkle.size,
          height: sparkle.size,
          borderRadius: "1px",
          background: "radial-gradient(circle, rgba(255,255,255,.98) 0%, rgba(130,200,228,.85) 55%, transparent 100%)",
          boxShadow: "0 0 6px 2px rgba(130,200,228,.7), 0 0 12px 4px rgba(8,126,174,.4)",
          animation: `sparkle-drift ${sparkle.dur} ${sparkle.delay} ease-in-out infinite`,
          transform: "scale(0)",
          pointerEvents: "none",
          zIndex: 25,
        }}
      />
    ))}
  </>;
}

function CornerOrnaments() {
  return <svg aria-hidden="true" viewBox="0 0 420 560" preserveAspectRatio="none" className="ability-ornaments">
    <path strokeWidth="1.2" d="M14 86V14h72M14 45c18 0 30-10 31-31m-31 51c29 0 48-20 48-51m-29 72c28-2 47-22 50-50m-30 68c23-5 39-20 45-43M406 86V14h-72m72 31c-18 0-30-10-31-31m31 51c-29 0-48-20-48-51m29 72c-28-2-47-22-50-50m30 68c-23-5-39-20-45-43M14 474v72h72m-72-41c18 0 30 10 31 31m-31-51c29 0 48 20 48 51m-29-72c28 2 47 22 50 50m-30-68c23 5 39 20 45 43m318-15v72h-72m72-41c-18 0-30 10-31 31m31-51c-29 0-48 20-48 51m29-72c-28 2-47 22-50 50m30-68c-23 5-39 20-45 43" />
    <path strokeWidth=".7" d="M21 93h35m-35 5h23m376-5h-35m35 5h-23M21 467h35m-35-5h23m376 5h-35m35-5h-23" />
  </svg>;
}

export default function AbilityCard({ open, onClose }: { open: boolean; onClose: () => void }) {
  const [flipped, setFlipped] = useState(false);
  const closeRef = useRef<HTMLButtonElement>(null);
  const rawX = useMotionValue(0);
  const rawY = useMotionValue(0);
  const rotateX = useSpring(rawX, { stiffness: 240, damping: 24 });
  const rotateY = useSpring(rawY, { stiffness: 240, damping: 24 });
  const dragX = useMotionValue(0);
  const dragY = useMotionValue(0);
  const pointerX = useMotionValue(50);
  const pointerY = useMotionValue(50);
  const glare = useMotionTemplate`radial-gradient(circle at ${pointerX}% ${pointerY}%, rgba(220,250,255,.3), transparent 38%)`;

  useEffect(() => {
    if (!open) {
      setFlipped(false);
      return;
    }
    closeRef.current?.focus();
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        onClose();
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [open, onClose]);

  const track = (event: React.MouseEvent<HTMLDivElement>) => {
    // Forward modal movement so the site custom cursor stays in sync above the overlay.
    window.dispatchEvent(new MouseEvent("mousemove", { clientX: event.clientX, clientY: event.clientY }));
    const rect = event.currentTarget.getBoundingClientRect();
    pointerX.set(((event.clientX - rect.left) / rect.width) * 100);
    pointerY.set(((event.clientY - rect.top) / rect.height) * 100);
    if (!window.matchMedia("(hover: hover) and (pointer: fine)").matches) return;
    rawX.set((.5 - (event.clientY - rect.top) / rect.height) * 14);
    rawY.set(((event.clientX - rect.left) / rect.width - .5) * 14);
  };

  const resetTilt = () => {
    rawX.set(0);
    rawY.set(0);
  };

  return <AnimatePresence>
    {open && <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="ability-backdrop fixed inset-0 z-[90] flex flex-col items-center justify-center overflow-y-auto px-4 py-6"
      role="dialog"
      aria-modal="true"
      aria-label={`${CARD_NAME} ability card`}
      onMouseMoveCapture={track}
    >
      <div className="ability-particles" aria-hidden="true"><BackdropParticles /></div>
      <div className="ability-caption">
        <span>{CARD_NAME}</span>
        <em>Ability card</em>
      </div>
      <button ref={closeRef} onClick={onClose} aria-label="Close ability card" className="ability-close">
        <span aria-hidden="true">×</span> Close
      </button>

      <div className="ability-card-stage">
        <motion.div
          drag
          dragConstraints={{ top: -55, bottom: 55, left: -55, right: 55 }}
          dragElastic={.16}
          dragMomentum={false}
          style={{ x: dragX, y: dragY }}
          onDrag={(_, info) => {
            rawX.set(-info.offset.y * .28);
            rawY.set(info.offset.x * .28);
          }}
          onDragEnd={resetTilt}
          onTap={(event) => {
            if ("pointerType" in event && event.pointerType === "touch") {
              setFlipped((value) => !value);
            }
          }}
          onDoubleClick={() => setFlipped((value) => !value)}
          onMouseMove={track}
          onMouseLeave={resetTilt}
          className="ability-card-shell"
        >
          <motion.div animate={{ rotateY: flipped ? 180 : 0 }} transition={{ type: "spring", stiffness: 180, damping: 22 }} className="preserve-3d relative h-full w-full">
            <motion.div style={{ rotateX, rotateY, transformStyle: "preserve-3d" }} className="preserve-3d relative h-full w-full">
              <article className="backface-hidden ability-card-face ability-card-front absolute inset-0 overflow-hidden">
                <div className="ability-card-border" />
                <CornerOrnaments />
                <GlitterSparkles />
                <div className="ability-card-content">
                  <div className="ability-name"><span>{CARD_NAME}</span></div>
                  <div className="ability-photo-frame">
                    <div className="ability-photo-backdrop" aria-hidden="true" />
                    <img src="/portfolio/manshi-portrait-1600.webp" alt="Portrait of Manshi Kholi" />
                    <motion.div aria-hidden="true" className="ability-photo-glare" style={{ background: glare }} />
                  </div>
                  <div className="ability-divider" />
                  <div className="ability-skills">
                    {SKILLS.map((skill) => {
                      const dotCount = skill.name.startsWith("Modelling") ? 8 : 10;
                      const filledCount = Math.round(skill.value / 100 * dotCount);
                      return <div className="ability-skill-row" key={skill.name}>
                        <span className="ability-skill-name">{skill.name}</span>
                        <span className="ability-skill-meter" aria-label={`${filledCount} of ${dotCount} skill dots`}>
                          {Array.from({ length: dotCount }, (_, index) => <i key={index} className={index < filledCount ? "is-filled" : ""} />)}
                        </span>
                        <strong className="ability-skill-value">{skill.value}</strong>
                      </div>;
                    })}
                  </div>
                  <div className="ability-location">
                    <span><small>based</small><strong>Delhi, India</strong></span>
                    <span><small>studies</small><strong>NIFT Daman</strong></span>
                    <span><small>field</small><strong>Textile Design</strong></span>
                  </div>
                </div>
              </article>
              <article style={{ transform: "rotateY(180deg)" }} className="backface-hidden ability-card-face ability-card-back absolute inset-0 overflow-hidden">
                <div className="ability-card-border" />
                <CornerOrnaments />
                <div className="ability-card-back-content">
                  <span className="ability-back-label">Languages</span>
                  <p>English · Hindi · Marathi · German</p>
                  <span className="ability-back-label">Tools</span>
                  <p>Photoshop · Illustrator · CapCut<br />Claude · Canva · CorelDRAW</p>
                  <a href="https://www.linkedin.com/in/manshi-kholi-172a083a1" target="_blank" rel="noreferrer">Connect on LinkedIn ↗</a>
                </div>
              </article>
            </motion.div>
          </motion.div>
        </motion.div>
        <p className="ability-hint">
          <span className="ability-hint-desktop">HOVER TO TILT · DRAG TO ROTATE · DOUBLE-CLICK TO FLIP</span>
          <span className="ability-hint-touch">TAP TO FLIP</span>
        </p>
      </div>
    </motion.div>}
  </AnimatePresence>;
}
