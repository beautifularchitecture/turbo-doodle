"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { AdminForm } from "@/components/AdminForm";
import { getProduct } from "@/lib/products";
import { call, ShopError } from "@/lib/shop";
import { type Cells, readSheet, toCsv } from "@/scripts/sheet";

export type Saved = { code: string; cells: Cells; updatedAt: string; updatedBy: string; archived: boolean };
export type Count = { slug: string; option: string; left: number };
type State = { products: Saved[]; stock: Count[]; photos: string[]; changed: boolean; live: boolean; published: { at: string; by: string } | null };

/** What still needs fixing in one piece. Drafts are checked too, so nothing is a surprise later. */
export const checkPiece = (cells: Cells) =>
  readSheet(toCsv([{ ...cells, Show: "Yes" }])).problems.map((p) => p.replace(/^Row 2( \(.*?\))?: /, "")).map((p) => p[0].toUpperCase() + p.slice(1));

/** A new photo comes from the database. One already in the shop comes from the website. */
export const photoAddress = (file: string | undefined, uploaded: string[], live?: string) => {
  if (!file) return undefined;
  return uploaded.includes(file) ? `/api/admin/photos/${file}` : live;
};

const wrong = (error: unknown) => (error instanceof ShopError ? error.message : "We could not do that just now. Please try again.");
const when = (date: string) => new Date(date).toLocaleString("en-AU", { dateStyle: "medium", timeStyle: "short" });

export function AdminProducts() {
  const [state, setState] = useState<State | null>(null);
  const [open, setOpen] = useState<Saved | "new" | null>(null);
  const [words, setWords] = useState("");
  const [show, setShow] = useState("all");
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const [problems, setProblems] = useState<string[]>([]);
  const file = useRef<HTMLInputElement>(null);

  const load = useCallback(() => call<State>("GET", "/api/admin/products").then(setState, (error) => setMessage(wrong(error))), []);
  useEffect(() => void load(), [load]);

  const checked = useMemo(() => (state?.products ?? []).map((p) => ({ ...p, problems: checkPiece(p.cells).length })), [state]);

  async function run(work: () => Promise<string>) {
    setBusy(true);
    setMessage("");
    setProblems([]);
    try {
      const done = await work();
      await load();
      setMessage(done);
    } catch (error) {
      setMessage(wrong(error));
      if (error instanceof ShopError) setProblems(error.problems);
    }
    setBusy(false);
  }
  async function importSheet(text: string) {
    await run(async () => `${(await call<{ added: number }>("POST", "/api/admin/import", text)).added} pieces added or updated. Customers see them after you publish.`);
  }
  const publish = () => run(async () => {
    const { building } = await call<{ building: boolean }>("POST", "/api/admin/publish", {});
    return building ? "Published. The website will show your changes in a few minutes." : "Saved as published. The website will not update until its settings are finished.";
  });

  if (!state) return <p role="status">{message || "One moment…"}</p>;
  if (open) {
    return (
      <AdminForm
        saved={open === "new" ? null : open} codes={state.products.map((p) => p.code)} counts={open === "new" ? [] : state.stock.filter((s) => s.slug === open.code)} photos={state.photos}
        onClose={(text) => { setOpen(null); setMessage(text ?? ""); setProblems([]); void load(); window.scrollTo({ top: 0, behavior: "instant" }); }}
      />
    );
  }

  const leftOf = (code: string) => {
    // A choice that was renamed or removed can still have an old number.
    const now = (state.products.find((p) => p.code === code)?.cells.Choices ?? "").split(";").map((c) => c.trim());
    const rows = state.stock.filter((s) => s.slug === code && now.includes(s.option));
    return rows.length ? rows.reduce((sum, r) => sum + r.left, 0) : null;
  };
  const find = words.trim().toLowerCase();
  const list = checked.filter(({ code, cells, archived, problems: count }) => archived === (show === "archived") &&
    (!find || `${code} ${cells.Name} ${cells.Collection} ${cells.Type} ${cells.Subtype}`.toLowerCase().includes(find)) &&
    (show === "all" || show === "archived" || (show === "draft" ? cells.Show !== "Yes" : show === "fix" ? count > 0 : show === "sold" ? (/sold/i.test(cells.Stock ?? "") || leftOf(code) === 0) : cells.Show === "Yes")));

  return (
    <>
      <div className="admin-bar">
        <button type="button" className="button" disabled={busy || !state.changed} onClick={publish}>Publish</button>
        <p className="small">
          {state.changed ? "You have changes that customers cannot see yet." : state.published ? "Everything is published." : "Nothing to publish yet."}
          {state.published && ` Last published ${when(state.published.at)} by ${state.published.by}.`}
        </p>
      </div>
      <p role="status">{message}</p>
      {problems.length > 0 && <ul className="problem">{problems.slice(0, 20).map((p) => <li key={p}>{p}</li>)}</ul>}

      {state.products.length === 0 ? (
        <div className="sheet">
          <h2>No products yet</h2>
          <p>Start with a copy of the products already on the website. You can then change them here.</p>
          <button type="button" className="button" disabled={busy} onClick={() => importSheet("")}>Copy them in</button>
        </div>
      ) : (
        <>
          <div className="admin-tools">
            <input type="search" aria-label="Find a piece" placeholder="Find a piece" value={words} onChange={(e) => setWords(e.target.value)} />
            <select className="pill" aria-label="Show" value={show} onChange={(e) => setShow(e.target.value)}>
              <option value="all">All pieces</option><option value="shown">In the shop</option><option value="draft">Drafts</option><option value="sold">Sold out</option><option value="fix">Need fixing</option><option value="archived">Archived</option>
            </select>
            <button type="button" className="button button--secondary" onClick={() => { setMessage(""); setOpen("new"); }}>Add a piece</button>
          </div>
          <p className="small" aria-live="polite">{list.length} of {state.products.filter((p) => p.archived === (show === "archived")).length} pieces</p>
          <ul className="admin-list">
            {list.map((piece) => {
              const { code, cells } = piece;
              const picture = photoAddress(cells.Photo, state.photos, getProduct(code)?.photo.src.src);
              return (
                <li key={code}>
                  <button type="button" onClick={() => { setMessage(""); setOpen(piece); }}>
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    {picture ? <img src={picture} alt="" loading="lazy" /> : <span className="admin-nophoto">No photo</span>}
                    <span>
                      <strong>{cells.Name || code}</strong>
                      <span className="small">{[cells.Collection, cells.Type, cells.Subtype].filter(Boolean).join(", ")}</span>
                      {piece.problems > 0 && <span className="problem">{piece.problems} to fix</span>}
                    </span>
                    <span className="admin-facts">
                      <span className="price">{cells.Price && /^\d/.test(cells.Price) ? `$${cells.Price}` : cells.Price || "No price"}</span>
                      <span className="small">{piece.archived ? "Archived" : cells.Show === "Yes" ? cells.Stock : "Draft"}{leftOf(code) !== null && `, ${leftOf(code)} left`}{cells.Example === "Yes" && ", example"}</span>
                    </span>
                  </button>
                </li>
              );
            })}
          </ul>
        </>
      )}
      <div className="admin-sheet">
        <h2>Spreadsheet</h2>
        <p>Add many pieces at once, or save a copy of everything. A piece with the same code is replaced. A “Quantity” column sets how many you have, and leaving it out keeps the numbers as they are. In Excel, save as “CSV UTF-8”.</p>
        <input
          ref={file} type="file" accept=".csv,text/csv" hidden aria-label="Choose a spreadsheet"
          onChange={async (e) => { const chosen = e.target.files?.[0]; e.target.value = ""; if (chosen) await importSheet(await chosen.text()); }}
        />
        <button type="button" className="text-link" disabled={busy} onClick={() => file.current?.click()}>Upload a spreadsheet</button>
        <a className="text-link" href="/api/admin/export" download="products.csv">Download a copy</a>
      </div>
    </>
  );
}
