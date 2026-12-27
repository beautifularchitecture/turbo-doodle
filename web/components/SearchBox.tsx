"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { type FormEvent, useEffect, useRef, useState } from "react";
import { searchProducts, searchSections } from "@/lib/search";
import { getTrail } from "@/lib/taxonomy";

export function SearchBox() {
  const router = useRouter();
  const path = usePathname();
  const box = useRef<HTMLDivElement>(null);
  const input = useRef<HTMLInputElement>(null);
  const [text, setText] = useState("");
  const close = () => box.current?.hidePopover?.();
  useEffect(close, [path]);

  const typed = text.trim();
  const sections = typed.length > 1 ? searchSections(typed).slice(0, 4) : [];
  const products = typed.length > 1 ? searchProducts(typed) : [];

  function submit(e: FormEvent) {
    e.preventDefault();
    if (!typed) return;
    close();
    router.push(`/shop/?q=${encodeURIComponent(typed)}`);
  }

  return (
    <>
      <button type="button" className="menu-button search-button" popoverTarget="search">
        <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" aria-hidden="true">
          <circle cx="10.5" cy="10.5" r="6.5" /><path d="m15.5 15.5 5 5" />
        </svg>
        <span>Search</span>
      </button>
      <div
        ref={box} id="search" popover="auto" className="drop search"
        onToggle={(e) => (e.newState === "open" ? input.current?.focus() : setText(""))}
        onClick={(e) => (e.target as Element).closest("a") && close()}
      >
        <form role="search" onSubmit={submit}>
          <input
            ref={input} type="search" aria-label="Search the shop" placeholder="Search for jhumkas, sarees, totes…"
            value={text} onChange={(e) => setText(e.target.value)} autoComplete="off" enterKeyHint="search"
          />
          <button type="submit" className="button">Search</button>
        </form>
        {sections.length > 0 && (
          <div className="search-sections">
            {sections.map((s) => <Link key={s.path} href={`/shop/${s.path}/`} className="pill">{s.name}</Link>)}
          </div>
        )}
        {products.length > 0 && (
          <ul>
            {products.slice(0, 4).map((p) => (
              <li key={p.slug}>
                <Link href={`/product/${p.slug}/`}>
                  <Image src={p.photo.src} alt="" className="photo" />
                  <span>{p.name}<span className="small">{getTrail(p.path)?.at(-1)?.name}</span></span>
                </Link>
              </li>
            ))}
          </ul>
        )}
        {products.length > 4 && <button type="button" className="text-link" onClick={submit}>See all {products.length} pieces</button>}
        {typed.length > 1 && !products.length && !sections.length && <p role="status">Nothing found yet. Try a simpler word, such as “earrings”.</p>}
      </div>
    </>
  );
}
