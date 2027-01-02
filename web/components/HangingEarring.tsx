"use client";

import Image from "next/image";
import { type CSSProperties, useEffect, useRef, useState } from "react";
import earring from "@/images/earring-cutout-13595682.webp";
import { shopNames } from "@/lib/shopNames";
import { site } from "@/lib/site";

/** The Hindi shop name in Amita Bold (SIL Open Font License), as one shape in a box from 0 to 1. */
const hindi = "M0.301 0.743 0.333 0.788Q0.328 0.803 0.321 0.81Q0.314 0.818 0.307 0.818Q0.288 0.818 0.261 0.786Q0.234 0.754 0.215 0.711Q0.195 0.668 0.195 0.637V0.517Q0.187 0.524 0.18 0.524Q0.165 0.524 0.142 0.477L0.139 0.486Q0.153 0.521 0.16 0.556Q0.167 0.591 0.167 0.622Q0.167 0.656 0.16 0.684Q0.153 0.713 0.141 0.73Q0.129 0.746 0.115 0.746Q0.093 0.746 0.071 0.714Q0.049 0.681 0.03 0.622Q0.012 0.562 0 0.486L0.013 0.473Q0.027 0.562 0.049 0.616Q0.072 0.669 0.096 0.669Q0.108 0.669 0.118 0.656Q0.129 0.642 0.135 0.62Q0.141 0.597 0.141 0.571Q0.141 0.543 0.13 0.506Q0.123 0.527 0.114 0.538Q0.105 0.549 0.097 0.549Q0.086 0.549 0.074 0.533Q0.062 0.517 0.054 0.493Q0.046 0.469 0.046 0.447Q0.046 0.42 0.057 0.4Q0.067 0.38 0.081 0.38Q0.089 0.38 0.098 0.391Q0.107 0.402 0.115 0.421Q0.121 0.408 0.124 0.387Q0.127 0.367 0.127 0.347Q0.127 0.322 0.12 0.304Q0.114 0.287 0.103 0.287Q0.089 0.287 0.075 0.302Q0.061 0.317 0.049 0.344L0.021 0.276Q0.031 0.253 0.047 0.241Q0.062 0.229 0.08 0.229Q0.099 0.229 0.116 0.252Q0.134 0.276 0.145 0.313Q0.156 0.349 0.156 0.385Q0.156 0.42 0.148 0.454Q0.154 0.468 0.164 0.468Q0.173 0.468 0.181 0.461Q0.189 0.453 0.195 0.438V0.328H0.167L0.138 0.246H0.201L0.232 0.328V0.689Q0.232 0.703 0.241 0.722Q0.25 0.741 0.262 0.755Q0.274 0.769 0.282 0.769Q0.294 0.769 0.301 0.743ZM0.433 0.788Q0.428 0.803 0.421 0.81Q0.414 0.818 0.406 0.818Q0.387 0.818 0.36 0.785Q0.333 0.752 0.314 0.708Q0.294 0.663 0.294 0.631V0.328H0.268H0.25L0.219 0.246H0.296L0.331 0.328V0.689Q0.331 0.703 0.34 0.722Q0.348 0.741 0.36 0.755Q0.372 0.769 0.38 0.769Q0.391 0.769 0.4 0.742ZM0.349 0.328 0.315 0.246H0.367V0.328ZM0.108 0.447Q0.103 0.432 0.096 0.432Q0.089 0.432 0.081 0.449Q0.073 0.466 0.073 0.481Q0.073 0.487 0.074 0.491Q0.076 0.496 0.078 0.496Q0.083 0.496 0.091 0.484Q0.098 0.472 0.108 0.447ZM0.508 0.328V0.421Q0.516 0.402 0.524 0.391Q0.532 0.379 0.539 0.379Q0.552 0.379 0.566 0.403Q0.58 0.427 0.589 0.462Q0.599 0.497 0.599 0.527Q0.599 0.554 0.592 0.579Q0.585 0.604 0.573 0.62Q0.561 0.636 0.548 0.639L0.527 0.574Q0.546 0.566 0.559 0.538Q0.572 0.51 0.572 0.476Q0.572 0.463 0.568 0.452Q0.564 0.441 0.559 0.441Q0.547 0.441 0.534 0.462Q0.521 0.483 0.508 0.521V0.689Q0.508 0.703 0.517 0.722Q0.526 0.741 0.538 0.755Q0.55 0.769 0.558 0.769Q0.569 0.769 0.577 0.743L0.609 0.788Q0.604 0.803 0.597 0.81Q0.591 0.818 0.583 0.818Q0.564 0.818 0.537 0.785Q0.51 0.753 0.491 0.71Q0.471 0.667 0.471 0.637V0.585Q0.463 0.602 0.455 0.612Q0.446 0.622 0.437 0.622Q0.423 0.622 0.408 0.599Q0.393 0.577 0.383 0.543Q0.373 0.509 0.373 0.477Q0.373 0.451 0.38 0.428Q0.388 0.405 0.4 0.392Q0.412 0.378 0.426 0.378H0.442Q0.446 0.378 0.451 0.39Q0.456 0.403 0.464 0.428L0.461 0.446Q0.454 0.438 0.448 0.438Q0.438 0.438 0.427 0.451Q0.415 0.464 0.408 0.485Q0.401 0.507 0.401 0.53Q0.401 0.542 0.405 0.551Q0.41 0.559 0.417 0.559Q0.43 0.559 0.444 0.539Q0.459 0.518 0.471 0.48V0.328H0.358V0.246H0.474ZM0.615 0.328H0.526L0.492 0.246H0.615ZM0.533 0.798Q0.497 0.806 0.479 0.831Q0.462 0.856 0.462 0.889Q0.462 0.914 0.471 0.93Q0.479 0.945 0.492 0.945Q0.506 0.945 0.519 0.933Q0.531 0.921 0.542 0.898L0.566 0.964Q0.558 0.981 0.545 0.991Q0.531 1 0.515 1Q0.496 1 0.477 0.975Q0.457 0.951 0.445 0.914Q0.433 0.877 0.433 0.842Q0.433 0.818 0.44 0.796Q0.448 0.775 0.461 0.761Q0.474 0.747 0.49 0.745ZM0.667 0Q0.694 0 0.716 0.019Q0.739 0.038 0.754 0.063Q0.769 0.088 0.787 0.125Q0.799 0.15 0.806 0.161Q0.813 0.172 0.819 0.172Q0.823 0.172 0.826 0.167Q0.83 0.162 0.832 0.154L0.861 0.203Q0.855 0.221 0.848 0.231Q0.841 0.24 0.834 0.24Q0.823 0.24 0.814 0.226Q0.805 0.211 0.79 0.178Q0.775 0.144 0.764 0.123Q0.752 0.102 0.734 0.086Q0.717 0.07 0.694 0.07Q0.678 0.07 0.666 0.083Q0.654 0.095 0.647 0.116Q0.64 0.136 0.64 0.16Q0.64 0.179 0.645 0.202Q0.651 0.226 0.66 0.246H0.646Q0.628 0.216 0.618 0.18Q0.608 0.144 0.608 0.109Q0.608 0.08 0.616 0.055Q0.624 0.029 0.637 0.015Q0.651 0 0.667 0ZM0.606 0.246H0.644L0.678 0.328V0.689Q0.678 0.703 0.687 0.722Q0.696 0.741 0.707 0.755Q0.719 0.769 0.727 0.769Q0.739 0.769 0.747 0.742L0.78 0.788Q0.775 0.803 0.768 0.81Q0.761 0.818 0.753 0.818Q0.734 0.818 0.708 0.785Q0.681 0.752 0.661 0.708Q0.641 0.663 0.641 0.631V0.328H0.606ZM0.662 0.246H0.714V0.328H0.697ZM0.705 0.246H0.864L0.899 0.328V0.689Q0.899 0.703 0.907 0.722Q0.916 0.741 0.928 0.755Q0.939 0.769 0.947 0.769Q0.959 0.769 0.968 0.742L1 0.788Q0.99 0.818 0.974 0.818Q0.955 0.818 0.928 0.785Q0.901 0.753 0.882 0.709Q0.862 0.664 0.862 0.631V0.504Q0.853 0.488 0.843 0.479Q0.833 0.47 0.824 0.47Q0.806 0.47 0.791 0.488Q0.775 0.507 0.766 0.54Q0.757 0.572 0.757 0.612Q0.757 0.639 0.764 0.669Q0.771 0.699 0.782 0.72Q0.793 0.74 0.803 0.74Q0.813 0.74 0.82 0.722L0.846 0.779Q0.843 0.788 0.837 0.793Q0.83 0.798 0.823 0.798Q0.801 0.798 0.778 0.757Q0.756 0.717 0.742 0.656Q0.727 0.595 0.727 0.541Q0.727 0.502 0.736 0.469Q0.745 0.437 0.76 0.418Q0.774 0.399 0.792 0.399Q0.825 0.399 0.862 0.461V0.328H0.705ZM0.882 0.246H0.935V0.328H0.917Z";
/** Where the Hindi name sits on the panel. The other shapes are already in place. */
const hindiPlace = "translate(0.06 0.13) scale(0.88 0.666)";
const reflection = <div className="hang hang--back"><Image src={earring} alt="" loading="eager" /></div>;

/** How long each name stays, in milliseconds, including the one-second fade in globals.css. */
const NAME_TIME = 4000;

/** The name in one language: a shadow, a bright edge, and letters that show the clear reflection. */
function Name({ index, leaving }: { index: number; leaving: boolean }) {
  const { lang, name } = site.names[index];
  const drawn = shopNames.find((n) => n.lang === lang && n.name === name);
  // Changed on the admin page and not drawn yet, so it is typed.
  if (!drawn) return <div className="name name--typed" data-lang={lang} data-leaving={leaving}><span lang={lang} style={{ "--letters": [...name].length } as CSSProperties}>{name}</span></div>;
  const { path } = drawn;
  const id = `name-${lang}`;
  const shape = path ? { d: path } : { d: hindi, transform: hindiPlace };
  return (
    <div className="name" data-lang={lang} data-leaving={leaving}>
      <svg className="word-shadow" viewBox="0 0 1 1" preserveAspectRatio="none"><path {...shape} /></svg>
      <svg className="word-edge" viewBox="0 0 1 1" preserveAspectRatio="none"><path {...shape} vectorEffect="non-scaling-stroke" /></svg>
      <svg width="0" height="0">
        <clipPath id={id} clipPathUnits="objectBoundingBox"><path {...shape} /></clipPath>
      </svg>
      <div className="word" style={{ clipPath: `url(#${id})` }}>{reflection}</div>
    </div>
  );
}

/** An earring on a fine thread, in front of a frosted panel with the shop name in clear glass, in one language after another.
    The earring reacts to the pointer. Its reflection copies it: soft in the panel, clear in the letters. */
export function HangingEarring() {
  const ref = useRef<HTMLDivElement>(null);
  // The name on show, and the one fading out behind it.
  const [{ shown, last: before }, setNames] = useState<{ shown: number; last: number | null }>({ shown: 0, last: null });

  useEffect(() => {
    const stage = ref.current!;
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const earringEl = stage.querySelector<HTMLElement>(".hang--front")!;
    const p = { angle: -3, speed: 0 };
    const lean = { x: 0, y: 0, toX: 0, toY: 0 };
    let frame = 0;
    let last = 0;
    let names = 0;

    const loop = (ms: number) => {
      frame = requestAnimationFrame(loop);
      const dt = Math.min((ms - last) / 1000, 0.032);
      last = ms;
      const breeze = Math.sin(ms / 1900) * 5;
      p.speed += (breeze - 17 * p.angle - 0.9 * p.speed) * dt;
      p.angle += p.speed * dt;
      // Side to side only: turning made the photo look flat.
      stage.style.setProperty("--swing", `${p.angle.toFixed(2)}deg`);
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
    };
    const tap = (e: PointerEvent) => {
      const r = earringEl.getBoundingClientRect();
      if (e.clientX < r.left || e.clientX > r.right) return;
      const side = e.clientX < r.left + r.width / 2 ? 1 : -1;
      p.speed -= side * 30;
    };

    const nextName = () => {
      if (!document.hidden && site.names.length > 1) setNames(({ shown }) => ({ shown: (shown + 1) % site.names.length, last: shown }));
    };

    // Only animate while on screen.
    const observer = new IntersectionObserver(([entry]) => {
      cancelAnimationFrame(frame);
      clearInterval(names);
      last = performance.now();
      if (!entry.isIntersecting) return;
      frame = requestAnimationFrame(loop);
      names = window.setInterval(nextName, NAME_TIME);
    });
    observer.observe(stage);
    addEventListener("pointermove", move, { passive: true });
    stage.addEventListener("pointerdown", tap);
    return () => {
      cancelAnimationFrame(frame);
      clearInterval(names);
      observer.disconnect();
      removeEventListener("pointermove", move);
      stage.removeEventListener("pointerdown", tap);
    };
  }, []);

  return (
    <div className="stage" ref={ref}>
      <div className="mirror" aria-hidden="true">
        <div className="pane glass">{reflection}</div>
        {before !== null && <Name key={before} index={before} leaving />}
        <Name key={shown} index={shown} leaving={false} />
      </div>
      <div className="hang hang--front">
        <Image src={earring} alt="Earring with a clear stone flower, dark red beads and pearl-look drops" preload />
      </div>
    </div>
  );
}
