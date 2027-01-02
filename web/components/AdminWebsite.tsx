"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import feather from "@/images/logo-feather.webp";
import round from "@/images/logo.webp";
import { type Field, problemWith, type Values, wordsToAvoid } from "@/lib/settings";
import { call, ShopError, uploadPhoto } from "@/lib/shop";
import { smallLogo } from "@/lib/shrink";
import { nameNote, site } from "@/lib/site";
import { FIELDS, GROUPS, STARTS } from "@/lib/website";
import { fill, PAGES, splitStep } from "@/lib/words";

type State = { edits: Values; seen: string | null; changed: boolean; live: boolean; versions: { id: number; at: string; by: string; changes: number }[] };
const wrong = (error: unknown) => (error instanceof ShopError ? error.message : "We could not do that just now. Please try again.");
const when = (date: string) => new Date(date).toLocaleString("en-AU", { dateStyle: "medium", timeStyle: "short" });
const LOGOS: Record<string, { start: string; place: string }> = { "logo.small": { start: feather.src, place: ".logo-feather" }, "logo.round": { start: round.src, place: ".footer-logo" } };
const logoAddress = (key: string, value: string) => (value ? `/api/admin/photos/${value}` : LOGOS[key].start);

/** Shows the changes inside the real page, before anyone else sees them. */
function paint(page: Document, values: Values) {
  const filled = (key: string) => fill(values[key] || STARTS[key], { name: values.name || site.name, contact: values.contact || site.contact });
  const make = (tag: string, text: string) => Object.assign(page.createElement(tag), { textContent: text });
  for (const spot of page.querySelectorAll<HTMLElement>("[data-words]")) {
    const text = filled(spot.dataset.words!);
    if (spot.dataset.shows === text) continue;
    spot.dataset.shows = text;
    const kind = spot.dataset.kind;
    if (!kind) spot.textContent = text;
    else if (kind === "text") spot.replaceChildren(...text.split(/\n\s*\n/).map((p) => make("p", p)));
    else spot.replaceChildren(...text.split("\n").filter((l) => l.trim()).map((item) => {
      if (kind === "list") return make("li", item);
      const step = page.createElement("li");
      step.append(make("h3", splitStep(item)[0]), make("p", splitStep(item)[1]));
      return step;
    }));
  }
  for (const spot of page.querySelectorAll(".logo > span, .footer-name > span")) spot.textContent = values.name || site.name;
  for (const spot of page.querySelectorAll("[data-setting]")) {
    const key = spot.getAttribute("data-setting")!;
    const text = key === "note" ? nameNote({ ...site, ...values, name: values.name || site.name }) : values[key];
    if (spot.textContent !== text) spot.textContent = text;
  }
  for (const [key, { place }] of Object.entries(LOGOS)) for (const spot of page.querySelectorAll<HTMLImageElement>(place)) {
    const address = logoAddress(key, values[key]);
    if (spot.getAttribute("src") !== address) { spot.removeAttribute("srcset"); spot.src = address; }
  }
}

function Preview({ path, values }: { path: string; values: Values }) {
  const frame = useRef<HTMLIFrameElement>(null);
  const latest = useRef(values);
  const ready = useRef(false);
  const show = useCallback(() => { const page = frame.current?.contentDocument; if (page?.body && ready.current) paint(page, latest.current); }, []);
  useEffect(() => { latest.current = values; show(); }, [values, show]);
  // React takes over the page a moment after it loads. Changing its words before then is an error, so wait for React's marks on them.
  const waiting = useRef(0);
  useEffect(() => () => clearInterval(waiting.current), []);
  const wait = () => {
    clearInterval(waiting.current);
    ready.current = false;
    let tries = 0;
    waiting.current = window.setInterval(() => {
      const spots = [...(frame.current?.contentDocument?.querySelectorAll("[data-words], [data-setting]") ?? [])];
      if (++tries < 40 && !spots.every((spot) => Object.keys(spot).some((key) => key.startsWith("__react")))) return;
      clearInterval(waiting.current);
      ready.current = true;
      show();
    }, 150);
  };
  return (
    <div className="site-preview">
      <h2>Preview</h2>
      <p className="small">Only you can see this until you publish.</p>
      <iframe ref={frame} src={path} title="Preview of the page" onLoad={wait} />
    </div>
  );
}

function OneField({ field, value, onChange, onProblem }: { field: Field; value: string; onChange: (value: string) => void; onProblem: (text: string) => void }) {
  const { key, label, hint, kind } = field;
  const id = `site-${key.replace(".", "-")}`;
  const problem = problemWith(field, value.trim());
  const avoid = wordsToAvoid(value);
  const [busy, setBusy] = useState(false);
  const changed = value !== STARTS[key];
  const back = changed && <button type="button" className="text-link" onClick={() => onChange(STARTS[key])}>{kind === "logo" ? "Use the first logo" : "Put the first wording back"}</button>;
  const notes = (
    <>
      {hint && <p className="small" id={`${id}-hint`}>{hint}</p>}
      {problem && <p className="problem" id={`${id}-problem`}>{problem}</p>}
      {avoid.length > 0 && <p className="small">We avoid the word “{avoid[0]}” unless we can prove it.</p>}
    </>
  );
  const described = [hint && `${id}-hint`, problem && `${id}-problem`].filter(Boolean).join(" ") || undefined;
  if (kind === "yes") return <div className="site-field"><label className="admin-tick"><input type="checkbox" checked={value === "yes"} onChange={(e) => onChange(e.target.checked ? "yes" : "no")} />{label}</label></div>;
  if (kind === "logo") {
    return (
      <div className="site-field" role="group" aria-label={label}>
        <p>{label}</p>
        <div className="site-logo">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={logoAddress(key, value)} alt={value ? "Your logo" : "The first logo"} />
          <label className="button button--secondary">
            {busy ? "One moment…" : "Choose a picture"}
            <input
              type="file" accept="image/png,image/webp,image/jpeg,image/svg+xml" className="visually-hidden" disabled={busy}
              onChange={async (e) => {
                const file = e.target.files?.[0];
                e.target.value = "";
                if (!file) return;
                setBusy(true);
                onProblem("");
                try {
                  const name = `${key.replace(".", "-")}-${crypto.randomUUID().slice(0, 8)}.png`;
                  await uploadPhoto(name, await smallLogo(file));
                  onChange(name);
                } catch (error) {
                  onProblem(error instanceof ShopError ? error.message : "That picture cannot be used. Try a PNG, JPG or WebP.");
                }
                setBusy(false);
              }}
            />
          </label>
          {back}
        </div>
      </div>
    );
  }
  const common = { id, value, "aria-invalid": Boolean(problem), "aria-describedby": described, onChange: (e: { target: { value: string } }) => onChange(e.target.value) };
  return (
    <div className="site-field">
      <label htmlFor={id}>{label}</label>
      {kind === "line" ? <input {...common} /> : <textarea {...common} rows={Math.min(14, Math.max(3, Math.ceil(value.length / 55) + value.split("\n").length - 1))} />}
      {notes}
      {back}
    </div>
  );
}

/** The "Settings" and "Text" parts. They are saved and published together. */
export function AdminWebsite({ part }: { part: "settings" | "text" }) {
  const [state, setState] = useState<State | null>(null);
  const [values, setValues] = useState<Values>(STARTS);
  const [page, setPage] = useState(0);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const [problems, setProblems] = useState<string[]>([]);

  const load = useCallback(() => call<State>("GET", "/api/admin/website").then((now) => {
    setState(now);
    setValues({ ...STARTS, ...now.edits });
  }), []);
  useEffect(() => void load().catch((error) => setMessage(wrong(error))), [load]);

  const saved: Values = { ...STARTS, ...state?.edits };
  const unsaved = state !== null && FIELDS.some(({ key }) => values[key] !== saved[key]);
  useEffect(() => {
    if (!unsaved) return;
    const warn = (event: BeforeUnloadEvent) => event.preventDefault();
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [unsaved]);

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
  const save = () => call("PUT", "/api/admin/website", { values, seen: state?.seen ?? null });
  const publish = () => run(async () => {
    if (unsaved) {
      await save();
      // So that a second try still works if only the publishing fails.
      await load();
    }
    const { building } = await call<{ building: boolean }>("POST", "/api/admin/website/publish", {});
    return building ? "Published. The website will show your changes in a few minutes." : "Saved as published. The website will not update until its settings in Cloudflare are finished.";
  });
  const bringBack = (id: number) => {
    if (unsaved && !window.confirm("Bring this version back without saving your changes?")) return;
    void run(async () => {
      await call("POST", "/api/admin/website/restore", { id });
      return "That version is back in the form. Check it, then press Publish.";
    });
  };

  const newName = values.name !== STARTS.name && ["spelling", "say", "names.en"].some((key) => STARTS[key] && values[key] === STARTS[key]);

  if (!state) return <p role="status">{message || "One moment…"}</p>;
  const fields = (list: Field[]) => list.map((field) => <OneField key={field.key} field={field} value={values[field.key]} onChange={(value) => setValues((now) => ({ ...now, [field.key]: value }))} onProblem={setMessage} />);
  return (
    <>
      {!state.live && <p className="small site-note">You can change and save everything here. Publishing reaches the website once <code>BUILD_KEY</code> and <code>DEPLOY_HOOK</code> are set in Cloudflare.</p>}

      {part === "text" && (
        <div className="admin-tabs" role="group" aria-label="Page">
          {PAGES.map((p, i) => <button key={p.name} type="button" className="pill" aria-pressed={page === i} onClick={() => setPage(i)}>{p.name}</button>)}
        </div>
      )}
      <div className="site-edit">
        <div>
          {part === "settings"
            ? GROUPS.map((group) => <section key={group.name} className="site-group"><h2>{group.name}</h2>{group.note && <p className="small">{group.note}</p>}{group === GROUPS[0] && newName && <p>The new name is not everywhere yet. Also change or clear its spelling, sound and meaning here, and the gold names below.</p>}{fields(group.fields)}</section>)
            : <section className="site-group"><h2>{PAGES[page].name}</h2><p className="small">Returns, privacy, safety and gift card terms are left out on purpose. They carry legal meaning, so ask for those to be changed.</p>{fields(PAGES[page].fields)}</section>}
        </div>
        <Preview key={part === "settings" ? "/" : PAGES[page].path} path={part === "settings" ? "/" : PAGES[page].path} values={values} />
      </div>
      <div className="admin-save">
        {problems.length > 0 && <ul className="problem site-problems">{problems.slice(0, 3).map((p) => <li key={p}>{p}</li>)}{problems.length > 3 && <li>and {problems.length - 3} more</li>}</ul>}
        <button type="button" className="button" disabled={busy || !(unsaved || state.changed)} onClick={publish}>Publish</button>
        <button type="button" className="button button--secondary" disabled={busy || !unsaved} onClick={() => run(async () => { await save(); return "Saved. Customers see it after you publish."; })}>Save for later</button>
        <p className="small" role="status">{message ? `${message} ` : ""}{unsaved ? "Not saved yet." : state.changed ? "Saved, but customers cannot see it yet." : "Everything is published."}</p>
      </div>
      {state.versions.length > 0 && (
        <details className="site-versions">
          <summary>Earlier versions</summary>
          <p className="small">Settings and text together. Bringing one back changes only this form until you publish.</p>
          <ul className="admin-messages">
            {state.versions.map((v, i) => (
              <li key={v.id}>
                <p>{when(v.at)} by {v.by}{i === 0 && " (the newest)"}</p>
                <p className="small">{v.changes === 0 ? "The first wording and settings" : `${v.changes} ${v.changes === 1 ? "change" : "changes"} from the first wording and settings`}</p>
                <button type="button" className="text-link" disabled={busy} aria-label={`Bring back the version from ${when(v.at)}`} onClick={() => bringBack(v.id)}>Bring back</button>
              </li>
            ))}
          </ul>
        </details>
      )}
    </>
  );
}
