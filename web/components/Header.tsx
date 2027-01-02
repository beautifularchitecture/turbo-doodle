"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { SearchBox } from "@/components/SearchBox";
import { ShopMenu } from "@/components/ShopMenu";
import { small as feather } from "@/generated/logos";
import { useBag } from "@/lib/bag";
import { useShop } from "@/lib/shop";
import { site } from "@/lib/site";

const links = [
  { href: "/group-orders/", label: "Group orders" },
  { href: "/care/", label: "Care guide" },
  { href: "/about/", label: "About" },
];

export function Header() {
  const path = usePathname();
  const count = useBag().reduce((total, item) => total + item.quantity, 0);
  return (
    <header className="header glass">
      <Link href="/" className="logo">
        <Image src={feather} alt="" className="logo-feather" loading="eager" />
        <span>{site.name}</span>
      </Link>
      <nav aria-label="Main">
        <ShopMenu />
        {links.map(({ href, label }) => (
          <Link key={href} href={href} aria-current={path.startsWith(href) ? "page" : undefined}>
            {label}
          </Link>
        ))}
      </nav>
      <SearchBox />
      <AccountLink path={path} />
      <Link href="/cart/" className="cart-link" title="Cart">
        <svg viewBox="0 0 24 24" width="32" height="32" aria-hidden="true">
          <linearGradient id="cart-gold" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor="#f0d48f" /><stop offset="0.55" stopColor="#c99a3f" /><stop offset="1" stopColor="#8a5f18" />
          </linearGradient>
          <path d="M5.3 8.5h13.4a.8.8 0 0 1 .8.7l1.1 11a1 1 0 0 1-1 1.1H4.4a1 1 0 0 1-1-1.1l1.1-11a.8.8 0 0 1 .8-.7z" fill="url(#cart-gold)" />
          <path d="M8.3 12V7a3.7 3.7 0 0 1 7.4 0v5" fill="none" stroke="#6f4a10" strokeWidth="1.5" strokeLinecap="round" />
        </svg>
        <span className="visually-hidden">Cart</span>
        {count > 0 && <span className="cart-count">{count}<span className="visually-hidden"> in your cart</span></span>}
      </Link>
    </header>
  );
}

/** Says "Sign in" once accounts are open, then the first name of whoever is signed in. */
function AccountLink({ path }: { path: string }) {
  const shop = useShop();
  const name = shop?.user && (shop.user.name || shop.user.email);
  const label = name ? name.split(/[\s@]/)[0] : shop?.google || shop?.email ? "Sign in" : null;
  return (
    <Link href="/account/" className="account-link" title={name ? "Your account" : "Account"} aria-current={path.startsWith("/account/") ? "page" : undefined}>
      {name ? <span className="account-letter" aria-hidden="true">{[...name][0].toUpperCase()}</span> : (
        <svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" aria-hidden="true">
          <circle cx="12" cy="8" r="4" /><path d="M4.5 20.5a7.5 7.5 0 0 1 15 0" />
        </svg>
      )}
      {label && <span className="account-name">{label}</span>}
      <span className="visually-hidden">{label ? name && ", your account" : "Account"}</span>
    </Link>
  );
}
