import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ChevronLeft, ChevronRight } from "lucide-react";

type Collection = "fluidity" | "videsi" | "bagh" | "echoes";
type Slide = { page: number; name: string; note: string };
type Project = { title: string; kicker: string; body: string; slides: Slide[] };

const makeSlides = (pages: number[], names: Record<number, string>, notes: Record<number, string> = {}) => pages.map((page) => ({
  page,
  name: names[page] ?? `Project spread ${page}`,
  note: notes[page] ?? "Portfolio artwork, colour and presentation study.",
}));

const projects: Record<Collection, Project> = {
  fluidity: {
    title: "Fluidity in Form: Water & Its Elements",
    kicker: "Project 01 · Textile and accessories",
    body: "Water is weightless yet powerful, serene yet untamed. This capsule collection translates rain, aquatic movement and coastal landscapes into tactile, wearable work through fabric manipulation, dimensional hand embroidery and organic materials.",
    slides: makeSlides([4, 5, 6, 7, 8, 9, 10], {
      4: "Collection concept",
      5: "Water mood and material board",
      6: "Rain cloud drawstring bag",
      7: "Raindrop pearl clutch",
      8: "Coastal crossbody pouch",
      9: "Sunset ripple bag",
      10: "Waves and starfish clutch",
    }, {
      6: "A black drawstring bag with cloud appliqué, beadwork and long pearl-like rain fringe, made from scratch.",
      7: "An ivory clutch with pearl encrusting, scalloped loops and suspended droplet beads.",
      8: "A denim pouch with sailboat appliqué, embroidered waves, shells and wooden-fence details.",
      9: "A dual-sided satin bag pairing beaded water ripples with cascading pearl strands.",
      10: "A statement clutch combining ocean-colour beadwork, a starfish motif and sculptural wave smocking.",
    }),
  },
  videsi: {
    title: "Videsi Nari: Neo-Mughal Tropical",
    kicker: "Project 02 · Fashion prints",
    body: "A bold Indian maximalist print collection inspired by House of Masaba. Traditional Indian art, flora, fauna and heritage meet playful motifs, vibrant colour combinations and contemporary silhouettes.",
    slides: makeSlides([11, 12, 13, 14, 15, 16, 17], {
      11: "Collection title",
      12: "House of Masaba inspiration",
      13: "Pop-Mughal moodboard",
      14: "Motifs and colour palette",
      15: "Fashion looks 01–04",
      16: "Fashion looks 05–08",
      17: "Fashion looks 09–12",
    }, {
      12: "Brand research informed the collection’s bold florals, quirky illustrations and vibrant palette.",
      14: "Motif and colour studies for contemporary placement prints.",
    }),
  },
  bagh: {
    title: "Bagh-E-Hind",
    kicker: "Project 03 · Contemporary Indian home textiles",
    body: "Inspired by Mughal gardens, Indian flora, traditional floral compositions and architectural landscapes. Organic botanical forms meet structured garden geometry in ornamental, seamless prints designed for modern bedrooms.",
    slides: makeSlides(Array.from({ length: 23 }, (_, i) => i + 18), {
      18: "Collection title",
      19: "Garden and vine inspiration",
      20: "Botanical print compositions",
      21: "Bedroom collection presentation",
      22: "Botanical colourways",
      23: "Print and palette studies",
      24: "Bedroom collection presentation",
      25: "Botanical print compositions",
      26: "Motif and colour studies",
      27: "Bedroom collection presentation",
      28: "Botanical colourways",
      29: "Motif and colour studies",
      30: "Bedroom collection presentation",
      31: "Botanical print compositions",
      32: "Print and palette studies",
      33: "Bedroom collection presentation",
      34: "Botanical colourways",
      35: "Motif and colour studies",
      36: "Bedroom collection presentation",
      37: "Botanical print compositions",
      38: "Print and palette studies",
      39: "Bedroom collection presentation",
      40: "Final print colourways",
    }),
  },
  echoes: {
    title: "Echoes of Kanakavathi: Folklore Reimagined",
    kicker: "Project 04 · Model and wardrobe styling",
    body: "Inspired by the royal aesthetic of Kantara: Chapter 1, this self-styled editorial reinterprets South Indian attire through a modern lens. Crimson-and-gold brocade, a dhoti drape and antique temple jewellery bring historical grandeur and movement together.",
    slides: makeSlides([41, 42, 43, 44], {
      41: "Editorial concept and credits",
      42: "Styling and portrait studies",
      43: "Kanakavathi editorial",
      44: "Kanakavathi editorial details",
    }, {
      41: "Model, stylist, creative direction, hair and makeup: Manshi. Photographer: Tanishka Tomar (@thestreeclicks).",
    }),
  },
};

export default function CollectionStage({ collection, onBack }: { collection: Collection; onBack: () => void }) {
  const project = projects[collection];
  const [selected, setSelected] = useState(0);
  const slide = project.slides[selected];
  const move = (offset: number) => setSelected((index) => (index + offset + project.slides.length) % project.slides.length);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "ArrowLeft") {
        e.preventDefault();
        move(-1);
      } else if (e.key === "ArrowRight") {
        e.preventDefault();
        move(1);
      } else if (e.key === "Escape") {
        e.preventDefault();
        onBack();
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [project.slides.length, onBack]);
  return <section className="collection-stage mx-auto min-h-[calc(100svh-5rem)] max-w-[1440px] px-6 py-12 md:px-12 lg:px-20">
    <button onClick={onBack} className="mb-8 inline-flex items-center gap-2 font-mono text-xs text-[var(--muted)] transition-colors hover:text-[var(--fg)]"><ChevronLeft size={16} /> Back to the projects</button>
    <div className="mb-7 flex flex-wrap items-end justify-between gap-4"><div><span className="font-mono text-[10px] uppercase tracking-[.25em] text-[var(--accent)]">{project.kicker}</span><h2 className="mt-2 max-w-4xl font-display text-4xl font-medium tracking-[-.05em] md:text-6xl">{project.title}</h2></div><span className="font-mono text-xs text-[var(--muted)]">{String(selected + 1).padStart(2, "0")} / {String(project.slides.length).padStart(2, "0")}</span></div>
    <article className="mb-8 max-w-4xl rounded-2xl border border-[var(--border)] bg-[var(--card)] p-5 md:p-7"><p className="font-display text-lg leading-relaxed text-[var(--fg)] md:text-xl">{project.body}</p></article>

    <div className={`runway-stage portfolio-stage project-${collection}`}>
      <div className="portfolio-stage-header"><span>{slide.name}</span><span>PORTFOLIO · PAGE {String(slide.page).padStart(2, "0")}</span></div>
      <AnimatePresence mode="wait">
        <motion.figure key={`${collection}-${slide.page}`} className="portfolio-slide" initial={{ opacity: 0, y: 16, scale: .985 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: -12, scale: .99 }} transition={{ duration: .3 }}>
          <img src={`/portfolio/page-${String(slide.page).padStart(2, "0")}.webp`} alt={`${project.title}: ${slide.name}. ${slide.note}`} />
        </motion.figure>
      </AnimatePresence>
      <p className="portfolio-slide-note">{slide.note}</p>
      <button type="button" className="portfolio-arrow portfolio-arrow-prev" onClick={() => move(-1)} aria-label="Previous portfolio page"><ChevronLeft size={20} /></button>
      <button type="button" className="portfolio-arrow portfolio-arrow-next" onClick={() => move(1)} aria-label="Next portfolio page"><ChevronRight size={20} /></button>
    </div>

    <div className="fabric-selector" aria-label="Select a page from this project">
      {project.slides.map((item, index) => <button key={item.page} type="button" onClick={() => setSelected(index)} aria-label={`Show ${item.name}`} aria-pressed={selected === index} className={`fabric-choice${selected === index ? " is-selected" : ""}`}>
        <span className="portfolio-thumb"><img src={`/portfolio/page-${String(item.page).padStart(2, "0")}.webp`} alt="" /></span>
        <span className="fabric-choice-label">{item.name}</span>
      </button>)}
    </div>
  </section>;
}
