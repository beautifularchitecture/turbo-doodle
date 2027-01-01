"use client";

import { useState } from "react";
import type { Piece } from "@/lib/money";
import { call } from "@/lib/shop";

/** Saves something, then shows the new numbers. Says whether it worked. */
export type Run = (work: () => Promise<unknown>, done: string) => Promise<boolean>;
export const post = (what: string, body: object) => call("POST", `/api/admin/money/${what}`, body);
export const label = (name: string, option: string) => (option ? `${name}, ${option}` : name);
export const plain = (cents: number) => (cents / 100).toFixed(2);
export const split = (value: string) => ({ slug: value.split("|")[0], option: value.split("|")[1] ?? "" });

export function PieceSelect({ pieces, id, value, onChange, another }: { pieces: Piece[]; id: string; value: string; onChange: (value: string) => void; another?: string }) {
  return (
    <select id={id} className="pill" value={value} onChange={(e) => onChange(e.target.value)}>
      <option value="" disabled>Choose a piece</option>
      {another && <option value="|">{another}</option>}
      {pieces.filter((p) => !p.archived || p.slug === split(value).slug).flatMap((p) => (p.options.length ? p.options : [""]).map((o) => <option key={`${p.slug}|${o}`} value={`${p.slug}|${o}`}>{label(p.name, o)}</option>))}
    </select>
  );
}

/** Asks once more before it takes something back. */
export function Undo({ what, onYes, word = "Undo" }: { what: string; onYes: () => void; word?: string }) {
  const [asking, setAsking] = useState(false);
  if (!asking) return <button type="button" className="text-link" aria-label={`${word} ${what}`} onClick={() => setAsking(true)}>{word}</button>;
  return <span>{word}? <button type="button" className="text-link" onClick={() => { setAsking(false); onYes(); }}>Yes</button> <button type="button" className="text-link" onClick={() => setAsking(false)}>No</button></span>;
}
