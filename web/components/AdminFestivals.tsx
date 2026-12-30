"use client";

import Image from "next/image";
import { useCallback, useEffect, useState } from "react";
import { codeFrom } from "@/components/AdminForm";
import { niceDay, today } from "@/lib/order";
import { products } from "@/lib/products";
import { call, ShopError, uploadPhoto } from "@/lib/shop";
import { shrink } from "@/lib/shrink";

type Festival = { slug: string; name: string; intro: string; photo: string | null; photoAlt: string; pieces: string[]; startsOn: string; endsOn: string; orderBy: string | null; on: boolean };
const BLANK: Festival = { slug: "", name: "", intro: "", photo: null, photoAlt: "", pieces: [], startsOn: "", endsOn: "", orderBy: null, on: false };

export function festivalState({ on, startsOn, endsOn }: Pick<Festival, "on" | "startsOn" | "endsOn">) {
  if (!on) return "Off";
  if (endsOn < today()) return "Finished";
  return startsOn > today() ? `Starts ${niceDay(startsOn)}` : `Showing until ${niceDay(endsOn)}`;
}

export function AdminFestivals() {
  const [festivals, setFestivals] = useState<Festival[] | null>(null);
  const [edit, setEdit] = useState<Festival | null>(null);
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);
  const [asking, setAsking] = useState(false);
  const wrong = useCallback((error: unknown) => setMessage(error instanceof ShopError ? error.message : "We could not do that just now. Please try again."), []);
  const load = useCallback(() => call<Festival[]>("GET", "/api/admin/festivals").then(setFestivals, wrong), [wrong]);
  useEffect(() => void load(), [load]);

  async function run(work: () => Promise<unknown>, done: string) {
    setBusy(true);
    setMessage("");
    try {
      await work();
      await load();
      setEdit(null);
      setAsking(false);
      setMessage(done);
    } catch (error) {
      wrong(error);
    }
    setBusy(false);
  }

  if (!festivals) return <p role="status">{message || "One moment…"}</p>;
  if (!edit) {
    return (
      <>
        <p role="status">{message}</p>
        <p className="small">A page for one festival, with a place on the homepage. It opens and closes by itself on the days you choose, without publishing.</p>
        <button type="button" className="button admin-new" onClick={() => { setMessage(""); setEdit(BLANK); }}>Add a festival</button>
        <ul className="admin-list">
          {festivals.map((f) => (
            <li key={f.slug}><button type="button" className="admin-plain" onClick={() => { setMessage(""); setEdit(f); }}><span><strong>{f.name}</strong><span className="small">{f.pieces.length} pieces</span></span><span className="admin-facts">{festivalState(f)}</span></button></li>
          ))}
        </ul>
      </>
    );
  }

  const set = (more: Partial<Festival>) => setEdit({ ...edit, ...more });
  const slug = edit.slug || codeFrom(edit.name);
  const isNew = !edit.slug;
  const day = (key: "startsOn" | "endsOn" | "orderBy", label: string) => (
    <div className="field"><label htmlFor={`v-${key}`}>{label}</label><input id={`v-${key}`} type="date" value={edit[key] ?? ""} onChange={(e) => set({ [key]: e.target.value || (key === "orderBy" ? null : "") })} /></div>
  );
  async function addPhoto(file: File | undefined) {
    if (!file) return;
    setBusy(true);
    setMessage("");
    try {
      const name = `festival-${Date.now()}.jpg`;
      await uploadPhoto(name, await shrink(file));
      setEdit((now) => now && { ...now, photo: name });
    } catch (error) {
      setMessage(error instanceof ShopError ? error.message : "That photo could not be used. Try a JPG or PNG.");
    }
    setBusy(false);
  }
  return (
    <form className="admin-form" onSubmit={(e) => {
      e.preventDefault();
      if (isNew && festivals.some((f) => f.slug === slug)) return setMessage("There is already a festival with this name. Open it and change its dates.");
      void run(() => call("PUT", `/api/admin/festivals/${slug}`, edit), `${edit.name} is saved. ${festivalState(edit)}.`);
    }}>
      <button type="button" className="text-link" onClick={() => { setEdit(null); setMessage(""); }}>Back to all festivals</button>
      <h2>{isNew ? "New festival" : edit.name}</h2>
      <label className="admin-tick"><input type="checkbox" checked={edit.on} onChange={(e) => set({ on: e.target.checked })} />On, between these days</label>
      <div className="admin-three">{day("startsOn", "First day to show it")}{day("endsOn", "Last day to show it")}{day("orderBy", "Last day to order (optional)")}</div>
      <div className="field"><label htmlFor="v-name">Name, such as Vishu</label><input id="v-name" maxLength={60} value={edit.name} onChange={(e) => set({ name: e.target.value })} /></div>
      <div className="field"><label htmlFor="v-intro">Short introduction</label><textarea id="v-intro" rows={3} maxLength={400} value={edit.intro} onChange={(e) => set({ intro: e.target.value })} /></div>
      <div className="admin-choose"><label>Banner photo (optional)<input type="file" accept="image/*" onChange={(e) => void addPhoto(e.target.files?.[0])} /></label></div>
      <p className="small">Use a photo of your own pieces. Without one, the first piece’s photo shows.</p>
      {edit.photo && (
        <>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img className="admin-banner" src={`/api/admin/photos/${edit.photo}`} alt="" />
          <div className="field"><label htmlFor="v-alt">What the photo shows</label><input id="v-alt" maxLength={200} value={edit.photoAlt} onChange={(e) => set({ photoAlt: e.target.value })} /></div>
          <p><button type="button" className="text-link" onClick={() => set({ photo: null, photoAlt: "" })}>Remove the photo</button></p>
        </>
      )}
      <fieldset className="admin-pick">
        <legend>Pieces to show ({edit.pieces.length})</legend>
        <p className="small">These are the pieces in the shop now. They show in the order you tick them.</p>
        <div>
          {products.map((p) => (
            <label key={p.slug}><input type="checkbox" checked={edit.pieces.includes(p.slug)} onChange={(e) => set({ pieces: e.target.checked ? [...edit.pieces, p.slug] : edit.pieces.filter((s) => s !== p.slug) })} /><Image src={p.photo.src} alt="" /><span>{p.name}</span></label>
          ))}
        </div>
      </fieldset>
      <div className="admin-save">
        <button type="submit" className="button" disabled={busy}>Save</button>
        {!isNew && (asking
          ? <span>Delete {edit.name}? <button type="button" className="text-link" onClick={() => void run(() => call("DELETE", `/api/admin/festivals/${edit.slug}`), "Deleted.")}>Yes, delete</button> <button type="button" className="text-link" onClick={() => setAsking(false)}>Keep it</button></span>
          : <button type="button" className="text-link" onClick={() => setAsking(true)}>Delete</button>)}
        <span role="alert" className="problem">{message}</span>
      </div>
    </form>
  );
}
