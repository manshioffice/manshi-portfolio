import { useEffect, useState } from "react";
import { motion } from "framer-motion";

type Props = {
  onHire: () => void;
  onSeeWork: () => void;
  onHome: () => void;
  onStory: () => void;
  onProject?: (id: string) => void;
};

function getLocalTime(date: Date) {
  return new Intl.DateTimeFormat("en-IN", { hour: "numeric", minute: "2-digit", hour12: true }).format(date).toLowerCase().replace(/\s/g, "");
}

export default function ContactFooter({ onHire, onSeeWork, onHome, onStory, onProject }: Props) {
  const [time, setTime] = useState(() => getLocalTime(new Date()));
  useEffect(() => {
    const timer = window.setInterval(() => setTime(getLocalTime(new Date())), 60_000);
    return () => window.clearInterval(timer);
  }, []);

  const openProject = (id: string) => {
    if (onProject) onProject(id);
    else onSeeWork();
  };

  return <section id="contact" className="contact-section" aria-label="Contact and footer">
    <div className="contact-shell">
      <div className="contact-main">
        <p className="contact-availability"><i /> CONTACT · DELHI, INDIA</p>
        <h2>Have a project in mind?<br /><span>Let&apos;s connect.</span></h2>
        <p className="contact-intro">For enquiries about textile design, fashion prints, home textiles, modelling or styling, contact me at Manshi@nift.ac.in.</p>
        <div className="contact-actions">
          <button type="button" className="contact-primary" onClick={onHire}>Get in touch <span aria-hidden="true">↗</span></button>
          <button type="button" className="contact-secondary" onClick={onSeeWork}>See my work</button>
        </div>
      </div>

      <footer className="contact-footer">
        <div className="contact-footer-grid">
          <div className="contact-footer-work"><h3>WORK</h3><div className="contact-work-links">
            <button onClick={() => openProject("textile")}>Fluidity in Form</button><button onClick={() => openProject("apparel")}>Videsi Nari</button><button onClick={() => openProject("surface")}>Bagh-E-Hind</button><button onClick={() => openProject("accessories")}>Echoes of Kanakavathi</button><button onClick={onSeeWork}>All Projects</button>
          </div></div>
          <div><h3>NAVIGATE</h3><ul><li><button onClick={onHome}>Home</button></li><li><button onClick={onStory}>My story</button></li><li><button onClick={onHire}>Contact</button></li></ul></div>
          <div><h3>CONTACT</h3><ul><li><a href="mailto:Manshi@nift.ac.in">Manshi@nift.ac.in</a></li><li><a href="tel:+917011736894">+91 7011736894</a></li><li><a href="https://www.linkedin.com/in/manshi-kholi-172a083a1" target="_blank" rel="noreferrer">LinkedIn ↗</a></li></ul></div>
          <div><h3>BASED IN</h3><ul><li>Delhi, India</li><li>NIFT Daman</li><li>Local time {time}</li></ul></div>
        </div>
        <div className="contact-footer-bottom"><span>© {new Date().getFullYear()} Manshi Kholi · Textile Design</span><span>Portfolio · NIFT Daman</span><button type="button" onClick={onHome}>Back to top ↑</button></div>
      </footer>
    </div>
  </section>;
}
