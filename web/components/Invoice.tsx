import Image from "next/image";
import { small as feather } from "@/generated/logos";
import { dueCents, fullCents, money, niceDate, type Order, wasPaid } from "@/lib/order";
import { site } from "@/lib/site";

export function Invoice({ order, sample = false }: { order: Order; sample?: boolean }) {
  const { buyer } = order;
  return (
    <>
      <article className="invoice" aria-label={`Invoice ${order.reference}`}>
        <header>
          <p className="logo"><Image src={feather} alt="" className="logo-feather" /><span>{site.name}</span></p>
          <div>
            <h2>{sample ? "Sample invoice" : "Invoice"}</h2>
            <p className="small">{order.reference}<br />{niceDate(order.date)}</p>
          </div>
        </header>
        <div className="invoice-people">
          <p><strong>From</strong><br />{site.name}<br />ABN {site.abn}<br />{site.contact}</p>
          <p><strong>To</strong><br />{buyer.name}<br />{buyer.street}<br />{buyer.suburb} {buyer.state} {buyer.postcode}<br />{buyer.email}</p>
        </div>
        <table>
          <thead><tr><th scope="col">Item</th><th scope="col">Qty</th><th scope="col">Price</th><th scope="col">Total</th></tr></thead>
          <tbody>
            {order.lines.map((line) => (
              <tr key={`${line.slug} ${line.option}`}>
                <td>{line.name}{line.option && <span className="small">{line.option}</span>}{line.preOrder && <span className="small">Pre-order</span>}</td>
                <td>{line.quantity}</td><td>{money(line.priceCents)}</td><td>{money(line.priceCents * line.quantity)}</td>
              </tr>
            ))}
          </tbody>
          <tfoot>
            {order.discountCents > 0 && <tr className="delivery"><th scope="row" colSpan={3}>Discount {order.discountCode}</th><td>−{money(order.discountCents)}</td></tr>}
            {order.deliveryCents !== null && <tr className="delivery"><th scope="row" colSpan={3}>Delivery</th><td>{money(order.deliveryCents)}</td></tr>}
            <tr><th scope="row" colSpan={3}>{order.deliveryCents === null ? "Total before delivery" : "Total"}</th><td>{money(fullCents(order))}</td></tr>
            {order.giftCents > 0 && <><tr className="delivery"><th scope="row" colSpan={3}>Paid by gift card</th><td>−{money(order.giftCents)}</td></tr><tr><th scope="row" colSpan={3}>{wasPaid(order) ? "Paid by card" : "Left to pay"}</th><td>{money(dueCents(order))}</td></tr></>}
          </tfoot>
        </table>
        <p className="small">{sample ? "Sample only. Nothing was bought." : order.status === "refunded" ? "Refunded." : order.status === "cancelled" ? "Cancelled." : wasPaid(order) ? "Paid. Thank you." : "Not paid yet. We will confirm stock, the delivery cost and how to pay."} No GST has been charged.</p>
      </article>
      <button type="button" className="text-link no-print" onClick={() => window.print()}>Print or save as PDF</button>
    </>
  );
}
