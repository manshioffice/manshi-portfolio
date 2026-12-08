import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ChevronLeft, ChevronRight } from "lucide-react";

type Collection = "fluidity" | "videsi" | "bagh" | "echoes";
type Slide = { page: number; name: string; note: string };
type Project = { title: string; kicker: string; body: string; slides: Slide[] };

const makeSlides = (pages: number[], names: Record<number, string>, notes: Record<number, string> = {}) => pages.map((page) => ({
  page,
  name: names[page] ?? `Project spread ${page}`,
  note: notes[page] ?? "Page from Manshi Kholi’s 2026 portfolio.",
}));

const projects: Record<Collection, Project> = {
  fluidity: {
    title: "Fluidity in Form: Water & Its Elements",
    kicker: "Project 1 · Textile and accessories",
    body: "Inspired by the lifecycle and states of water, this capsule collection translates aquatic movement, precipitation and coastal ecosystems into wearable art. Fabric manipulation, dimensional hand embroidery and organic materials explore how water interacts with light, wind and earth.",
    slides: makeSlides([4, 5, 6, 7, 8, 9, 10, 11], {
      4: "Collection concept",
      5: "Water · mind map, raw element sketches and motif development",
      6: "Water mood and inspiration board",
      7: "Bag 1 · Rain cloud drawstring bag",
      8: "Bag 2 · Raindrop pearl clutch",
      9: "Bag 3 · Coastal crossbody pouch",
      10: "Bag 4 · Sunset ripple bag",
      11: "Bag 5 · Waves and starfish clutch",
    }, {
      4: "Water is weightless yet powerful, fluid yet structured, serene yet untamed.",
      5: "Mind map, water-element sketches, motif development, surface and material exploration, and embellishment studies.",
      7: "A handmade drawstring bag with cloud appliqué, beadwork and pearl-like rain fringe.",
      8: "An ivory clutch with pearl embellishment, scalloped loops and suspended droplet beads.",
      9: "A denim pouch with a sailboat, embroidered waves, lace, shells and wooden details.",
      10: "A dual-sided satin bag with beaded ripples, a gold horizon and cascading pearl strands.",
      11: "A beaded ocean-inspired clutch with a starfish motif and sculptural wave smocking.",
    }),
  },
  videsi: {
    title: "Videsi Nari · Neo-Mughal Tropicalet",
    kicker: "Project 2 · Fashion prints",
    body: "Inspired by House of Masaba’s contemporary interpretation of Indian culture, this print collection brings together traditional Indian elements, playful motifs, vibrant colours and modern silhouettes. The project explores bold florals, quirky illustrations and contemporary placement prints.",
    slides: makeSlides(Array.from({ length: 10 }, (_, i) => i + 12), {
      12: "Videsi Nari · Neo-Mughal Tropicalet",
      13: "House of Masaba inspiration",
      14: "Pop-Mughal mood board",
      15: "Motifs and colour palette",
      16: "Print collection · colourways",
      17: "Fashion looks 1–4",
      18: "Print collection · layouts",
      19: "Fashion looks 5–8",
      20: "Print collection · layouts",
      21: "Fashion looks 9–12",
    }),
  },
  bagh: {
    title: "Bagh-E-Hind",
    kicker: "Project 3 · Contemporary Indian botanical",
    body: "A contemporary interpretation of India’s garden heritage, inspired by Mughal gardens, Indian flora, traditional floral compositions and architectural landscapes. Organic botanical forms meet structured garden geometry in seamless prints for modern bedrooms.",
    slides: makeSlides(Array.from({ length: 16 }, (_, i) => i + 22), {
      22: "Bagh-E-Hind · Contemporary Indian botanical",
      23: "Mood and inspiration board",
      24: "Repeat, coordinates and motif sizes",
      25: "Mockup 1 · Colourways",
      26: "Repeat, coordinates and motif sizes",
      27: "Mockup 2 · Colourways",
      28: "Repeat, coordinates and motif sizes",
      29: "Mockup 3 · Colourways",
      30: "Repeat, coordinates and motif sizes",
      31: "Mockup 4 · Colourways",
      32: "Repeat, coordinates and motif sizes",
      33: "Mockup 5 · Colourways",
      34: "Repeat, coordinates and motif sizes",
      35: "Mockup 6 · Colourways",
      36: "Repeat, coordinates and motif sizes",
      37: "Mockup 7 · Colourways",
    }, {
      24: "Single repeat size: 64 cm by 64 cm. Full layout shown on A4, not at actual size.",
      26: "Single repeat size: 64 cm by 64 cm. Full layout shown on A4, not at actual size.",
      28: "Single repeat size: 64 cm by 64 cm. Full layout shown on A4, not at actual size.",
      30: "Single repeat size: 64 cm by 64 cm. Full layout shown on A4, not at actual size.",
      32: "Single repeat size: 64 cm by 64 cm. Full layout shown on A4, not at actual size.",
      34: "Single repeat size: 64 cm by 64 cm. Full layout shown on A4, not at actual size.",
      36: "Single repeat size: 64 cm by 64 cm. Full layout shown on A4, not at actual size.",
    }),
  },
  echoes: {
    title: "Echoes of Kanakavathi: Folklore Reimagined",
    kicker: "Project 4 · Model and wardrobe stylist",
    body: "Inspired by the divine period-drama aesthetic of Kantara: Chapter 1, this self-styled editorial reinterprets traditional South Indian royal attire. The look pairs a crimson-and-gold brocade silk dhoti drape with a contemporary strapless blouse and antique temple jewellery.",
    slides: makeSlides([38, 39, 40, 41], {
      38: "Concept note and full credits",
      39: "Echoes of Kanakavathi · editorial",
      40: "Portrait studies",
      41: "Styling and detail studies",
    }, {
      38: "Model, stylist, creative direction, hair and makeup: Manshi. Photographer: Tanishka Tomar (@thestreeclicks).",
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
