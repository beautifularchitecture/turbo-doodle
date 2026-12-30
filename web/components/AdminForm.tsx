"use client";

import { type ReactNode, useEffect, useState } from "react";
import { checkPiece, type Count, photoAddress, type Saved } from "@/components/AdminProducts";
import { feelings } from "@/lib/feelings";
import { getProduct } from "@/lib/products";
import { call, ShopError, uploadPhoto } from "@/lib/shop";
import { collections, type Section, tags } from "@/lib/taxonomy";
import { type Cells, SHEET } from "@/scripts/sheet";

const list = (text = "") => text.split(/[;,]/).map((s) => s.trim()).filter(Boolean);
const codeFrom = (name: string) => name.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f’']/g, "").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 60);
const PHOTOS = [["Photo", "Main photo, upright"], ["Worn photo", "Someone wearing it (optional)"], ["True size photo", "Beside a measuring line (optional)"], ["Box photo", "The box it comes in (optional)"]] as const;
const TAGS = [["Colour", tags.colour], ["Style", tags.style], ["Occasion", tags.occasion], ["Materials", tags.material], ["Feeling", feelings.map((f) => f.name)]] as const;
const BLANK: Cells = { Show: "No", "New arrival": "No", Example: "No", Stock: "Ready" };

/** Makes a phone photo small enough to store, and turns it the right way up. */
async function shrink(file: File): Promise<Blob> {
  const picture = await createImageBitmap(file, { imageOrientation: "from-image" });
  const scale = Math.min(1, 1600 / Math.max(picture.width, picture.height));
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(picture.width * scale);
  canvas.height = Math.round(picture.height * scale);
  const pen = canvas.getContext("2d")!;
  pen.fillStyle = "#fff"; // JPG has no see-through parts.
  pen.fillRect(0, 0, canvas.width, canvas.height);
  pen.drawImage(picture, 0, 0, canvas.width, canvas.height);
  for (const quality of [0.88, 0.75, 0.6, 0.4]) {
    const blob = await new Promise<Blob | null>((done) => canvas.toBlob(done, "image/jpeg", quality));
    if (blob && blob.size < 1_300_000) return blob;
  }
  throw new Error("Too large");
}

export function AdminForm({ saved, codes, counts, photos, onClose }: { saved: Saved | null; codes: string[]; counts: Count[]; photos: string[]; onClose: (message?: string) => void }) {
  const [cells, setCells] = useState<Cells>(saved?.cells ?? BLANK);
  const before = (option: string) => String(counts.find((c) => c.option === option)?.left ?? "");
  const [have, setHave] = useState<Record<string, string>>({});
  const [uploaded, setUploaded] = useState(photos);
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);
  const [asking, setAsking] = useState(false);
  const [newDetail, setNewDetail] = useState("");
  const live = saved && getProduct(saved.code);
  const code = saved?.code ?? codeFrom(cells.Name ?? "");
  const problems = checkPiece({ ...cells, Code: code });
  const options = cells["Choice name"] && list(cells.Choices).length ? list(cells.Choices) : [""];
  const newCounts = options.filter((o) => (have[o] ?? before(o)) !== before(o));
  const changed = JSON.stringify(cells) !== JSON.stringify(saved?.cells ?? BLANK) || newCounts.length > 0;

  // The braces matter: newer browsers return a value from scrollTo, which React would try to run on closing.
  useEffect(() => { window.scrollTo({ top: 0, behavior: "instant" }); }, []);
  useEffect(() => {
    if (!changed) return;
    const warn = (event: BeforeUnloadEvent) => event.preventDefault();
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [changed]);

  const set = (more: Cells) => setCells((now) => Object.fromEntries(Object.entries({ ...now, ...more }).filter(([, v]) => v !== "")));
  const text = (name: string, label = name, extra: { rows?: number; hint?: string; inputMode?: "decimal"; placeholder?: string } = {}) => {
    const id = `a-${name.toLowerCase().replace(/[^a-z]+/g, "-")}`;
    const props = { id, value: cells[name] ?? "", placeholder: extra.placeholder, onChange: (e: { target: { value: string } }) => set({ [name]: e.target.value }), "aria-describedby": extra.hint && `${id}-hint` };
    return (
      <div className="field" key={name}>
        <label htmlFor={id}>{label}</label>
        {extra.rows ? <textarea rows={extra.rows} maxLength={5000} {...props} /> : <input maxLength={300} inputMode={extra.inputMode} {...props} />}
        {extra.hint && <p className="small" id={`${id}-hint`}>{extra.hint}</p>}
      </div>
    );
  };
  const tick = (name: string, label: string) => (
    <label className="admin-tick"><input type="checkbox" checked={cells[name] === "Yes"} onChange={(e) => set({ [name]: e.target.checked ? "Yes" : "No" })} />{label}</label>
  );
  const choose = (name: string, options: string[], clear: string[] = []) => (
    <div className="field" key={name}>
      <label htmlFor={`a-${name}`}>{name}</label>
      <select id={`a-${name}`} className="pill" value={cells[name] ?? ""} onChange={(e) => set({ [name]: e.target.value, ...Object.fromEntries(clear.map((c) => [c, ""])) })}>
        <option value="">Choose</option>{options.map((o) => <option key={o}>{o}</option>)}
      </select>
    </div>
  );
  const child = (level: Section[] | undefined, name: string) => level?.find((s) => s.name === cells[name])?.children;
  const types = child(collections, "Collection");
  const subtypes = child(types, "Type");
  const details = [...SHEET.details, ...Object.keys(cells).filter((c) => c.startsWith(SHEET.detail)).map((c) => c.slice(SHEET.detail.length))];

  async function run(work: () => Promise<void>) {
    setBusy(true);
    setMessage("");
    try {
      await work();
    } catch (error) {
      setMessage(error instanceof ShopError ? error.message : "We could not do that just now. Please try again.");
    }
    setBusy(false);
  }
  const save = () => run(async () => {
    if (!saved && codes.includes(code)) return setMessage("Another piece already has this name. Change the name a little.");
    if (!code) return setMessage("Give the piece a name first.");
    if (newCounts.some((o) => !/^\d{0,5}$/.test(have[o]))) return setMessage("How many you have must be a whole number, or empty.");
    const number = (text: string) => (text === "" ? null : Number(text));
    await call("PUT", `/api/admin/products/${code}`, { cells, seen: saved?.updatedAt ?? null, counts: newCounts.map((option) => ({ option, was: number(before(option)), now: number(have[option]) })) });
    onClose(`${cells.Name} is saved.${cells.Show === "Yes" ? " Customers see it after you publish." : " It is a draft."}`);
  });
  const addPhoto = (name: string, file: File) => run(async () => {
    if (!code) return setMessage("Give the piece a name first.");
    const small = await shrink(file).catch(() => null);
    if (!small) return setMessage("This browser cannot open that photo. Save it as JPG or PNG, then try again.");
    const photo = `${code}-${codeFrom(name)}-${Date.now().toString(36)}.jpg`;
    await uploadPhoto(photo, small);
    setUploaded((now) => [...now, photo]);
    set({ [name]: photo });
  });
  const part = (title: string, children: ReactNode, open = false) => <details className="admin-part" open={open}><summary>{title}</summary>{children}</details>;

  return (
    <form className="admin-form" onSubmit={(e) => { e.preventDefault(); void save(); }}>
      <button type="button" className="text-link" onClick={() => { if (!changed || window.confirm("Leave without saving your changes?")) onClose(); }}>Back to all pieces</button>
      <h2>{cells.Name || "New piece"}</h2>
      <div className="admin-ticks">{tick("Show", "Show in the shop")}{tick("New arrival", "New arrival")}{tick("Example", "Example, not for sale")}</div>
      {text("Name", "Name", { hint: saved ? `Web address: /product/${code}/` : code ? `Its web address will be /product/${code}/ and cannot change later.` : undefined })}
      <div className="field-pair">
        {text("Price", "Price in A$", { inputMode: "decimal", placeholder: "35 or 35.50" })}
        {choose("Stock", ["Ready", "Pre-order", "Sold out"])}
      </div>
      {cells.Stock !== "Pre-order" && (
        <fieldset className="admin-counts">
          <legend>How many you have</legend>
          <p className="small">Goes down by itself with each order, and shows “Sold out” at 0. Leave it empty if you do not want to count. This changes in the shop at once, without publishing.</p>
          <div className="admin-three">
            {options.map((o) => (
              <div className="field" key={o}>
                <label htmlFor={`count-${o}`}>{o || "Number"}</label>
                <input id={`count-${o}`} inputMode="numeric" maxLength={5} value={have[o] ?? before(o)} onChange={(e) => setHave({ ...have, [o]: e.target.value.trim() })} />
              </div>
            ))}
          </div>
        </fieldset>
      )}
      <div className="admin-three">
        {choose("Collection", collections.map((c) => c.name), ["Type", "Subtype"])}
        {types && choose("Type", types.map((t) => t.name), ["Subtype"])}
        {subtypes && choose("Subtype", subtypes.map((t) => t.name))}
      </div>
      {text("Short detail", "Short detail", { hint: "One useful fact, shown under the name." })}
      {text("Description", "Description", { rows: 3 })}

      {part("Photos", (
        <div className="admin-photos">
          {PHOTOS.map(([name, label]) => {
            const picture = photoAddress(cells[name], uploaded, { Photo: live?.photo, "Worn photo": live?.wornPhoto, "True size photo": live?.trueSizePhoto, "Box photo": live?.boxPhoto }[name]?.src.src);
            return (
              <div key={name}>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                {picture ? <img src={picture} alt={cells[`${name} description`] ?? ""} /> : <span className="admin-nophoto">{cells[name] ? cells[name] : "No photo"}</span>}
                <label className="admin-choose">{label}<input type="file" accept="image/*" disabled={busy} onChange={(e) => { const file = e.target.files?.[0]; e.target.value = ""; if (file) void addPhoto(name, file); }} /></label>
                {cells[name] && text(`${name} description`, "What it shows, for people who cannot see it")}
                {cells[name] && name !== "Photo" && <button type="button" className="text-link" onClick={() => set({ [name]: "", [`${name} description`]: "" })}>Remove this photo</button>}
              </div>
            );
          })}
        </div>
      ), true)}

      {part("Choices, sizes and care", (
        <>
          <div className="field-pair">{text("Choice name", "What the customer chooses", { placeholder: "Size" })}{text("Choices", "The choices", { placeholder: "S; M; L" })}</div>
          {text("Care", "Care", { rows: 2 })}
          <h3>Size and materials</h3>
          <div className="admin-three">{[...new Set(details)].map((d) => text(SHEET.detail + d, d))}</div>
          <div className="admin-add">
            <input aria-label="Name of another detail" placeholder="Another detail, such as Pockets" value={newDetail} maxLength={40} onChange={(e) => setNewDetail(e.target.value)} />
            <button type="button" className="text-link" disabled={!newDetail.trim()} onClick={() => { set({ [SHEET.detail + newDetail.trim()]: "[fill in]" }); setNewDetail(""); }}>Add it</button>
          </div>
        </>
      ))}

      {part("Colours, style and feeling", TAGS.map(([name, options]) => {
        const chosen = list(cells[name]);
        return (
          <fieldset className="admin-tags" key={name}>
            <legend>{name}</legend>
            {name === "Materials" && <p className="small">Only what the supplier confirmed in writing.</p>}
            {name === "Feeling" && <p className="small">Used by the stylist. Choose about 5 to 11 that the piece really supports.</p>}
            {options.map((o) => (
              <label key={o}>
                <input type="checkbox" checked={chosen.includes(o)} onChange={(e) => set({ [name]: (e.target.checked ? [...chosen, o] : chosen.filter((c) => c !== o)).join("; ") })} />
                <span className="pill">{o}</span>
              </label>
            ))}
          </fieldset>
        );
      }))}

      {part("The story", (
        <>
          <p className="small">Optional, but fill in all of it or none. Two to four short sentences each. True statements only.</p>
          {text(SHEET.headline)}
          {SHEET.story.map((name) => text(name, name, { rows: 3 }))}
          {text(SHEET.tradition, `${SHEET.tradition} (optional)`, { rows: 3 })}
        </>
      ))}

      {problems.length > 0 && (
        <div className="admin-problems">
          <p><strong>{problems.length} to fix before it can be published.</strong> You can save now and finish later if “Show in the shop” is off.</p>
          <ul>{problems.map((p) => <li key={p}>{p}</li>)}</ul>
        </div>
      )}
      <div className="admin-save">
        <button type="submit" className="button" disabled={busy || !changed}>{busy ? "One moment…" : "Save"}</button>
        <p role="alert" className="problem">{message}</p>
        {saved && !asking && <button type="button" className="text-link" onClick={() => setAsking(true)}>Delete</button>}
        {saved && asking && (
          <span>Delete {cells.Name}? <button type="button" className="text-link" onClick={() => run(async () => { await call("DELETE", `/api/admin/products/${code}`); onClose(`${cells.Name} is deleted. Customers see it until you publish.`); })}>Yes, delete</button> <button type="button" className="text-link" onClick={() => setAsking(false)}>Keep it</button></span>
        )}
      </div>
    </form>
  );
}
