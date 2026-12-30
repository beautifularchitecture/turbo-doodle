"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { SearchBox } from "@/components/SearchBox";
import { ShopMenu } from "@/components/ShopMenu";
import feather from "@/images/logo-feather.webp";
import { useBag } from "@/lib/bag";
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
      <Link href="/account/" className="account-link" title="Account" aria-current={path.startsWith("/account/") ? "page" : undefined}>
        <svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" aria-hidden="true">
          <circle cx="12" cy="8" r="4" /><path d="M4.5 20.5a7.5 7.5 0 0 1 15 0" />
        </svg>
        <span className="visually-hidden">Account</span>
      </Link>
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
