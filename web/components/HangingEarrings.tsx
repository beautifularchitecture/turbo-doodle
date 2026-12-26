"use client";

import Image from "next/image";
import { useEffect, useRef } from "react";
import earring from "@/images/earring-cutout-13595682.webp";

/** Two earrings on fine threads, one behind frosted glass. They swing when the pointer brushes past. */
export function HangingEarrings() {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const stage = ref.current!;
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const parts = [...stage.querySelectorAll<HTMLElement>(".hang")].map((el, i) => ({
      el, angle: i ? -3 : 4, speed: 0, turn: 0, turnSpeed: 0, stiffness: i ? 17 : 13,
    }));
    const lean = { x: 0, y: 0, toX: 0, toY: 0 };
    let frame = 0;
    let last = 0;

    const loop = (ms: number) => {
      frame = requestAnimationFrame(loop);
      const dt = Math.min((ms - last) / 1000, 0.032);
      last = ms;
      for (const [i, p] of parts.entries()) {
        const breeze = Math.sin(ms / (1500 + i * 400)) * 5;
        p.speed += (breeze - p.stiffness * p.angle - 0.9 * p.speed) * dt;
        p.angle += p.speed * dt;
        p.turnSpeed += (breeze * 4 - 9 * p.turn - 0.8 * p.turnSpeed) * dt;
        p.turn += p.turnSpeed * dt;
        p.el.style.transform = `perspective(1300px) rotateZ(${p.angle.toFixed(2)}deg) rotateY(${p.turn.toFixed(2)}deg)`;
      }
      lean.x += (lean.toX - lean.x) * 0.06;
      lean.y += (lean.toY - lean.y) * 0.06;
      stage.style.setProperty("--x", lean.x.toFixed(3));
      stage.style.setProperty("--y", lean.y.toFixed(3));
    };

    const move = (e: PointerEvent) => {
      const box = stage.getBoundingClientRect();
      lean.toX = Math.max(-1, Math.min(1, (e.clientX - box.left) / box.width - 0.5));
      lean.toY = Math.max(-1, Math.min(1, (e.clientY - box.top) / box.height - 0.5));
      for (const p of parts) {
        const r = p.el.getBoundingClientRect();
        const near = e.clientX > r.left - 20 && e.clientX < r.right + 20 && e.clientY > r.top && e.clientY < r.bottom + 20;
        if (!near) continue;
        const push = Math.max(-26, Math.min(26, e.movementX));
        // The pointer moves the lower end sideways, so the angle goes the other way.
        p.speed = Math.max(-42, Math.min(42, p.speed - push * 0.9));
        p.turnSpeed = Math.max(-130, Math.min(130, p.turnSpeed + push * 5));
      }
    };
    const tap = (e: PointerEvent) => {
      for (const p of parts) {
        const r = p.el.getBoundingClientRect();
        if (e.clientX > r.left && e.clientX < r.right) {
          const side = e.clientX < r.left + r.width / 2 ? 1 : -1;
          p.speed -= side * 30;
          p.turnSpeed += side * 110;
        }
      }
    };

    // Only animate while on screen.
    const observer = new IntersectionObserver(([entry]) => {
      cancelAnimationFrame(frame);
      last = performance.now();
      if (entry.isIntersecting) frame = requestAnimationFrame(loop);
    });
    observer.observe(stage);
    addEventListener("pointermove", move, { passive: true });
    stage.addEventListener("pointerdown", tap);
    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
      removeEventListener("pointermove", move);
      stage.removeEventListener("pointerdown", tap);
    };
  }, []);

  return (
    <div className="stage" ref={ref}>
      <div className="hang hang--back">
        <Image src={earring} alt="" loading="eager" />
      </div>
      <div className="pane glass" aria-hidden="true" />
      <div className="hang hang--front">
        <Image src={earring} alt="Earring with a clear stone flower, dark red beads and pearl-look drops" preload />
      </div>
    </div>
  );
}
