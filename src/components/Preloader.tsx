import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";

const cards = [
  { title: "Manshi Kholi", tone: "loader-card-name" },
  { title: "Fluidity in Form", tone: "loader-card-textile" },
  { title: "Videsi Nari", tone: "loader-card-surface" },
  { title: "Bagh-E-Hind", tone: "loader-card-apparel" },
  { title: "Echoes of Kanakavathi", tone: "loader-card-craft" },
  { title: "Textile · Fashion Prints · Home Textiles · Styling", tone: "loader-card-illustration" },
];

export default function Preloader({ onComplete }: { onComplete: () => void }) {
  const [percent, setPercent] = useState(0);
  const [done, setDone] = useState(false);

  useEffect(() => {
    let frame = 0;
    let finishTimer = 0;
    const start = performance.now();
    const duration = 3000;
    const tick = (now: number) => {
      const linear = Math.min(1, (now - start) / duration);
      const value = Math.min(100, Math.round((1 - Math.pow(1 - linear, 1.45)) * 100));
      setPercent(value);
      if (value < 100) frame = requestAnimationFrame(tick);
      else finishTimer = window.setTimeout(() => setDone(true), 240);
    };
    frame = requestAnimationFrame(tick);
    return () => { cancelAnimationFrame(frame); window.clearTimeout(finishTimer); };
  }, []);

  return <AnimatePresence onExitComplete={onComplete}>
    {!done && <motion.div
      initial={{ opacity: 1 }}
      exit={{ y: "-100%" }}
      transition={{ duration: .8, ease: [.76, 0, .24, 1] }}
      className="portfolio-loader"
      aria-label={`Loading portfolio, ${percent}%`}
      role="status"
    >
      <div className="loader-topline"><span><b>Manshi Kholi</b> · Portfolio</span><span>Textile · Fashion Prints · Home Textiles · Styling</span></div>
      <div className="loader-card-stack" aria-hidden="true">
        {cards.map((card, index) => <motion.div
          key={card.title}
          className={`loader-card ${card.tone}`}
          initial={{ y: 0, opacity: index === 0 ? 1 : .45, scale: .985 }}
          animate={{ y: index * 63, opacity: 1, scale: 1 }}
          transition={{ delay: .2 + index * .34, duration: .65, ease: [.16, 1, .3, 1] }}
        ><span>{card.title}</span></motion.div>)}
      </div>
      <div className="loader-progress-copy"><span>OPENING UP THE WORK</span><strong>{String(percent).padStart(3, "0")}</strong></div>
      <div className="loader-progress-track"><motion.span style={{ scaleX: percent / 100 }} /></div>
    </motion.div>}
  </AnimatePresence>;
}
