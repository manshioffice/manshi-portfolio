import { useEffect, useState } from "react";
import { motion, useMotionValue, useSpring } from "framer-motion";

const labels: Record<string, string> = { pull: "PULL", flip: "FLIP", open: "OPEN", view: "VIEW" };

export default function CustomCursor() {
  const [active, setActive] = useState(false);
  const [label, setLabel] = useState("");
  const x = useMotionValue(-100);
  const y = useMotionValue(-100);
  const lagX = useSpring(x, { stiffness: 320, damping: 30 });
  const lagY = useSpring(y, { stiffness: 320, damping: 30 });

  useEffect(() => {
    if (window.matchMedia("(pointer: coarse)").matches) return;
    document.body.classList.add("custom-cursor-active");

    const move = (event: MouseEvent) => {
      if (event.clientX <= 0 && event.clientY <= 0) return;
      x.set(event.clientX);
      y.set(event.clientY);
      setActive(true);
      const target =
        event.target instanceof Element
          ? event.target.closest<HTMLElement>("[data-cursor]")
          : null;
      setLabel(target?.dataset.cursor ? labels[target.dataset.cursor] ?? "" : "");
    };

    const leave = () => {
      setActive(false);
      setLabel("");
    };

    window.addEventListener("mousemove", move);
    window.addEventListener("blur", leave);
    document.documentElement.addEventListener("mouseleave", leave);
    return () => {
      document.body.classList.remove("custom-cursor-active");
      window.removeEventListener("mousemove", move);
      window.removeEventListener("blur", leave);
      document.documentElement.removeEventListener("mouseleave", leave);
    };
  }, [x, y]);

  if (typeof window === "undefined" || window.matchMedia("(pointer: coarse)").matches || !active) {
    return null;
  }

  return (
    <>
      <motion.div aria-hidden="true" className="custom-cursor-dot" style={{ x, y }} />
      <motion.div
        aria-hidden="true"
        className={`custom-cursor-pill ${label ? "is-labeled" : ""}`}
        style={{ x: lagX, y: lagY }}
      >
        {label}
      </motion.div>
    </>
  );
}
