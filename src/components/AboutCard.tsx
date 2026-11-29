import { useRef, useState } from "react";
import { motion, useMotionTemplate, useMotionValue, useSpring } from "framer-motion";

const story = "I'm Manshi Kholi, a third-year Textile Design student at NIFT Daman. I love exploring creativity through colours, prints, patterns and surface embellishments, and experimenting with textures and techniques to turn simple ideas into unique textile stories.";

export default function AboutCard() {
  const [flipped, setFlipped] = useState(false);
  const cardRef = useRef<HTMLButtonElement>(null);
  const rawX = useMotionValue(0);
  const rawY = useMotionValue(0);
  const rotateX = useSpring(rawX, { stiffness: 260, damping: 22 });
  const rotateY = useSpring(rawY, { stiffness: 260, damping: 22 });
  const lightX = useMotionValue(50);
  const lightY = useMotionValue(50);
  const sheen = useMotionTemplate`radial-gradient(circle at ${lightX}% ${lightY}%, rgba(255,255,255,.75), transparent 56%)`;

  const onMove = (event: React.MouseEvent<HTMLButtonElement>) => {
    const bounds = cardRef.current?.getBoundingClientRect();
    if (!bounds) return;
    const x = (event.clientX - bounds.left) / bounds.width;
    const y = (event.clientY - bounds.top) / bounds.height;
    rawX.set((0.5 - y) * 24);
    rawY.set((x - 0.5) * 24);
    lightX.set(x * 100);
    lightY.set(y * 100);
  };

  return (
    <div className="h-[220px] w-full max-w-[390px] [perspective:1200px] md:h-[240px]">
      <motion.button ref={cardRef} type="button" data-cursor="flip" aria-label={flipped ? "Show card front" : "Flip to read about Manshi"} onClick={() => setFlipped(!flipped)} onMouseMove={onMove} onMouseLeave={() => { rawX.set(0); rawY.set(0); lightX.set(50); lightY.set(50); }} animate={{ rotateY: flipped ? 180 : 0 }} transition={{ type: "spring", stiffness: 180, damping: 22 }} className="preserve-3d relative h-full w-full rounded-2xl text-left">
        <motion.div style={{ rotateX, rotateY, transformStyle: "preserve-3d", perspective: 1200 }} className="absolute inset-0">
          <div className="backface-hidden absolute inset-0 flex flex-col justify-between overflow-hidden rounded-2xl border border-[var(--border)] bg-[var(--card)] p-6 shadow-[0_18px_45px_rgba(48,39,29,0.13)]">
            <motion.div className="pointer-events-none absolute inset-0" style={{ background: sheen }} />
            <div className="relative flex items-start justify-between"><span className="font-mono text-[10px] uppercase tracking-[0.25em] text-[var(--muted)]">Textile Design · NIFT Daman</span><span className="rotate-12 text-2xl" aria-hidden="true">✳</span></div>
            <div className="relative"><p className="font-display text-3xl font-medium">About me</p><p className="mt-2 text-sm text-[var(--muted)]">A little about the hands and heart behind the work <span className="text-[var(--accent)]">↗</span></p></div>
            <span className="absolute right-5 top-1/2 h-2.5 w-2.5 -translate-y-1/2 rounded-full bg-[var(--accent)] shadow-[0_0_0_4px_var(--bg)]" />
          </div>
          <div style={{ transform: "rotateY(180deg)" }} className="backface-hidden absolute inset-0 flex flex-col justify-center overflow-hidden rounded-2xl border border-[var(--border)] bg-[var(--card)] p-6 shadow-[0_18px_45px_rgba(48,39,29,0.13)]">
            <span className="mb-3 font-mono text-[10px] uppercase tracking-[0.25em] text-[var(--accent)]">The maker</span>
            <p className="text-[13px] leading-relaxed text-[var(--muted)]">{story}</p>
          </div>
        </motion.div>
      </motion.button>
    </div>
  );
}
