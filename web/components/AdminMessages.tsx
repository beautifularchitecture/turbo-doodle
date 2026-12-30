"use client";

import { useEffect, useState } from "react";
import { niceDate } from "@/lib/order";
import { call, ShopError } from "@/lib/shop";

type Message = { id: number; kind: string; name: string; email: string; message: string; done: boolean; createdAt: string };

export function AdminMessages() {
  const [messages, setMessages] = useState<Message[] | null>(null);
  const [problem, setProblem] = useState("");
  const [asking, setAsking] = useState(0);
  const wrong = (error: unknown) => setProblem(error instanceof ShopError ? error.message : "We could not do that just now. Please try again.");
  useEffect(() => void call<Message[]>("GET", "/api/admin/messages").then(setMessages, wrong), []);
  const run = (work: Promise<unknown>, change: (now: Message[]) => Message[]) =>
    work.then(() => { setProblem(""); setAsking(0); setMessages((now) => change(now!)); }, wrong);

  if (!messages) return <p role="status">{problem || "One moment…"}</p>;
  return (
    <>
      <p role="alert" className="problem">{problem}</p>
      <p className="small">Messages are deleted by themselves after a year.</p>
      {messages.length === 0 && <p>No messages yet.</p>}
      <ul className="admin-messages">
        {messages.map((m) => (
          <li key={m.id} data-done={m.done || undefined}>
            <p><strong>{m.name}</strong> <span className="small">{m.kind === "group" ? "Group order" : "Question"}, {niceDate(m.createdAt)}{m.done && ", answered"}</span></p>
            <p className="admin-message-text">{m.message}</p>
            <div className="admin-save">
              <a className="text-link" href={`mailto:${m.email}`}>Reply to {m.email}</a>
              <button type="button" className="text-link" onClick={() => run(call("PUT", `/api/admin/messages/${m.id}`, { done: !m.done }), (now) => now.map((x) => (x.id === m.id ? { ...x, done: !m.done } : x)))}>{m.done ? "Not answered yet" : "Mark as answered"}</button>
              {asking === m.id
                ? <span>Delete it? <button type="button" className="text-link" onClick={() => run(call("DELETE", `/api/admin/messages/${m.id}`), (now) => now.filter((x) => x.id !== m.id))}>Yes, delete</button> <button type="button" className="text-link" onClick={() => setAsking(0)}>Keep it</button></span>
                : <button type="button" className="text-link" onClick={() => setAsking(m.id)}>Delete</button>}
            </div>
          </li>
        ))}
      </ul>
    </>
  );
}
