"use client";

import Image, { type StaticImageData } from "next/image";
import { useRef, useState } from "react";

const ZOOM = 2.2;

/** Product photo with a round magnifying glass that follows the pointer, or a pressed finger. */
export function PhotoLens({ src, alt }: { src: StaticImageData; alt: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const [on, setOn] = useState(false);

  const move = (e: React.PointerEvent) => {
    const el = ref.current!;
    const box = el.getBoundingClientRect();
    const x = e.clientX - box.left;
    const y = e.clientY - box.top;
    el.style.setProperty("--lens-x", `${x}px`);
    el.style.setProperty("--lens-y", `${y}px`);
    el.style.setProperty("--zoom-x", `${-x * ZOOM}px`);
    el.style.setProperty("--zoom-y", `${-y * ZOOM}px`);
    el.style.setProperty("--zoom-size", `${box.width * ZOOM}px ${box.height * ZOOM}px`);
    setOn(true);
  };
  const off = () => setOn(false);

  return (
    <div ref={ref} className="lens-area" onPointerMove={move} onPointerDown={move} onPointerLeave={off} onPointerCancel={off}>
      <Image src={src} alt={alt} className="photo" preload draggable={false} />
      <div className="lens" data-on={on} aria-hidden="true" style={{ backgroundImage: `url(${src.src})` }} />
    </div>
  );
}
