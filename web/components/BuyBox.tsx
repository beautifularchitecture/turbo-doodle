"use client";

import Link from "next/link";
import { useState } from "react";
import { addToBag } from "@/lib/bag";
import { toggleFavourite, useFavourites } from "@/lib/favourites";
import { formatPrice, type Product } from "@/lib/products";
import { useShop } from "@/lib/shop";
import { useStock } from "@/lib/stock";

const stockNote = {
  ready: "[Ready to ship from Sydney]",
  "pre-order": "Pre-order. Expected dispatch: [date]",
  "sold-out": "This piece is sold out.",
};

type Props = Pick<Product, "slug" | "priceCents" | "stock" | "option">;

export function BuyBox({ slug, priceCents, stock: built, option }: Props) {
  const [choice, setChoice] = useState(option?.values[0] ?? null);
  const [added, setAdded] = useState(false);
  const { stock, isGone } = useStock({ slug, stock: built, option });
  const soldOut = isGone(choice);
  const saved = useFavourites().includes(slug);
  const shop = useShop();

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
              <span className="pill">{value}{stock !== "sold-out" && isGone(value) && ", sold out"}</span>
            </label>
          ))}
        </fieldset>
      )}
      <p className="small stock-note">{soldOut && stock !== "sold-out" ? `${choice} is sold out. Choose another.` : stockNote[stock]}{soldOut && shop?.messages && <> <Link href={`/help/?about=${slug}#contact`}>Ask us to tell you when it is back</Link></>}</p>
      <div className="buy-bar">
        <span className="buy-bar-price price">{formatPrice(priceCents)}</span>
        {button}
      </div>
      <p role="status" className="added">
        {added && <>Added to cart. <Link href="/cart/">View cart</Link></>}
      </p>
      <p className="save-piece">
        <button type="button" aria-pressed={saved} onClick={() => toggleFavourite(slug)}>
          <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true"><path d="M12 20.3C7.2 16.7 3.5 13.5 3.5 9.4A4.6 4.6 0 0 1 12 6.9a4.6 4.6 0 0 1 8.5 2.5c0 4.1-3.7 7.3-8.5 10.9z" /></svg>
          {saved ? "Saved" : "Save for later"}
        </button>
        {saved && <Link href="/favourites/">See saved pieces</Link>}
      </p>
    </>
  );
}
