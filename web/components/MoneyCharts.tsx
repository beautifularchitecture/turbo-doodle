"use client";

import type { CSSProperties } from "react";
import { money, niceDay } from "@/lib/order";
import { datesFor, type Month, type Part, type PieceNow, type Plan, type ShipmentType, splitPrice } from "@/lib/plan";

/** Checked for colour-blind readers on white. Each name keeps its colour everywhere. */
const COLOURS = { in: "#4a63c0", out: "#c98500", profit: "#00907a", buy: "#a8324a", extra: "#c98500", unsold: "#4a63c0", selling: "#8a8272", keep: "#00907a" };
const dollars = (cents: number) => `${cents < 0 ? "−" : ""}$${Math.round(Math.abs(cents) / 100).toLocaleString("en-AU")}`;
const monthName = (month: string, long = false) => new Date(`${month}-01T00:00:00Z`).toLocaleDateString("en-AU", { month: long ? "long" : "short", timeZone: "UTC", ...(long && { year: "numeric" }) });

type Stage = { name: string; big: string; small: string; part?: Part };
/** The whole business as five steps. In the help it shows words, and in Summary the real amounts. */
export function Flow({ stages, onPart }: { stages: Stage[]; onPart?: (part: Part) => void }) {
  return (
    <ol className="flow">
      {stages.map((s) => {
        const inside = <><span className="flow-name">{s.name}</span><strong>{s.big}</strong><span className="small">{s.small}</span></>;
        return <li key={s.name}>{onPart && s.part ? <button type="button" onClick={() => onPart(s.part!)}>{inside}</button> : <div>{inside}</div>}</li>;
      })}
    </ol>
  );
}
export function moneyFlow({ flow, months }: Plan): Stage[] {
  const sum = (of: (m: Month) => number) => months.reduce((total, m) => total + of(m), 0);
  const profit = sum((m) => m.profitCents);
  return [
    { name: "Planned", big: dollars(flow.plannedCents), small: "not ordered yet", part: "shipments" },
    { name: "On its way", big: dollars(flow.onWayCents), small: flow.toPayCents ? `paid, and ${dollars(flow.toPayCents)} still to pay` : "paid", part: "shipments" },
    { name: "On the shelf", big: dollars(flow.shelfCents), small: flow.shelfSellsCents ? `at cost. Sells for ${dollars(flow.shelfSellsCents)}` : "at cost", part: "inventory" },
    { name: "Sold", big: dollars(sum((m) => m.inCents)), small: "in six months", part: "sales" },
    { name: profit < 0 ? "Loss" : "Profit", big: dollars(Math.abs(profit)), small: "in six months, before tax", part: "accounts" },
  ];
}

/** A round number at or above the largest, so the axis reads easily. */
function roundUp(cents: number) {
  if (cents <= 0) return 0;
  const size = 10 ** Math.floor(Math.log10(cents));
  return [1, 2, 2.5, 5, 10].map((n) => n * size).find((n) => n >= cents)!;
}
type Series = { name: string; colour: string; of: (m: Month) => number };
function Columns({ title, months, series }: { title: string; months: Month[]; series: Series[] }) {
  const values = months.flatMap((m) => series.map((s) => s.of(m)));
  const top = roundUp(Math.max(...values, 0)) || (Math.min(...values) < 0 ? 0 : 10_000), bottom = roundUp(-Math.min(...values, 0));
  const all = top + bottom;
  const at = (cents: number) => `${(cents / all) * 100}%`;
  return (
    <figure className="chart">
      <figcaption>{title}</figcaption>
      {series.length > 1 && <p className="chart-key">{series.map((s) => <span key={s.name}><i style={{ background: s.colour }} />{s.name}</span>)}</p>}
      <div className="columns">
        <div className="columns-axis" aria-hidden="true">
          {[...new Set([top, top / 2, 0, -bottom])].filter((v) => !(v === top / 2 && bottom > top * 2)).map((v) => <span key={v} style={{ bottom: at(v + bottom) }}>{dollars(v)}</span>)}
        </div>
        <div className="columns-plot">
          {[...new Set([top, top / 2, 0, -bottom])].map((v) => <hr key={v} className={v === 0 ? "zero" : undefined} style={{ bottom: at(v + bottom) }} />)}
          {months.map((m) => (
            <div key={m.month} className="columns-month" tabIndex={0} role="img" aria-label={`${monthName(m.month, true)}: ${series.map((s) => `${s.name} ${money(s.of(m))}`).join(", ")}`}>
              {series.map((s) => {
                const v = s.of(m);
                return <i key={s.name} className={v < 0 ? "below" : undefined} style={{ background: s.colour, height: at(Math.abs(v)), bottom: at(bottom + Math.min(v, 0)) } as CSSProperties} />;
              })}
              <span className="tip"><b>{monthName(m.month, true)}</b>{series.map((s) => <span key={s.name}><strong>{money(s.of(m))}</strong> {s.name.toLowerCase()}</span>)}</span>
            </div>
          ))}
        </div>
        <div className="columns-names" aria-hidden="true">{months.map((m) => <span key={m.month}>{monthName(m.month)}</span>)}</div>
      </div>
    </figure>
  );
}
export function MonthCharts({ months }: { months: Month[] }) {
  return (
    <>
      <div className="charts">
        <Columns title="Money in and out" months={months} series={[{ name: "In, from sales", colour: COLOURS.in, of: (m) => m.inCents }, { name: "Out, for everything", colour: COLOURS.out, of: (m) => m.outCents }]} />
        <Columns title="Profit each month" months={months} series={[{ name: "Profit", colour: COLOURS.profit, of: (m) => m.profitCents }]} />
      </div>
      <p className="small">More can go out than comes in when you buy stock. Profit counts a piece only when it sells, so the two charts differ.</p>
      <details className="chart-numbers"><summary>Show these as numbers</summary>
        <table className="money-sum"><thead><tr><th scope="col">Month</th><th scope="col">In</th><th scope="col">Out</th><th scope="col">Profit</th></tr></thead>
          <tbody>{months.map((m) => <tr key={m.month}><th scope="row">{monthName(m.month, true)}</th><td>{dollars(m.inCents)}</td><td>{dollars(m.outCents)}</td><td>{dollars(m.profitCents)}</td></tr>)}</tbody></table>
      </details>
    </>
  );
}

/** Where the money from one sale goes, as one bar with its amounts beside their names. */
export function PriceBar({ priceCents, parts }: { priceCents: number; parts: ReturnType<typeof splitPrice> }) {
  const rows = [
    ["buy", "Supplier"], ["extra", "Freight and duty"], ["unsold", "Covers pieces that do not sell"], ["selling", "Gift box and card fee"], ["keep", parts.keep < 0 ? "Short by" : "You keep"],
  ] as const;
  const whole = rows.reduce((sum, [key]) => sum + Math.max(0, parts[key]), 0);
  return (
    <figure className="chart price-bar">
      <figcaption>Where {money(priceCents)} goes</figcaption>
      <div aria-hidden="true">{rows.filter(([key]) => parts[key] > 0).map(([key]) => <i key={key} style={{ width: `${(parts[key] / whole) * 100}%`, background: COLOURS[key] }} />)}</div>
      <dl>{rows.map(([key, name]) => <div key={key}><dt><i style={{ background: key === "keep" && parts.keep < 0 ? "none" : COLOURS[key] }} />{name}</dt><dd>{money(Math.abs(parts[key]))}</dd></div>)}</dl>
    </figure>
  );
}

/** What is left if half, three quarters or all of a shipment sells. */
export function Outcomes({ rows }: { rows: { name: string; cents: number }[] }) {
  const most = Math.max(...rows.map((r) => Math.abs(r.cents)), 1);
  const loss = rows.some((r) => r.cents < 0), gain = rows.some((r) => r.cents > 0);
  const zero = loss ? (gain ? 50 : 100) : 0, room = loss && gain ? 50 : 100;
  return (
    <figure className="chart outcomes">
      <figcaption>What is left, before stall fees and tax</figcaption>
      <dl>{rows.map((r) => {
        const width = (Math.abs(r.cents) / most) * room;
        return <div key={r.name}><dt>{r.name}</dt><dd><span aria-hidden="true"><i className={r.cents < 0 ? "below" : undefined} style={{ left: `${r.cents < 0 ? zero - width : zero}%`, width: `${width}%` }} /><b style={{ left: `${zero}%` }} /></span>{dollars(r.cents)}{r.cents < 0 && " loss"}</dd></div>;
      })}</dl>
    </figure>
  );
}

/** The dates, counted back from the day it is needed. */
export function Timeline({ type, needBy, now }: { type: ShipmentType; needBy: string; now: string }) {
  return <ol className="timeline">{datesFor(type, needBy).map((d) => <li key={d.name} data-past={d.day < now}><strong>{d.name}</strong><span>{niceDay(d.day)}</span>{d.day < now && <span className="small">has passed</span>}</li>)}</ol>;
}

/** One bar for each name, the largest first. The rest are added together, so the list stays short. */
export function Bars({ title, rows, count = false }: { title: string; rows: { name: string; value: number }[]; count?: boolean }) {
  const rest = rows.slice(7);
  const shown = rest.length > 1 ? [...rows.slice(0, 7), { name: `${rest.length} others`, value: rest.reduce((sum, r) => sum + r.value, 0) }] : rows;
  const most = Math.max(...shown.map((r) => r.value), 1);
  return (
    <figure className="chart bars">
      <figcaption>{title}</figcaption>
      <dl>{shown.map((r) => <div key={r.name}><dt>{r.name}</dt><dd><span aria-hidden="true"><i style={{ width: `${(Math.max(0, r.value) / most) * 100}%` }} /></span>{count ? r.value : money(r.value)}</dd></div>)}</dl>
    </figure>
  );
}

const STATUSES = [["onWay", "On the way", COLOURS.extra], ["left", "For sale", COLOURS.keep], ["aside", "Set aside", COLOURS.buy], ["toSend", "Ordered, not sent", COLOURS.unsold], ["missing", "Missing", "#8a8272"]] as const;
/** Where every piece is now, and how many have sold. */
export function Statuses({ pieces }: { pieces: PieceNow[] }) {
  if (!pieces.length) return null;
  const all = STATUSES.map(([key, name, colour]) => ({ key, name, colour, n: pieces.reduce((sum, p) => sum + p[key], 0) }));
  const whole = all.reduce((sum, s) => sum + s.n, 0) || 1;
  return (
    <figure className="chart statuses">
      <figcaption>Where every piece is</figcaption>
      <div aria-hidden="true" className="status-bar">{all.filter((s) => s.n > 0).map((s) => <i key={s.key} style={{ width: `${(s.n / whole) * 100}%`, background: s.colour }} />)}</div>
      <p className="chart-key">{all.map((s) => <span key={s.key}><i style={{ background: s.colour }} />{s.name} {s.n}</span>)}</p>
      <div className="ledger" tabIndex={0} role="region" aria-label="Where every piece is">
        <table className="money-sum">
          <thead><tr><th scope="col">Piece</th>{STATUSES.map(([key, name]) => <th key={key} scope="col">{name}</th>)}<th scope="col">Sold</th></tr></thead>
          <tbody>{pieces.map((p) => <tr key={`${p.slug}|${p.name}|${p.option}`}><th scope="row">{p.option ? `${p.name}, ${p.option}` : p.name}</th>{STATUSES.map(([key]) => <td key={key}>{p[key] || "–"}</td>)}<td>{p.sold || "–"}</td></tr>)}</tbody>
        </table>
      </div>
    </figure>
  );
}
