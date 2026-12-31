"use client";

import { useState } from "react";
import type { useOffer } from "@/lib/offer";
import { SAMPLE_CODES } from "@/lib/sample";

export function CodeBox({ state, sample }: { state: ReturnType<typeof useOffer>; sample: boolean }) {
  const [code, setCode] = useState("");
  const { offer, problem, busy } = state;
  const apply = async () => {
    if (code.trim() && !busy && (await state.add(code.trim()))) setCode("");
  };
  return (
    <details className="code-box" open={sample || offer.codes.length > 0 || undefined}>
      <summary>Discount code or gift card</summary>
      {sample && <p className="small">Try a sample: <strong>{SAMPLE_CODES.discount}</strong> for 10% off, or <strong>{SAMPLE_CODES.gift}</strong> for a $10 gift card.</p>}
      <div className="code-row">
        <input
          aria-label="Discount code or gift card" value={code} maxLength={40} autoComplete="off" autoCapitalize="characters" spellCheck={false}
          aria-invalid={Boolean(problem)} onChange={(e) => setCode(e.target.value)}
          onKeyDown={(e) => { if (e.key === "Enter") { e.preventDefault(); void apply(); } }}
        />
        <button type="button" className="button button--secondary" aria-disabled={busy} onClick={apply}>Use</button>
      </div>
      <p role="alert" className="problem">{problem}</p>
      {offer.codes.length > 0 && <button type="button" className="text-link" onClick={state.clear}>Remove codes</button>}
    </details>
  );
}
