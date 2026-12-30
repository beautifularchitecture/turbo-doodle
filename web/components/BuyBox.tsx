"use client";

import Link from "next/link";
import { useState } from "react";
import { addToBag } from "@/lib/bag";
import { formatPrice, type Product } from "@/lib/products";

const stockNote = {
  ready: "[Ready to ship from Sydney]",
  "pre-order": "Pre-order. Expected dispatch: [date]",
  "sold-out": "This piece is sold out.",
};

type Props = Pick<Product, "slug" | "priceCents" | "stock" | "option">;

export function BuyBox({ slug, priceCents, stock, option }: Props) {
  const [choice, setChoice] = useState(option?.values[0] ?? null);
  const [added, setAdded] = useState(false);
  const soldOut = stock === "sold-out";

  const button = (
    <button
      type="button"
      className="button"
      disabled={soldOut}
      onClick={() => {
        addToBag(slug, choice);
        setAdded(true);
      }}
    >
      {soldOut ? "Sold out" : "Add to cart"}
    </button>
  );

  return (
    <>
      {option && (
        <fieldset className="options">
          <legend>{option.name}</legend>
          {option.values.map((value) => (
            <label key={value}>
              <input
                type="radio"
                name="option"
                value={value}
                checked={choice === value}
                onChange={() => {
                  setChoice(value);
                  setAdded(false);
                }}
              />
              <span className="pill">{value}</span>
            </label>
          ))}
        </fieldset>
      )}
      <p className="small stock-note">{stockNote[stock]}</p>
      <div className="buy-bar">
        <span className="buy-bar-price price">{formatPrice(priceCents)}</span>
        {button}
      </div>
      <p role="status" className="added">
        {added && <>Added to cart. <Link href="/cart/">View cart</Link></>}
      </p>
    </>
  );
}
