"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { Checkout } from "@/components/Checkout";
import { CodeBox } from "@/components/CodeBox";
import { Invoice } from "@/components/Invoice";
import { SamplePayment } from "@/components/SamplePayment";
import { MAX_QUANTITY, setQuantity, useBag } from "@/lib/bag";
import { useOffer } from "@/lib/offer";
import { formatPrice, getProduct } from "@/lib/products";
import { type Order, wasPaid } from "@/lib/order";
import { useShop } from "@/lib/shop";

export function BagView() {
  const [placed, setPlaced] = useState<Order | null>(null);
  const [sample, setSample] = useState(false);
  const shop = useShop();
  const lines = useBag().flatMap((item) => {
    const product = getProduct(item.slug);
    return product ? [{ ...item, product }] : [];
  });

  const items = lines.map(({ slug, option, quantity }) => ({ slug, option, quantity }));
  const codes = useOffer(items);
  const { offer } = codes;

  if (placed) return <Placed order={placed} />;
  if (lines.length === 0) {
    return <p>Your cart is empty. <Link href="/shop/">Shop the collection</Link></p>;
  }

  const priced = lines.every((line) => line.product.priceCents !== null);
  const total = lines.reduce((sum, line) => sum + (line.product.priceCents ?? 0) * line.quantity, 0);
  // Examples and products without a price can never be ordered.
  const canOrder = shop?.orders && priced && (shop.examples || !lines.some((line) => line.product.isExample));
  const due = total - offer.discountCents + (shop?.deliveryCents ?? 0) - offer.giftCents;
  const mixed = new Set(lines.map((line) => line.product.stock)).size > 1;

  if (sample) return <SamplePayment total={priced ? formatPrice(total) : "[total]"} done="This is where we would confirm your order." back="Back to your cart" onBack={() => setSample(false)} />;

  return (
    <>
      <ul className="bag-lines">
        {lines.map(({ slug, option, quantity, product }) => {
          const label = option ? `${product.name}, ${option}` : product.name;
          return (
            <li key={`${slug} ${option}`}>
              <Image src={product.photo.src} alt="" className="photo photo--product" />
              <div>
                <Link href={`/product/${slug}/`}>{product.name}</Link>
                {option && <div className="small">{option}</div>}
                {product.stock === "pre-order" && <div className="small">Pre-order. Expected dispatch: [date]</div>}
                <div className="price">{formatPrice(product.priceCents)}</div>
              </div>
              <div className="quantity">
                <button type="button" aria-label={`One fewer: ${label}`} onClick={() => setQuantity(slug, option, quantity - 1)}>−</button>
                <span aria-label={`Quantity ${quantity}`}>{quantity}</span>
                <button
                  type="button"
                  aria-label={`One more: ${label}`}
                  disabled={quantity >= MAX_QUANTITY}
                  onClick={() => setQuantity(slug, option, quantity + 1)}
                >
                  +
                </button>
              </div>
            </li>
          );
        })}
      </ul>
      {mixed && <p className="small">Your cart has ready stock and pre-order items. [Say whether they ship together.]</p>}
      {canOrder && <CodeBox state={codes} />}
      {canOrder && offer.discountCents > 0 && <p className="bag-delivery"><span>Discount</span><span className="price">−{formatPrice(offer.discountCents)}</span></p>}
      {shop?.deliveryCents != null && (
        <p className="bag-delivery"><span>Delivery</span><span className="price">{formatPrice(shop.deliveryCents)}</span></p>
      )}
      <p className="bag-total">
        <span>{shop?.deliveryCents != null ? "Total" : "Total before delivery"}</span>
        <span className="price">{priced ? formatPrice(due + offer.giftCents) : "[total]"}</span>
      </p>
      {canOrder && offer.giftCents > 0 && (
        <>
          <p className="bag-delivery"><span>Gift card</span><span className="price">−{formatPrice(offer.giftCents)}</span></p>
          <p className="bag-total"><span>Left to pay</span><span className="price">{formatPrice(due)}</span></p>
        </>
      )}
      {canOrder ? (
        <Checkout items={items} codes={offer.codes} payOnline={shop.payment && due > 0} shop={shop} onPlaced={setPlaced} />
      ) : (
        <>
          {shop && !shop.orders
            ? <button type="button" className="button" onClick={() => setSample(true)}>See a sample payment</button>
            : <button type="button" className="button" disabled>Place order</button>}
          <p className="small">{shop?.orders ? "Your cart has an example product, which cannot be ordered. Remove it to continue." : "Orders are not open yet."}</p>
        </>
      )}
    </>
  );
}

function Placed({ order }: { order: Order }) {
  const heading = useRef<HTMLHeadingElement>(null);
  useEffect(() => heading.current?.focus(), []);
  return (
    <div className="order-sent">
      <h2 ref={heading} tabIndex={-1}>Thank you. We have your order.</h2>
      <p>Your order number is <strong>{order.reference}</strong>. {wasPaid(order) ? `Your gift card paid for everything. We will email ${order.buyer.email} when it is on its way.` : `We will email ${order.buyer.email} to confirm stock, the delivery cost and how to pay. ${order.giftCents ? "Your gift card has been used, and nothing else has been charged." : "Nothing has been charged."}`}</p>
      <Invoice order={order} />
    </div>
  );
}
