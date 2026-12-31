"use client";

import { useEffect, useRef, useState } from "react";

/** Shows what paying will look like, until real payment opens. Nothing is sent or saved.
 *  The boxes cannot be changed, so nobody can type a real card into them. */
const CARD = [["Name on card", "Sample Customer"], ["Card number", "4242 4242 4242 4242"], ["Expiry", "12 / 34"], ["Security code", "123"]];

export function SamplePayment({ total, label = "Total before delivery", done: after, back, onBack }: { total: string; label?: string; done: string; back: string; onBack: () => void }) {
  const [done, setDone] = useState(false);
  const heading = useRef<HTMLHeadingElement>(null);
  useEffect(() => {
    heading.current?.focus();
    window.scrollTo({ top: 0, behavior: "instant" });
  }, [done]);

  const box = ([label, value]: string[]) => {
    const id = `sample-${label.toLowerCase().replaceAll(" ", "-")}`;
    return <div className="field" key={id}><label htmlFor={id}>{label}</label><input id={id} value={value} readOnly autoComplete="off" /></div>;
  };

  return (
    <div className="sheet sample-payment">
      <h2 ref={heading} tabIndex={-1}>{done ? "Thank you" : "Payment"}</h2>
      {done ? (
        <p>{after} It was only a sample: <strong>nothing was ordered and nothing was charged.</strong></p>
      ) : (
        <>
          <p><strong>Sample only.</strong> This shows how paying will look. The card is made up, and nothing will be charged.</p>
          {CARD.slice(0, 2).map(box)}
          <div className="field-pair">{CARD.slice(2).map(box)}</div>
          <p className="bag-total"><span>{label}</span><span className="price">{total}</span></p>
          <button type="button" className="button" onClick={() => setDone(true)}>Try the sample payment</button>
        </>
      )}
      <p className="sheet-end"><button type="button" className="text-link" onClick={onBack}>{back}</button></p>
    </div>
  );
}
