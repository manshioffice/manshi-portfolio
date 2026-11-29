import { useEffect, useState } from "react";
import { motion } from "framer-motion";

const collections = [
  { id: "textile", collection: "fluidity" as const, title: "FLUIDITY IN FORM", heading: "Fluidity in Form: Water & Its Elements", plaque: "FLUIDITY\nIN FORM", desc: "Five handmade bags translate rain, waves, ripples and coastlines into surface and form.", eyebrow: "PROJECT 01 · TEXTILE & ACCESSORIES", points: ["Designed and constructed from scratch", "Hand embroidery, appliqué and beadwork", "Water-inspired fabric manipulation"], style: "navy" },
  { id: "apparel", collection: "videsi" as const, title: "VIDESI NARI", heading: "Videsi Nari: Neo-Mughal Tropical", plaque: "VIDESI NARI", desc: "A playful, maximalist fashion-print collection inspired by Indian art, flora, fauna and heritage.", eyebrow: "PROJECT 02 · FASHION PRINTS", points: ["Inspired by House of Masaba's design language", "Bold florals and quirky illustrations", "Contemporary placement prints and looks"], style: "plum" },
  { id: "surface", collection: "bagh" as const, title: "BAGH-E-HIND", heading: "Bagh-E-Hind", plaque: "BAGH-E-HIND", desc: "Contemporary Indian botanical prints draw on Mughal gardens, native flora and architectural geometry.", eyebrow: "PROJECT 03 · HOME TEXTILES", points: ["Botanical motif and repeat development", "Garden geometry and colour studies", "Prints presented in bedroom settings"], style: "sage" },
  { id: "accessories", collection: "echoes" as const, title: "ECHOES OF KANAKAVATHI", heading: "Echoes of Kanakavathi: Folklore Reimagined", plaque: "ECHOES OF\nKANAKAVATHI", desc: "A self-styled editorial reimagines South Indian royal attire with a crimson-and-gold drape and temple jewellery.", eyebrow: "PROJECT 04 · MODEL & WARDROBE STYLING", points: ["Model, stylist and creative direction: Manshi", "Kantara: Chapter 1 inspired", "Photography: Tanishka Tomar (@thestreeclicks)"], style: "rust" },
];

const surfaces: Record<string, string> = {
  navy: "repeating-linear-gradient(90deg,rgba(201,211,232,.08) 0 1px,transparent 1px 5px),linear-gradient(110deg,#304569 0%,#182746 48%,#253958 100%)",
  sage: "repeating-linear-gradient(90deg,rgba(229,237,216,.08) 0 1px,transparent 1px 5px),linear-gradient(110deg,#809378 0%,#596c59 48%,#73846d 100%)",
  plum: "repeating-linear-gradient(90deg,rgba(230,208,221,.07) 0 1px,transparent 1px 5px),linear-gradient(110deg,#63495a 0%,#382833 48%,#514050 100%)",
  rust: "repeating-linear-gradient(90deg,rgba(255,219,183,.09) 0 1px,transparent 1px 5px),linear-gradient(110deg,#a75d39 0%,#763d28 48%,#a05130 100%)",
};

type DoorItem = typeof collections[number];

function Door({ item, index, focused, onFocus, onOpen, autoOpenToken }: { item: DoorItem; index: number; focused: boolean; onFocus: (id: string) => void; onOpen: (id: DoorItem["collection"]) => void; autoOpenToken: number | null }) {
  const [open, setOpen] = useState(false);
  const enter = () => {
    if (open) return;
    setOpen(true);
    window.setTimeout(() => onOpen(item.collection), 700);
  };
  useEffect(() => {
    if (autoOpenToken === null) return;
    onFocus(item.id);
    enter();
  }, [autoOpenToken]);
  const light = item.style === "sage" ? "#cce0b8" : item.style === "navy" ? "#8eb8ff" : item.style === "plum" ? "#d6a7cd" : "#ffc093";
  return <div className={`door-space ${focused ? "door-on" : ""}`}>
    <div style={{ background: `radial-gradient(ellipse at 50% 70%,${light} 0%,transparent 70%)` }} className={`door-glow ${focused ? "is-on" : ""}`} />
    <div className="door-frame absolute inset-x-[7%] bottom-0 top-1 rounded-t-[48%] border border-[#9c9286]/60 bg-[linear-gradient(145deg,#4a4542,#201e1d_55%,#36312f)] p-[7px] shadow-[0_18px_38px_rgba(0,0,0,.48),inset_0_1px_1px_rgba(255,255,255,.2)]">
      <motion.button data-cursor="open" aria-label={`Enter ${item.heading}`} onClick={enter} onFocus={() => onFocus(item.id)} onHoverStart={() => onFocus(item.id)} animate={{ rotateY: open ? -105 : focused ? -9 : 0 }} transition={{ type: "spring", stiffness: 240, damping: 22 }} style={{ transformOrigin: "0% 50%", transformStyle: "preserve-3d", background: surfaces[item.style] }} className={`door-leaf relative flex h-full w-full flex-col items-center justify-center overflow-hidden rounded-t-[47%] border border-white/20 px-4 text-center ${item.style} shadow-[inset_0_1px_20px_rgba(255,255,255,.08),0_15px_30px_rgba(0,0,0,.38)]`}>
        <span className="door-grooves pointer-events-none absolute inset-0 rounded-t-[47%]" />
        <span className="absolute inset-[14px] rounded-t-[47%] border border-white/20" />
        <span className="absolute inset-[22px] rounded-t-[47%] border border-black/20" />
        <span className="door-plaque absolute left-1/2 top-[31%] z-10 flex min-h-[31px] min-w-[100px] -translate-x-1/2 items-center justify-center border border-[#f0d488] bg-[linear-gradient(180deg,#f6e2a7,#c5a14a_58%,#947339)] px-2 py-1 font-mono text-[8px] font-semibold leading-[1.15] tracking-[.12em] text-[#302617] shadow-[0_3px_10px_rgba(0,0,0,.35)]">{item.plaque}</span>
        <span className="absolute right-[14%] top-[63%] flex h-2 w-10 items-center justify-end rounded-full border border-[#f2d487] bg-[linear-gradient(180deg,#ffe9a6,#987334)] shadow-[0_2px_7px_rgba(0,0,0,.5)]"><i className="mr-[-5px] h-3.5 w-3.5 rounded-full border border-[#d8b765] bg-[radial-gradient(circle_at_30%_25%,#ffe5a0,#987132_60%,#59411f)]" /></span>
        <span className="absolute right-[13%] top-[70%] flex h-4 w-[7px] items-center justify-center rounded-[3px] border border-[#c9a458] bg-[linear-gradient(90deg,#5a421d,#e3c06b,#513a18)]"><i className="h-1.5 w-[2px] rounded-full bg-[#21180d]" /></span>
        {focused && <motion.span initial={{ opacity: 0, x: 8 }} animate={{ opacity: 1, x: 0 }} className="door-enter absolute right-[-4px] top-[39%] z-20 whitespace-nowrap rounded-full bg-[#eee9df] px-3 py-2 font-sans text-[10px] font-medium text-[#1a1818] shadow-lg">Click to enter</motion.span>}
      </motion.button>
    </div>
  </div>;
}

export default function Doors({ onOpen, onBack, showTopButton = false, openDoor }: { onOpen: (collection: "fluidity" | "videsi" | "bagh" | "echoes") => void; onBack: () => void; showTopButton?: boolean; openDoor?: { id: string; token: number } | null }) {
  const [focusedId, setFocusedId] = useState<string | null>(null);
  const focused = collections.find((item) => item.id === focusedId);
  return <section className="doors-screen relative flex min-h-[calc(100svh-62px)] flex-col px-6 pb-[5.5rem] pt-4 md:px-[7.2vw]">
    <div className="doors-heading mx-auto mb-10 mt-2 w-full max-w-[1200px] text-center md:mb-12">
      <h2 className="font-sans text-[38px] font-black leading-[.98] tracking-[-.065em] text-[var(--fg)] sm:text-5xl md:text-6xl lg:text-[68px]">Magic happens behind the doors</h2>
    </div>
    <div onPointerLeave={() => setFocusedId(null)} className={`doors-grid relative mx-auto grid w-full max-w-[1180px] grid-cols-2 items-end gap-x-4 gap-y-8 sm:gap-x-7 lg:grid-cols-4 lg:gap-x-5 ${focused ? "has-focus" : ""}`}>
      {collections.map((item, index) => <Door key={item.id} item={item} index={index} focused={focusedId === item.id} onFocus={setFocusedId} onOpen={onOpen} autoOpenToken={openDoor?.id === item.id ? openDoor.token : null} />)}
      {focused && <motion.aside key={focused.id} data-door={focused.id} initial={{ opacity: 0, x: 10 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: .22, ease: [.22, 1, .36, 1] }} className="door-detail" aria-live="polite">
        <h3 className="font-sans text-3xl font-bold tracking-[-.045em] text-[var(--doors-title)] md:text-4xl">{focused.heading}</h3>
        <p className="mt-2 font-mono text-[9px] font-bold tracking-[.18em] text-[var(--doors-muted)] md:text-[10px]">{focused.eyebrow}</p>
        <ul className="mt-4 flex flex-col gap-2.5 text-[12px] font-medium text-[var(--doors-copy)] md:text-sm">{focused.points.map((point) => <li key={point} className="flex items-center gap-3"><span className="grid h-[18px] w-[18px] shrink-0 place-items-center rounded-full bg-[#d4c1c2] text-[10px] font-bold text-[#251e1f]">✓</span>{point}</li>)}</ul>
      </motion.aside>}
    </div>
    {showTopButton && <button onClick={onBack} aria-label="Back to top" className="door-back fixed bottom-6 right-6 z-40 grid h-12 w-12 place-items-center rounded-full bg-[#eee9df] text-xl text-[#1A1818] shadow-lg transition-transform hover:scale-105">↑</button>}
  </section>;
}
