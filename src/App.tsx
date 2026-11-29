import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import Preloader from "./components/Preloader";
import Header from "./components/Header";
import Hero from "./components/Hero";
import Doors from "./components/Doors";
import StoryTimeline from "./components/StoryTimeline";
import ContactFooter from "./components/ContactFooter";
import CollectionStage from "./components/CollectionStage";
import HireMeModal from "./components/HireMeModal";
import AbilityCard from "./components/AbilityCard";
import CustomCursor from "./components/CustomCursor";

type Collection = "fluidity" | "videsi" | "bagh" | "echoes";
type Theme = "morning" | "night";
type Page = "home" | "collection";

export default function App() {
  const [theme, setTheme] = useState<Theme>(() => localStorage.getItem("mk-theme") === "night" ? "night" : "morning");
  const [page, setPage] = useState<Page>("home");
  const [collection, setCollection] = useState<Collection | null>(null);
  const [hireOpen, setHireOpen] = useState(false);
  const [abilityOpen, setAbilityOpen] = useState(false);
  const [preloaderVisible, setPreloaderVisible] = useState(true);
  const [doorsVisible, setDoorsVisible] = useState(false);
  const [storyVisible, setStoryVisible] = useState(false);
  const [doorRequest, setDoorRequest] = useState<{ id: string; token: number } | null>(null);
  const doorRequestSequence = useRef(0);
  const doorNavigationSequence = useRef(0);

  useLayoutEffect(() => {
    document.body.dataset.theme = theme;
    document.documentElement.dataset.mode = theme === "night" ? "dark" : "light";
    localStorage.setItem("mk-theme", theme);
  }, [theme]);

  useEffect(() => {
    if (page !== "home") { setDoorsVisible(false); setStoryVisible(false); return; }
    const doors = document.getElementById("doors");
    const story = document.getElementById("story");
    if (!doors || !story) return;
    const observer = new IntersectionObserver((entries) => entries.forEach((entry) => {
      if (entry.target.id === "doors") setDoorsVisible(entry.isIntersecting);
      if (entry.target.id === "story") setStoryVisible(entry.isIntersecting);
    }), { threshold: .15 });
    observer.observe(doors);
    observer.observe(story);
    return () => observer.disconnect();
  }, [page]);

  const showDoors = () => {
    const returningFromCollection = page === "collection";
    if (returningFromCollection) setPage("home");
    window.setTimeout(() => {
      const section = document.getElementById("doors");
      if (!section) return;
      const top = section.getBoundingClientRect().top + window.scrollY - 62;
      window.scrollTo({ top, behavior: "smooth" });
    }, returningFromCollection ? 520 : 60);
  };
  const navigateToDoor = (doorId: string) => {
    const returningFromCollection = page === "collection";
    const sequence = ++doorNavigationSequence.current;
    if (returningFromCollection) setPage("home");
    window.setTimeout(() => {
      if (sequence !== doorNavigationSequence.current) return;
      const section = document.getElementById("doors");
      if (!section) return;
      const top = section.getBoundingClientRect().top + window.scrollY - 62;
      const openTarget = () => {
        if (sequence !== doorNavigationSequence.current) return;
        setDoorRequest({ id: doorId, token: ++doorRequestSequence.current });
      };
      if (Math.abs(top - window.scrollY) < 8) { openTarget(); return; }
      let finished = false;
      const finishScroll = () => {
        if (finished) return;
        finished = true;
        openTarget();
      };
      window.addEventListener("scrollend", finishScroll, { once: true });
      window.setTimeout(finishScroll, 1100);
      window.scrollTo({ top, behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
    }, returningFromCollection ? 520 : 60);
  };
  const showStory = () => {
    const returningFromCollection = page === "collection";
    if (returningFromCollection) setPage("home");
    window.setTimeout(() => {
      const section = document.getElementById("story");
      if (!section) return;
      const top = section.getBoundingClientRect().top + window.scrollY - 62;
      window.scrollTo({ top, behavior: "smooth" });
    }, returningFromCollection ? 520 : 60);
  };
  const showContact = () => {
    const returningFromCollection = page === "collection";
    if (returningFromCollection) setPage("home");
    window.setTimeout(() => {
      const section = document.getElementById("contact");
      if (!section) return;
      const top = section.getBoundingClientRect().top + window.scrollY - 62;
      window.scrollTo({ top, behavior: "smooth" });
    }, returningFromCollection ? 520 : 60);
  };
  const goHome = () => {
    const returningFromCollection = page === "collection";
    if (returningFromCollection) setPage("home");
    window.setTimeout(() => window.scrollTo({ top: 0, behavior: "smooth" }), returningFromCollection ? 520 : 60);
  };

  return <div className="min-h-screen bg-[var(--bg)] text-[var(--fg)]">
    {preloaderVisible && <Preloader onComplete={() => setPreloaderVisible(false)} />}
    <CustomCursor />
    <Header theme={theme} onThemeChange={setTheme} onNavigate={(target) => {
      if (target === "home") goHome();
      if (target === "textile" || target === "surface" || target === "apparel" || target === "accessories") navigateToDoor(target);
      if (target === "story") showStory();
      if (target === "contact") showContact();
    }} />
    <main>
      <AnimatePresence mode="wait">
        {page === "home" && <motion.div key="home" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0, y: -24 }} transition={{ duration: .45 }}>
          <Hero onHire={() => setHireOpen(true)} onSeeWork={showDoors} onAbility={() => setAbilityOpen(true)} />
          <div id="doors"><Doors showTopButton={doorsVisible} openDoor={doorRequest} onBack={goHome} onOpen={(selected) => { setDoorRequest(null); setCollection(selected); setPage("collection"); }} /></div>
          <StoryTimeline showTopButton={storyVisible} onBack={goHome} />
          <ContactFooter onHire={() => setHireOpen(true)} onSeeWork={showDoors} onHome={goHome} onStory={showStory} onProject={navigateToDoor} />
        </motion.div>}
        {page === "collection" && collection && <motion.div key={`collection-${collection}`} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 20 }} transition={{ duration: .4 }} className="fixed inset-0 z-[70] overflow-y-auto bg-[var(--bg)] pt-[62px]">
          <CollectionStage collection={collection} onBack={showDoors} />
        </motion.div>}
      </AnimatePresence>
    </main>
    <HireMeModal open={hireOpen} onClose={() => setHireOpen(false)} />
    <AbilityCard open={abilityOpen} onClose={() => setAbilityOpen(false)} />
  </div>;
}
