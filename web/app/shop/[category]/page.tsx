import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ShopPage } from "@/components/ShopPage";
import { categories, getCategory } from "@/lib/products";

type Props = { params: Promise<{ category: string }> };

export const dynamicParams = false;
export const generateStaticParams = () => categories.map((c) => ({ category: c.slug }));

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  return { title: getCategory((await params).category)?.name };
}

export default async function Page({ params }: Props) {
  const category = getCategory((await params).category);
  if (!category) notFound();
  return <ShopPage title={category.name} category={category.slug} />;
}
