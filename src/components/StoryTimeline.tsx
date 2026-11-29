import { useEffect, useRef, useState } from "react";
import { motion } from "framer-motion";

const chapters = [
  { period: "2026 · FASHION SHOW", title: "First place in fashion", subtitle: "Fashion show recognition", points: ["Secured 1st place in the fashion show.", "A recognition of work in fashion and design."] },
  { period: "2025 · SPECTRUM FASHION SHOW", title: "Winner and showstopper", subtitle: "Spectrum Fashion Show", points: ["Secured 1st place.", "Honored as the showstopper."] },
  { period: "2024–2028 · NIFT DAMAN", title: "Textile Design", subtitle: "National Institute of Fashion Technology, Daman", points: ["Third-year Textile Design student.", "Exploring colour, print, pattern, surface embellishment, texture and technique."] },
  { period: "2016–2022 · DELHI", title: "Rajkiya Sarvodaya Kanya Vidyalaya", subtitle: "Education", points: ["Studied at Rajkiya Sarvodaya Kanya Vidyalaya, Delhi."] },
  { period: "PRACTICE · TEXTILE & IMAGE", title: "A hands-on design practice", subtitle: "Skills and interests", points: ["Design development, critical thinking and surface exploration.", "Digital illustration, graphic design, modelling, styling and draping."] },
];

type Props = { showTopButton: boolean; onBack: () => void };

export default function StoryTimeline({ showTopButton, onBack }: Props) {
  const [active, setActive] = useState(0);
  const entriesRef = useRef<(HTMLElement | null)[]>([]);

  useEffect(() => {
    const observer = new IntersectionObserver((entries) => {
      const visible = entries.filter((entry) => entry.isIntersecting).sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0];
      if (!visible) return;
      const index = Number((visible.target as HTMLElement).dataset.chapter);
      if (Number.isFinite(index)) setActive(index);
    }, { rootMargin: "-22% 0px -34% 0px", threshold: [0, .15, .35, .6] });
    entriesRef.current.forEach((entry) => entry && observer.observe(entry));
    return () => observer.disconnect();
  }, []);

  return <section id="story" className="story-section" aria-label="Manshi's education, recognition and skills">
    <div className="story-inner">
      <aside className="story-dial" aria-live="polite">
        <div className="story-orbit" aria-hidden="true"><span /><span /><span /></div>
        <div className="story-dial-copy">
          <p className="story-kicker"><i /> About Manshi</p>
          <h2>Learning, making, exploring.</h2>
          <p className="story-tagline">Creating stories through colours, patterns and textures.</p>
          <motion.div key={active} className="story-year" initial={{ opacity: .35, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: .35 }}>{active < 2 ? "202" + (6 - active) : active === 2 ? "NIFT" : active === 3 ? "DELHI" : "SKILLS"}</motion.div>
          <p className="story-current-period">{chapters[active].period}</p>
          <div className="story-progress"><span aria-hidden="true">↶</span><b>{String(active + 1).padStart(2, "0")} / 05</b><i><span style={{ transform: `scaleX(${(active + 1) / chapters.length})` }} /></i></div>
        </div>
      </aside>

      <div className="story-timeline">
        {chapters.map((chapter, index) => <article key={chapter.title} ref={(node) => { entriesRef.current[index] = node; }} data-chapter={index} className={`story-entry${active === index ? " is-active" : ""}`}>
          <span className="story-node" aria-hidden="true" />
          <p className="story-period">{chapter.period}</p>
          <h3>{chapter.title}</h3>
          <p className="story-subtitle">{chapter.subtitle}</p>
          <ul>{chapter.points.map((point) => <li key={point}>{point}</li>)}</ul>
        </article>)}
      </div>
    </div>
    {showTopButton && <button type="button" className="story-top" aria-label="Back to top" onClick={onBack}>↑</button>}
  </section>;
}
