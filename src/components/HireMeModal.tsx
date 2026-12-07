import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowUpRight, ChevronLeft, X } from "lucide-react";

const steps = [
  { title: "Which kind of work interests you?", label: "Project type" },
  { title: "What’s the scope?", label: "Project scope" },
  { title: "When do you need it?", label: "Timeline" },
  { title: "Who are you creating for?", label: "Client type" },
  { title: "How can I reach you?", label: "Contact details" },
];
const choices: Record<number, string[]> = {
  0: ["Fluidity in Form · water-inspired textile and accessories", "Videsi Nari · Neo-Mughal Tropicalet", "Bagh-E-Hind · contemporary Indian botanical", "Echoes of Kanakavathi · model and wardrobe styling", "Other enquiry"],
  1: ["A single design", "A small capsule", "A full collection", "Creative direction", "I’m not sure yet"],
  2: ["Within 2 weeks", "2–4 weeks", "1–2 months", "I’m flexible"],
  3: ["Independent maker", "Brand or business", "Studio or team", "Personal project"],
};
type FormData = { category: string; scope: string; timeline: string; clientType: string; name: string; email: string; message: string };

export default function HireMeModal({ open, onClose }: { open: boolean; onClose: () => void }) {
  const [step, setStep] = useState(0);
  const [data, setData] = useState<FormData>({ category: "", scope: "", timeline: "", clientType: "", name: "", email: "", message: "" });
  const update = (key: keyof FormData, value: string) => setData((current) => ({ ...current, [key]: value }));

  useEffect(() => {
    if (!open) {
      setStep(0);
      return;
    }
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.preventDefault();
        onClose();
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [open, onClose]);

  const submit = (event: React.FormEvent) => {
    event.preventDefault();
    const subject = encodeURIComponent(`Project inquiry — ${data.category || "New project"}`);
    const body = encodeURIComponent(`Name: ${data.name}\nEmail: ${data.email}\nProject: ${data.category}\nScope: ${data.scope}\nTimeline: ${data.timeline}\nClient type: ${data.clientType}\n\n${data.message}`);
    window.location.href = `mailto:manshi@nift.ac.in?subject=${subject}&body=${body}`;
    onClose();
  };
  const selectionKey: (keyof FormData)[] = ["category", "scope", "timeline", "clientType"];
  const fieldClass = "hire-field w-full rounded-xl border px-4 py-3 text-sm outline-none focus:border-[var(--accent)]";

  return <AnimatePresence>
    {open && <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={onClose} className="hire-backdrop fixed inset-0 z-[100] flex items-center justify-center p-4 md:p-6">
      <motion.form onSubmit={submit} initial={{ opacity: 0, y: 18, scale: .97 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: 12, scale: .98 }} transition={{ type: "spring", stiffness: 360, damping: 30 }} onClick={(event) => event.stopPropagation()} className="hire-dialog flex w-full max-w-[488px] flex-col overflow-y-auto rounded-[28px] p-6 shadow-[0_30px_90px_rgba(0,0,0,.25)] sm:p-8">
        <header className="hire-dialog-header relative pr-10">
          <p className="hire-eyebrow"><i /> Contact Manshi</p>
          <h2>Tell me a little about your enquiry.</h2>
          <p className="hire-intro">Share a few details and your email draft will be addressed to Manshi.</p>
          <button type="button" onClick={onClose} aria-label="Close hire me form" className="hire-close absolute right-0 top-0 grid h-9 w-9 place-items-center rounded-full"><X size={17} /></button>
        </header>

        <div className="hire-progress" aria-label={`Step ${step + 1} of 5`}>
          <span>{step + 1} of 5</span>
          <div>{steps.map((item, index) => <i key={item.label} className={index <= step ? "is-complete" : ""} />)}</div>
        </div>

        <AnimatePresence mode="wait" initial={false}>
          <motion.div key={step} initial={{ opacity: 0, x: 10 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -8 }} transition={{ duration: .2 }} className="hire-step-content">
            <h3>{steps[step].title}</h3>
            {step < 4 ? <div className="hire-options" role="radiogroup" aria-label={steps[step].title}>{choices[step].map((choice) => {
              const field = selectionKey[step];
              const checked = data[field] === choice;
              return <button type="button" role="radio" aria-checked={checked} key={choice} onClick={() => update(field, choice)} className={`hire-option${checked ? " is-selected" : ""}`}><i aria-hidden="true" />{choice}</button>;
            })}</div> : <div className="hire-fields"><input required autoComplete="name" value={data.name} onChange={(event) => update("name", event.target.value)} placeholder="Your name" className={fieldClass} /><input required type="email" autoComplete="email" value={data.email} onChange={(event) => update("email", event.target.value)} placeholder="Email address" className={fieldClass} /><textarea value={data.message} onChange={(event) => update("message", event.target.value)} placeholder="Anything else I should know?" className={`${fieldClass} min-h-28 resize-y`} /></div>}
          </motion.div>
        </AnimatePresence>

        <footer className="hire-dialog-footer mt-auto flex items-center justify-between gap-3 pt-6">
          <span>Manshi · Textile Design · NIFT Daman</span>
          <div className="flex items-center gap-2">{step > 0 && <button type="button" onClick={() => setStep((current) => Math.max(0, current - 1))} aria-label="Previous step" className="hire-back grid h-11 w-11 place-items-center rounded-full"><ChevronLeft size={18} /></button>}
            {step < 4 ? <button type="button" onClick={() => setStep((current) => Math.min(4, current + 1))} className="hire-next">Next <i><ArrowUpRight size={16} /></i></button> : <button type="submit" className="hire-next">Send <i><ArrowUpRight size={16} /></i></button>}
          </div>
        </footer>
      </motion.form>
    </motion.div>}
  </AnimatePresence>;
}
