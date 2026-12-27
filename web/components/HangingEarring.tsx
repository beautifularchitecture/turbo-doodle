"use client";

import Image from "next/image";
import { useEffect, useRef } from "react";
import earring from "@/images/earring-cutout-13595682.webp";

/** A five-pointed star with rounded points, in a box from 0 to 1. */
const star = "M0.464 0.033Q0.500 -0.033 0.536 0.033L0.658 0.261Q0.677 0.297 0.715 0.305L0.959 0.357Q1.030 0.372 0.981 0.428L0.813 0.620Q0.786 0.651 0.791 0.691L0.819 0.951Q0.828 1.027 0.762 0.995L0.535 0.886Q0.500 0.869 0.465 0.886L0.238 0.995Q0.172 1.027 0.181 0.951L0.209 0.691Q0.214 0.651 0.187 0.620L0.019 0.428Q-0.030 0.372 0.041 0.357L0.285 0.305Q0.323 0.297 0.342 0.261Z";

/** An earring on a fine thread, and its reflection behind frosted glass. Only the earring reacts to the pointer; the reflection copies it. */
export function HangingEarring() {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const stage = ref.current!;
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const earringEl = stage.querySelector<HTMLElement>(".hang--front")!;
    const reflectionEl = stage.querySelector<HTMLElement>(".hang--back")!;
    const p = { angle: -3, speed: 0, turn: 0, turnSpeed: 0 };
    const lean = { x: 0, y: 0, toX: 0, toY: 0 };
    let frame = 0;
    let last = 0;

    const loop = (ms: number) => {
      frame = requestAnimationFrame(loop);
      const dt = Math.min((ms - last) / 1000, 0.032);
      last = ms;
      const breeze = Math.sin(ms / 1900) * 5;
      p.speed += (breeze - 17 * p.angle - 0.9 * p.speed) * dt;
      p.angle += p.speed * dt;
      p.turnSpeed += (breeze * 4 - 9 * p.turn - 0.8 * p.turnSpeed) * dt;
      p.turn += p.turnSpeed * dt;
      // A reflection swings to the same side but turns the other way.
      const pose = (turn: number) => `perspective(1300px) rotateZ(${p.angle.toFixed(2)}deg) rotateY(${turn.toFixed(2)}deg)`;
      earringEl.style.transform = pose(p.turn);
      reflectionEl.style.transform = pose(-p.turn);
      lean.x += (lean.toX - lean.x) * 0.06;
      lean.y += (lean.toY - lean.y) * 0.06;
      stage.style.setProperty("--x", lean.x.toFixed(3));
      stage.style.setProperty("--y", lean.y.toFixed(3));
    };

    const move = (e: PointerEvent) => {
      const box = stage.getBoundingClientRect();
      lean.toX = Math.max(-1, Math.min(1, (e.clientX - box.left) / box.width - 0.5));
      lean.toY = Math.max(-1, Math.min(1, (e.clientY - box.top) / box.height - 0.5));
      const r = earringEl.getBoundingClientRect();
      const near = e.clientX > r.left - 20 && e.clientX < r.right + 20 && e.clientY > r.top && e.clientY < r.bottom + 20;
      if (!near) return;
      const push = Math.max(-26, Math.min(26, e.movementX));
      // The pointer moves the lower end sideways, so the angle goes the other way.
      p.speed = Math.max(-42, Math.min(42, p.speed - push * 0.9));
      p.turnSpeed = Math.max(-130, Math.min(130, p.turnSpeed + push * 5));
    };
    const tap = (e: PointerEvent) => {
      const r = earringEl.getBoundingClientRect();
      if (e.clientX < r.left || e.clientX > r.right) return;
      const side = e.clientX < r.left + r.width / 2 ? 1 : -1;
      p.speed -= side * 30;
      p.turnSpeed += side * 110;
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
      <div className="hang hang--back" aria-hidden="true">
        <Image src={earring} alt="" loading="eager" />
      </div>
      <svg className="pane-shadow" viewBox="0 0 1 1" preserveAspectRatio="none" aria-hidden="true"><path d={star} /></svg>
      <div className="pane glass" aria-hidden="true">
        <svg viewBox="0 0 1 1" preserveAspectRatio="none">
          <clipPath id="star" clipPathUnits="objectBoundingBox"><path d={star} /></clipPath>
          <path d={star} vectorEffect="non-scaling-stroke" />
        </svg>
      </div>
      <div className="hang hang--front">
        <Image src={earring} alt="Earring with a clear stone flower, dark red beads and pearl-look drops" preload />
      </div>
    </div>
  );
}
