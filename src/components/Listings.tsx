"use client";

import { useMemo, useState } from "react";
import { categories, plural, properties, type Category, type Deal } from "@/lib/properties";
import { FilterTabs } from "./FilterTabs";
import { PropertyGrid } from "./PropertyCard";

type Sort = "featured" | "low" | "high" | "size";

export function Listings({ title, intro, deal, initialType = "all" }: { title: string; intro: string; deal?: Deal; initialType?: Category | "all" }) {
  const [type, setType] = useState<Category | "all">(initialType);
  const [sort, setSort] = useState<Sort>("featured");
  const [beds, setBeds] = useState(0);

  const pool = useMemo(() => properties.filter((p) => !deal || p.deal === deal), [deal]);
  const items = useMemo(() => {
    const list = pool.filter((p) => (type === "all" || p.category === type) && p.beds >= beds);
    // Sale and monthly prices are not comparable, so price sorting keeps homes for sale first.
    const group = (p: (typeof list)[number]) => (p.deal === "sale" ? 0 : 1);
    if (sort === "low") list.sort((a, b) => group(a) - group(b) || a.price - b.price);
    if (sort === "high") list.sort((a, b) => group(a) - group(b) || b.price - a.price);
    if (sort === "size") list.sort((a, b) => b.sqft - a.sqft);
    return list;
  }, [pool, type, sort, beds]);
  const available = categories.filter((c) => pool.some((p) => p.category === c.slug));
  const reset = () => { setType("all"); setBeds(0); };

  return (
    <div className="wrap pb-28 pt-36 md:pb-40 md:pt-48">
      <div className="grid items-end gap-6 lg:grid-cols-[1.5fr_1fr]">
        <h1 className="display max-w-[13ch]">{title}</h1>
        <p className="max-w-md text-lg text-stone lg:justify-self-end">{intro}</p>
      </div>
      <div className="mt-14">
        <FilterTabs label="Property type" value={type} onChange={setType} options={[{ value: "all", label: "All" }, ...available.map((c) => ({ value: c.slug, label: c.label }))]} />
      </div>
      <div className="mt-6 flex flex-wrap items-center justify-between gap-x-8 gap-y-3">
        <p role="status">{plural(items.length, "home")}</p>
        <div className="flex flex-wrap gap-x-8 gap-y-3">
          <label className="flex items-center gap-3"><span className="text-stone">Bedrooms</span>
            <select className="field !w-auto !min-h-11 !py-1 pr-2" value={beds} onChange={(e) => setBeds(Number(e.target.value))}>
              <option value={0}>Any</option>{[2, 3, 4, 5].map((n) => <option key={n} value={n}>{n} or more</option>)}
            </select>
          </label>
          <label className="flex items-center gap-3"><span className="text-stone">Sort</span>
            <select className="field !w-auto !min-h-11 !py-1 pr-2" value={sort} onChange={(e) => setSort(e.target.value as Sort)}>
              <option value="featured">Featured</option><option value="high">Price, high to low</option><option value="low">Price, low to high</option><option value="size">Largest first</option>
            </select>
          </label>
        </div>
      </div>
      <div className="mt-12">
        {items.length ? <PropertyGrid key={`${type}-${beds}-${sort}`} items={items} priorityFirst /> : (
          <div className="border-y border-charcoal/20 py-20 text-center">
            <h2 className="subtitle">No homes match those filters.</h2>
            <p className="mt-3 text-stone">Try fewer bedrooms or another property type.</p>
            <button type="button" onClick={reset} className="btn btn-dark mt-8">Clear filters</button>
          </div>
        )}
      </div>
    </div>
  );
}
