"use client";

import Image from "next/image";
import Link from "next/link";
import { type FormEvent, type KeyboardEvent, useEffect, useRef, useState } from "react";
import { flushSync } from "react-dom";
import figure from "@/images/stylist-full.webp";
import portrait from "@/images/stylist-portrait.webp";
import { addToBag } from "@/lib/bag";
import { formatPrice, getProduct, type Product } from "@/lib/products";
import { useStock } from "@/lib/stock";
import { site } from "@/lib/site";

type Line = { from: "visitor" | "stylist"; text: string; pieces?: string[] };

const KEY = "stylist";
const MAX_LENGTH = 500;
const HELLO = "How would you like to look or feel? Tell me, or say who it is for, and I will suggest a piece.";
const IDEAS = ["I want to look taller", "Something calm for every day", "A gift under $30", "Earrings for a wedding"];
const FAILED = "I could not reply just now. Please try again, or browse the shop.";

function saved(): Line[] {
  try {
    const lines: unknown = JSON.parse(sessionStorage.getItem(KEY) ?? "[]");
    return Array.isArray(lines) ? lines.filter((l) => typeof l?.text === "string" && (l.from === "visitor" || l.from === "stylist")) : [];
  } catch {
    return [];
  }
}

function save(lines: Line[]) {
  try {
    sessionStorage.setItem(KEY, JSON.stringify(lines));
  } catch {
    // Storage is blocked or full: keep the chat for this page only.
  }
}

/** The visitor picks any size first, then adds the piece without leaving the chat. */
function AddPiece({ product, onOpen }: { product: Product; onOpen: () => void }) {
  const { isGone, stock } = useStock(product);
  const { option, slug, name } = product;
  const [choice, setChoice] = useState(option ? "" : null);
  const [added, setAdded] = useState(false);
  if (stock === "sold-out") return <p className="small">Sold out</p>;
  return (
    <div className="stylist-add">
      {option && (
        <select className="pill" aria-label={`${option.name} for ${name}`} value={choice ?? ""} onChange={(e) => { setChoice(e.target.value); setAdded(false); }}>
          <option value="" disabled>{option.name}</option>
          {option.values.map((v) => <option key={v} disabled={isGone(v)}>{v}</option>)}
        </select>
      )}
      <button type="button" className="text-link" aria-label={`Add ${name} to cart`} disabled={choice === "" || isGone(choice)} onClick={() => { addToBag(slug, choice); setAdded(true); }}>Add to cart</button>
      <span role="status">{added && <>Added. <Link href="/cart/" onClick={onOpen}>View cart</Link></>}</span>
    </div>
  );
}

function Pieces({ slugs, onOpen }: { slugs: string[]; onOpen: () => void }) {
  const found = slugs.flatMap((slug) => getProduct(slug) ?? []);
  if (!found.length) return null;
  return (
    <ul className="stylist-pieces">
      {found.map((p) => (
        <li key={p.slug}>
          <Link href={`/product/${p.slug}/`} onClick={onOpen}>
            <Image src={p.photo.src} alt="" className="photo" />
            <span>
              <strong>{p.name}</strong>
              <span className="small">{p.detail}</span>
              <span className="price">{formatPrice(p.priceCents)}{p.stock === "pre-order" && " · Pre-order"}</span>
            </span>
          </Link>
          <AddPiece product={p} onOpen={onOpen} />
        </li>
      ))}
    </ul>
  );
}

/** The stylist chat. The server side is in stylist/; the plan is in ../docs/stylist.md. */
export function Stylist() {
  const opener = useRef<HTMLButtonElement>(null);
  const dialog = useRef<HTMLDialogElement>(null);
  const input = useRef<HTMLTextAreaElement>(null);
  const log = useRef<HTMLDivElement>(null);
  const waiting = useRef<AbortController | null>(null);
  const [open, setOpen] = useState(false);
  const [lines, setLines] = useState<Line[]>([]);
  const [text, setText] = useState("");
  const [busy, setBusy] = useState(false);
  const [problem, setProblem] = useState("");

  // Show the newest message, starting from the visitor's question so that a long reply is read from its top.
  useEffect(() => {
    const questions = log.current?.querySelectorAll<HTMLElement>("[data-from=visitor]");
    const last = questions?.[questions.length - 1];
    if (open && last && log.current) log.current.scrollTop = last.offsetTop - 16;
  }, [open, lines, busy, problem]);

  const isPhone = () => window.matchMedia("(max-width: 760px)").matches;

  function show() {
    if (!lines.length) setLines(saved());
    // On a phone the chat covers the page, so the page behind it must not be reachable.
    if (isPhone()) dialog.current?.showModal();
    else dialog.current?.show();
    setOpen(true);
    input.current?.focus();
  }

  function change(next: Line[]) {
    setLines(next);
    save(next);
  }

  async function ask(question: string, before = lines) {
    const asked = question.trim();
    if (!asked || busy) return;
    const chat: Line[] = [...before, { from: "visitor", text: asked }];
    change(chat);
    setText("");
    setProblem("");
    setBusy(true);
    const request = new AbortController();
    waiting.current = request;
    const timer = setTimeout(() => request.abort(), 35_000);
    try {
      const response = await fetch("/api/stylist", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ messages: chat.slice(-8).map(({ from, text }) => ({ from, text })) }),
        signal: request.signal,
      });
      const reply: { text?: string; pieces?: string[]; error?: string } = await response.json();
      if (waiting.current !== request) return;
      if (response.ok && reply.text) change([...chat, { from: "stylist", text: reply.text, pieces: reply.pieces }]);
      else setProblem(reply.error ?? FAILED);
    } catch {
      if (waiting.current === request) setProblem(FAILED);
    } finally {
      clearTimeout(timer);
      if (waiting.current === request) setBusy(false);
    }
  }

  function clear() {
    waiting.current?.abort();
    waiting.current = null;
    change([]);
    setBusy(false);
    setProblem("");
    input.current?.focus();
  }

  function submit(event: FormEvent) {
    event.preventDefault();
    ask(text);
  }

  function keys(event: KeyboardEvent<HTMLTextAreaElement>) {
    if (event.key === "Enter" && !event.shiftKey && !event.nativeEvent.isComposing) {
      event.preventDefault();
      ask(text);
    }
  }

  const lastAsked = lines.at(-1)?.from === "visitor" ? lines.at(-1)!.text : "";

  return (
    <>
      <button ref={opener} type="button" className="stylist-button" aria-haspopup="dialog" aria-expanded={open} hidden={open} onClick={show}>
        <Image src={figure} alt="" className="stylist-figure" />
        <Image src={portrait} alt="" className="stylist-face" />
        <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 5.5h14a1.5 1.5 0 0 1 1.5 1.5v8a1.5 1.5 0 0 1-1.5 1.5h-7l-4.5 3.5v-3.5H5A1.5 1.5 0 0 1 3.5 15V7A1.5 1.5 0 0 1 5 5.5z" /></svg>
        <span>Talk to {site.stylistName}</span>
      </button>
      <dialog
        ref={dialog}
        className="stylist"
        aria-labelledby="stylist-title"
        onClose={() => {
          flushSync(() => setOpen(false));
          opener.current?.focus({ preventScroll: true });
        }}
        onKeyDown={(e) => e.key === "Escape" && dialog.current?.close()}
      >
        <div className="stylist-top">
          <Image src={portrait} alt="" />
          <h2 id="stylist-title">{site.stylistName}</h2>
          <button type="button" onClick={() => dialog.current?.close()}>Close</button>
        </div>
        <div className="stylist-log" ref={log} role="log" aria-label="Chat" tabIndex={0}>
          <p className="stylist-line" data-from="stylist">{HELLO}</p>
          {!lines.length && (
            <div className="stylist-ideas">
              {IDEAS.map((idea) => <button key={idea} type="button" className="pill" onClick={() => ask(idea)}>{idea}</button>)}
            </div>
          )}
          {lines.map((line, i) => (
            <div key={i} className="stylist-turn" data-from={line.from}>
              <p className="stylist-line" data-from={line.from}>
                <span className="visually-hidden">{line.from === "visitor" ? "You: " : `${site.stylistName}: `}</span>{line.text}
              </p>
              {line.pieces && <Pieces slugs={line.pieces} onOpen={() => isPhone() && dialog.current?.close()} />}
            </div>
          ))}
          {busy && <p className="stylist-line" data-from="stylist">Looking through the collection…</p>}
          {problem && (
            <div className="stylist-problem">
              <p>{problem}</p>
              {lastAsked && <button type="button" className="text-link" onClick={() => ask(lastAsked, lines.slice(0, -1))}>Try again</button>}
            </div>
          )}
        </div>
        <form className="stylist-form" onSubmit={submit}>
          <label className="visually-hidden" htmlFor="stylist-text">Your message</label>
          <textarea
            id="stylist-text" ref={input} rows={2} maxLength={MAX_LENGTH} value={text} placeholder={`Write to ${site.stylistName}`}
            onChange={(e) => setText(e.target.value)} onKeyDown={keys}
          />
          <button type="submit" className="button" aria-disabled={busy || !text.trim()}>Send</button>
        </form>
        <p className="stylist-note">
          {site.stylistName} is an AI and can make mistakes. We do not store your chat.{" "}
          <Link href="/privacy/#stylist" onClick={() => isPhone() && dialog.current?.close()}>Privacy</Link>
          {lines.length > 0 && <button type="button" onClick={clear}>Clear chat</button>}
        </p>
      </dialog>
    </>
  );
}
