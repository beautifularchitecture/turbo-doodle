import { splitStep, words } from "@/lib/words";

/** Wording from lib/words.ts. The "data-words" mark lets the admin page show a change before it is published. */
export function Line({ k, as: Tag = "p", className }: { k: string; as?: "h1" | "h2" | "p" | "span"; className?: string }) {
  return <Tag data-words={k} className={className}>{words(k)}</Tag>;
}
export function Paragraphs({ k }: { k: string }) {
  return <div data-words={k} data-kind="text" className="words">{words(k).split(/\n\s*\n/).map((p, i) => <p key={i}>{p}</p>)}</div>;
}
export function List({ k, as: Tag = "ul" }: { k: string; as?: "ul" | "ol" }) {
  return <Tag data-words={k} data-kind="list">{words(k).split("\n").map((item, i) => <li key={i}>{item}</li>)}</Tag>;
}
export function Steps({ k, className }: { k: string; className?: string }) {
  return <ol data-words={k} data-kind="steps" className={className}>{words(k).split("\n").map((step, i) => <li key={i}><h3>{splitStep(step)[0]}</h3><p>{splitStep(step)[1]}</p></li>)}</ol>;
}
