import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";

type Theme = "morning" | "night";
type NavTarget = "home" | "textile" | "surface" | "apparel" | "accessories" | "story" | "contact";
type RopePoint = { x: number; y: number; px: number; py: number; weight: number };

// ─── One-line constant for the nav label under review ────────────────────────
const WATER_TEXTILE_LABEL = "Water & Textile";

function formatLocalTime(date: Date) {
  const timeStr = new Intl.DateTimeFormat("en-IN", {
    hour: "numeric",
    minute: "2-digit",
    hour12: true,
    timeZone: "Asia/Kolkata",
  })
    .format(date)
    .toLowerCase()
    .replace(/\s/g, "");

  const parts = new Intl.DateTimeFormat("en-IN", {
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "Asia/Kolkata",
  }).formatToParts(date);

  const day = parts.find((p) => p.type === "day")?.value ?? "";
  const month = parts.find((p) => p.type === "month")?.value ?? "";
  const year = parts.find((p) => p.type === "year")?.value ?? "";
  const dateStr = `${day} ${month}, ${year}`;

  return { timeStr, dateStr };
}

function traceRope(ctx: CanvasRenderingContext2D, points: RopePoint[]) {
  ctx.beginPath();
  ctx.moveTo(points[0].x, points[0].y);
  for (let i = 1; i < points.length - 1; i++) {
    const midX = (points[i].x + points[i + 1].x) / 2;
    const midY = (points[i].y + points[i + 1].y) / 2;
    ctx.quadraticCurveTo(points[i].x, points[i].y, midX, midY);
  }
  const end = points[points.length - 1];
  ctx.lineTo(end.x, end.y);
}

function drawWoodBead(ctx: CanvasRenderingContext2D, point: RopePoint, angle: number) {
  ctx.save();
  ctx.translate(point.x, point.y);
  ctx.rotate(angle - Math.PI / 2);

  // Soft drop shadow behind bead
  ctx.save();
  ctx.translate(2, 4);
  ctx.filter = "blur(3px)";
  ctx.fillStyle = "rgba(0,0,0,.22)";
  ctx.beginPath();
  ctx.ellipse(0, 21, 9, 14, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  const brass = ctx.createLinearGradient(-3.5, 0, 3.5, 0);
  brass.addColorStop(0, "#554322");
  brass.addColorStop(0.3, "#f0dc9e");
  brass.addColorStop(0.56, "#b0924f");
  brass.addColorStop(1, "#49391f");
  ctx.fillStyle = brass;
  ctx.beginPath();
  ctx.roundRect(-3, -1, 6, 7, 1.5);
  ctx.fill();
  ctx.fillStyle = "rgba(0,0,0,.28)";
  ctx.fillRect(-3, 2, 6, 0.7);

  const wood = ctx.createLinearGradient(-9, 0, 9, 0);
  wood.addColorStop(0, "#24150c");
  wood.addColorStop(0.22, "#6b3f22");
  wood.addColorStop(0.4, "#a8693d");
  wood.addColorStop(0.58, "#7c4828");
  wood.addColorStop(0.85, "#3b2213");
  wood.addColorStop(1, "#1d110a");
  ctx.fillStyle = wood;
  ctx.beginPath();
  ctx.moveTo(-2.6, 5);
  ctx.bezierCurveTo(-3.5, 11, -9, 13, -9, 21.5);
  ctx.bezierCurveTo(-9, 28.5, -5.5, 32, 0, 32);
  ctx.bezierCurveTo(5.5, 32, 9, 28.5, 9, 21.5);
  ctx.bezierCurveTo(9, 13, 3.5, 11, 2.6, 5);
  ctx.closePath();
  ctx.fill();

  ctx.save();
  ctx.clip();
  ctx.strokeStyle = "rgba(30,14,6,.32)";
  ctx.lineWidth = 0.6;
  for (let line = -3; line <= 3; line++) {
    ctx.beginPath();
    ctx.moveTo(line * 2.1, 8);
    ctx.bezierCurveTo(line * 2.4 + 1, 16, line * 1.9 - 1, 24, line * 1.4, 32);
    ctx.stroke();
  }
  const shine = ctx.createRadialGradient(-3.5, 17, 1, -3.5, 17, 9);
  shine.addColorStop(0, "rgba(255,226,190,.48)");
  shine.addColorStop(1, "rgba(255,226,190,0)");
  ctx.fillStyle = shine;
  ctx.fillRect(-10, 6, 20, 27);
  ctx.restore();

  ctx.fillStyle = "rgba(255,240,220,.4)";
  ctx.beginPath();
  ctx.ellipse(-4, 19.5, 1, 4.6, -0.08, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function PullRope({ theme, onToggle }: { theme: Theme; onToggle: () => void }) {
  const stageRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const hitRef = useRef<HTMLButtonElement>(null);
  const toggleRef = useRef(onToggle);
  toggleRef.current = onToggle;

  useEffect(() => {
    const stage = stageRef.current;
    const canvas = canvasRef.current;
    const hit = hitRef.current;
    const ctx = canvas?.getContext("2d");
    if (!stage || !canvas || !hit || !ctx) return;

    const count = 28;
    const maxStretch = 76;
    const anchorY = -66;
    const fixedStep = 1 / 120;

    // 75px inward from the right edge on desktop so it clears the scrollbar cleanly
    const getLayout = () => {
      const vw = window.innerWidth;
      const isCompact = vw <= 768;
      return {
        width: Math.min(vw, 320),
        height: isCompact ? 340 : 520,
        inset: isCompact ? 40 : 75,
        baseLength: isCompact ? 155 : 275,
      };
    };

    let layout = getLayout();
    let width = layout.width;
    let height = layout.height;
    let baseLength = layout.baseLength;
    let dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    let anchorX = width - layout.inset;
    let segmentLength = baseLength / count;
    let extension = 0;
    let extensionVelocity = 0;
    let grabbed = -1;
    let pointerId = -1;
    let grabOffset = { x: 0, y: 0 };
    let dragTarget: { x: number; y: number } | null = null;
    let downClientY = 0;
    let downPointY = 0;
    let lastPointer = { x: 0, y: 0, time: 0 };
    let previousPointer: { x: number; y: number; time: number } | null = null;
    let brushPointer: { x: number; y: number } | null = null;
    let elapsed = 0;
    let accumulator = 0;
    let previousFrame = 0;
    let frame = 0;
    let running = false;
    let stillFrames = 0;
    let touchedAt = performance.now();

    const points: RopePoint[] = [];
    for (let i = 0; i <= count; i++) {
      const t = i / count;
      const x = anchorX - Math.sin(t * Math.PI) * 3;
      const y = anchorY + t * baseLength;
      points.push({ x, y, px: x, py: y, weight: i === 0 ? 0 : 1 });
    }

    const resize = () => {
      layout = getLayout();
      const nextWidth = layout.width;
      const nextAnchorX = nextWidth - layout.inset;
      const shift = nextAnchorX - anchorX;
      width = nextWidth;
      height = layout.height;
      baseLength = layout.baseLength;
      anchorX = nextAnchorX;
      dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      stage.style.width = `${width}px`;
      stage.style.height = `${height}px`;
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      for (const point of points) {
        point.x += shift;
        point.px += shift;
      }
      points[0].x = points[0].px = anchorX;
    };
    resize();

    const localPoint = (event: PointerEvent) => {
      const rect = stage.getBoundingClientRect();
      return { x: event.clientX - rect.left, y: event.clientY - rect.top };
    };

    const closestPoint = (x: number, y: number) => {
      let best = -1;
      let distance = 20;
      for (let i = 2; i <= count; i++) {
        if (points[i].y < -4) continue;
        const candidate = Math.hypot(points[i].x - x, points[i].y - y);
        if (candidate < distance) {
          distance = candidate;
          best = i;
        }
      }
      return best;
    };

    const startDrag = (event: PointerEvent) => {
      if (event.button !== 0 || grabbed >= 0) return;
      const point = localPoint(event);
      const isBead = event.target === hit;
      const index = isBead ? count : closestPoint(point.x, point.y);
      if (index < 0) return;
      event.preventDefault();
      grabbed = index;
      pointerId = event.pointerId;
      const node = points[index];
      grabOffset = { x: point.x - node.x, y: point.y - node.y };
      dragTarget = { x: node.x, y: node.y };
      downClientY = event.clientY;
      downPointY = node.y;
      lastPointer = { x: event.clientX, y: event.clientY, time: performance.now() };
      previousPointer = null;
      stage.classList.add("is-dragging");
      wake();
    };

    const movePointer = (event: PointerEvent) => {
      if (grabbed >= 0 && event.pointerId === pointerId) {
        const point = localPoint(event);
        const now = performance.now();
        previousPointer = lastPointer;
        lastPointer = { x: event.clientX, y: event.clientY, time: now };
        dragTarget = {
          x: Math.max(8, Math.min(width - 8, point.x - grabOffset.x)),
          y: Math.max(-30, Math.min(height - 48, point.y - grabOffset.y)),
        };
        if (grabbed === count) {
          const distance = Math.hypot(dragTarget.x - anchorX, dragTarget.y - anchorY);
          extension = Math.max(0, Math.min(maxStretch, distance - baseLength));
        }
        return;
      }
      if (event.pointerType !== "mouse") return;
      const point = localPoint(event);
      if (point.x < 0 || point.x > width || point.y < 0 || point.y > height) {
        brushPointer = null;
        return;
      }
      if (brushPointer) {
        const vx = point.x - brushPointer.x;
        const vy = point.y - brushPointer.y;
        for (let i = 2; i <= count; i++) {
          const node = points[i];
          const distance = Math.hypot(node.x - point.x, node.y - point.y);
          if (distance < 18) {
            wake();
            const force = (1 - distance / 18) * 0.28;
            node.x += vx * force;
            node.y += vy * force * 0.55;
          }
        }
      }
      brushPointer = point;
    };

    const endDrag = (event: PointerEvent) => {
      if (grabbed < 0 || event.pointerId !== pointerId) return;
      const draggedIndex = grabbed;
      const finalPoint = points[draggedIndex];
      if (previousPointer) {
        const seconds = Math.max(0.008, (lastPointer.time - previousPointer.time) / 1000);
        const vx = Math.max(-1600, Math.min(1600, (lastPointer.x - previousPointer.x) / seconds));
        const vy = Math.max(-1600, Math.min(1600, (lastPointer.y - previousPointer.y) / seconds));
        finalPoint.px = finalPoint.x - vx * fixedStep * 0.5;
        finalPoint.py = finalPoint.y - vy * fixedStep * 0.5;
      }
      if (draggedIndex === count && event.clientY - downClientY > 40) toggleRef.current();
      if (draggedIndex === count && finalPoint.y < downPointY - 40) extensionVelocity = 0;
      grabbed = -1;
      pointerId = -1;
      dragTarget = null;
      previousPointer = null;
      stage.classList.remove("is-dragging");
      touchedAt = performance.now();
      wake();
    };

    const step = (dt: number) => {
      elapsed += dt;
      if (grabbed < 0) {
        extensionVelocity += (-560 * extension - 36 * extensionVelocity) * dt;
        extension = Math.max(0, Math.min(maxStretch, extension + extensionVelocity * dt));
      }
      points[0].x = points[0].px = anchorX;
      points[0].y = points[0].py = anchorY;
      const wind =
        performance.now() - touchedAt < 1700
          ? Math.sin(elapsed * 0.63) * 14 + Math.sin(elapsed * 1.71 + 1.3) * 6
          : 0;
      const damping = grabbed >= 0 ? 0.993 : 0.988;
      for (let i = 1; i <= count; i++) {
        if (i === grabbed) continue;
        const point = points[i];
        const vx = (point.x - point.px) * damping;
        const vy = (point.y - point.py) * damping;
        point.px = point.x;
        point.py = point.y;
        point.x += vx + wind * dt * dt * (i / count);
        point.y += vy + 1700 * dt * dt;
      }
      if (grabbed >= 0 && dragTarget) {
        const point = points[grabbed];
        point.px = point.x;
        point.py = point.y;
        point.x = dragTarget.x;
        point.y = dragTarget.y;
      }
      segmentLength = (baseLength + extension) / count;
      for (let pass = 0; pass < 14; pass++) {
        points[0].x = anchorX;
        points[0].y = anchorY;
        for (let i = 0; i < count; i++) {
          const a = points[i];
          const b = points[i + 1];
          const wa = i === 0 || i === grabbed ? 0 : 1;
          const wb = i + 1 === grabbed ? 0 : 1;
          const sum = wa + wb;
          if (!sum) continue;
          const dx = b.x - a.x;
          const dy = b.y - a.y;
          const distance = Math.hypot(dx, dy) || 0.0001;
          const correction = (distance - segmentLength) / distance / sum;
          a.x += dx * correction * wa;
          a.y += dy * correction * wa;
          b.x -= dx * correction * wb;
          b.y -= dy * correction * wb;
        }
      }
      for (let i = 1; i <= count; i++) {
        points[i].x = Math.max(9, Math.min(width - 9, points[i].x));
        points[i].y = Math.min(height - 48, points[i].y);
      }
    };

    const draw = () => {
      ctx.clearRect(0, 0, width, height);

      // Soft shadow beneath thinner textile trim cord
      ctx.save();
      ctx.translate(4, 7);
      ctx.filter = "blur(2.5px)";
      ctx.strokeStyle = "rgba(0,0,0,.2)";
      ctx.lineWidth = 3.8;
      ctx.lineCap = "round";
      traceRope(ctx, points);
      ctx.stroke();
      ctx.restore();

      ctx.lineCap = "round";
      ctx.lineJoin = "round";
      traceRope(ctx, points);
      ctx.strokeStyle = "#655743";
      ctx.lineWidth = 4.2;
      ctx.stroke();

      const fiber = ctx.createLinearGradient(anchorX - 5, 0, anchorX + 5, 0);
      fiber.addColorStop(0, "#65543e");
      fiber.addColorStop(0.25, "#d9c8a9");
      fiber.addColorStop(0.48, "#a48d69");
      fiber.addColorStop(0.69, "#efe0c3");
      fiber.addColorStop(1, "#776144");
      traceRope(ctx, points);
      ctx.strokeStyle = fiber;
      ctx.lineWidth = 2.9;
      ctx.stroke();

      // Fine braided textile trim strands
      ctx.lineWidth = 0.65;
      for (let i = 1; i < count; i++) {
        const a = points[i - 1];
        const b = points[i];
        const c = points[i + 1];
        const dx = c.x - a.x;
        const dy = c.y - a.y;
        const length = Math.hypot(dx, dy) || 1;
        const tx = dx / length;
        const ty = dy / length;
        const nx = -ty;
        const ny = tx;
        const dist = Math.hypot(b.x - a.x, b.y - a.y);
        const fibers = Math.max(1, Math.round(dist / 2.6));
        for (let j = 0; j < fibers; j++) {
          const t = (j + 0.5) / fibers;
          const x = a.x + (b.x - a.x) * t;
          const y = a.y + (b.y - a.y) * t;
          const slant = (i + j) % 2 ? 1.8 : -1.8;
          ctx.strokeStyle =
            (i + j) % 2 ? "rgba(255,247,226,.85)" : "rgba(85,65,43,.75)";
          ctx.beginPath();
          ctx.moveTo(x - nx * 1.5 - tx * slant, y - ny * 1.5 - ty * slant);
          ctx.lineTo(x + nx * 1.5 + tx * slant, y + ny * 1.5 + ty * slant);
          ctx.stroke();
        }
      }

      ctx.save();
      ctx.translate(-0.7, -0.4);
      traceRope(ctx, points);
      ctx.strokeStyle = "rgba(255,252,244,.58)";
      ctx.lineWidth = 0.8;
      ctx.stroke();
      ctx.restore();

      const end = points[count];
      const before = points[count - 1];
      const angle = Math.atan2(end.y - before.y, end.x - before.x);
      drawWoodBead(ctx, end, angle);
      hit.style.transform = `translate3d(${end.x - 28}px,${end.y - 28}px,0)`;
    };

    const loop = (now: number) => {
      if (!previousFrame) previousFrame = now;
      accumulator += Math.min((now - previousFrame) / 1000, 1 / 20);
      previousFrame = now;
      while (accumulator >= fixedStep) {
        step(fixedStep);
        accumulator -= fixedStep;
      }
      draw();
      let activity = Math.abs(extension) + Math.abs(extensionVelocity) * fixedStep;
      for (const point of points) {
        activity = Math.max(
          activity,
          Math.abs(point.x - point.px) + Math.abs(point.y - point.py)
        );
      }
      if (grabbed < 0 && now - touchedAt > 1700 && activity < 0.055) {
        if (++stillFrames > 24) {
          for (const point of points) {
            point.px = point.x;
            point.py = point.y;
          }
          draw();
          running = false;
          previousFrame = 0;
          return;
        }
      } else {
        stillFrames = 0;
      }
      frame = window.requestAnimationFrame(loop);
    };

    function wake() {
      stillFrames = 0;
      touchedAt = performance.now();
      if (running) return;
      running = true;
      previousFrame = 0;
      frame = window.requestAnimationFrame(loop);
    }

    const onResize = () => {
      resize();
      wake();
    };

    window.addEventListener("pointerdown", startDrag, { passive: false });
    window.addEventListener("pointermove", movePointer, { passive: false });
    window.addEventListener("pointerup", endDrag);
    window.addEventListener("pointercancel", endDrag);
    window.addEventListener("resize", onResize);
    wake();

    return () => {
      window.cancelAnimationFrame(frame);
      window.removeEventListener("pointerdown", startDrag);
      window.removeEventListener("pointermove", movePointer);
      window.removeEventListener("pointerup", endDrag);
      window.removeEventListener("pointercancel", endDrag);
      window.removeEventListener("resize", onResize);
    };
  }, []);

  return (
    <div ref={stageRef} className="rope-stage">
      <canvas ref={canvasRef} className="rope-canvas" aria-hidden="true" />
      <button
        ref={hitRef}
        type="button"
        role="switch"
        data-cursor="pull"
        aria-checked={theme === "night"}
        aria-label={`Pull to switch to ${theme === "morning" ? "dark" : "light"} mode`}
        className="rope-hit"
        onKeyDown={(e) => {
          if (e.key === "Enter" || e.key === " ") {
            e.preventDefault();
            onToggle();
          }
        }}
      />
    </div>
  );
}

export default function Header({
  theme,
  onThemeChange,
  onNavigate,
}: {
  theme: Theme;
  onThemeChange: (theme: Theme) => void;
  onNavigate: (target: NavTarget) => void;
}) {
  const [now, setNow] = useState(() => new Date());
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);

  // Live clock — Asia/Kolkata, synced to minute boundary
  useEffect(() => {
    let intervalId: number | undefined;
    const msToNextMinute = 60_000 - (Date.now() % 60_000);
    const timeoutId = window.setTimeout(() => {
      setNow(new Date());
      intervalId = window.setInterval(() => setNow(new Date()), 60_000);
    }, msToNextMinute);

    return () => {
      window.clearTimeout(timeoutId);
      if (intervalId !== undefined) window.clearInterval(intervalId);
    };
  }, []);

  // Keep header transparent at top of hero; show subtle backing once scrolled past
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 36);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // Close mobile menu on Escape
  useEffect(() => {
    if (!menuOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setMenuOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [menuOpen]);

  const toggleTheme = () => onThemeChange(theme === "morning" ? "night" : "morning");
  const { timeStr, dateStr } = formatLocalTime(now);

  const nav: [string, NavTarget][] = [
    ["Home", "home"],
    [WATER_TEXTILE_LABEL, "textile"],
    ["Home Textiles", "surface"],
    ["Fashion Prints", "apparel"],
    ["Styling", "accessories"],
    ["My story", "story"],
    ["Contact", "contact"],
  ];

  const handleSelect = (target: NavTarget) => {
    setMenuOpen(false);
    onNavigate(target);
  };

  return (
    <>
      <header className={`site-header fixed inset-x-0 top-0 z-50 ${scrolled ? "is-scrolled" : ""}`}>
        <div className="site-header__inner">
          {/* Desktop navigation (> 768px) */}
          <nav aria-label="Main navigation" className="nav-desktop">
            {nav.map(([label, target]) => (
              <button
                key={target}
                type="button"
                onClick={() => handleSelect(target)}
                className="nav-link"
              >
                {label}
              </button>
            ))}
          </nav>

          {/* Mobile menu toggle (<= 768px) */}
          <button
            type="button"
            aria-expanded={menuOpen}
            aria-controls="mobile-nav-menu"
            aria-label={menuOpen ? "Close navigation menu" : "Open navigation menu"}
            onClick={() => setMenuOpen((v) => !v)}
            className="nav-mobile-toggle"
          >
            <span className="nav-mobile-icon" aria-hidden="true">
              <i />
              <i />
            </span>
            <span>{menuOpen ? "Close" : "Menu"}</span>
          </button>

          {/* Live Asia/Kolkata time pill (hidden on mobile) */}
          <div className="local-clock">
            <span>Local time</span>
            <strong>{timeStr}</strong>
            <span aria-hidden="true" className="local-clock__dot">·</span>
            <span>{dateStr}</span>
          </div>
        </div>

        {/* Mobile dropdown drawer */}
        <AnimatePresence>
          {menuOpen && (
            <motion.nav
              id="mobile-nav-menu"
              aria-label="Mobile navigation"
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.2 }}
              className="nav-mobile-drawer"
            >
              {nav.map(([label, target]) => (
                <button
                  key={target}
                  type="button"
                  onClick={() => handleSelect(target)}
                  className="nav-mobile-item"
                >
                  {label}
                </button>
              ))}
              <div className="nav-mobile-time">
                <span>Local time</span>
                <strong>{timeStr} · {dateStr}</strong>
              </div>
            </motion.nav>
          )}
        </AnimatePresence>
      </header>

      <PullRope theme={theme} onToggle={toggleTheme} />
    </>
  );
}
