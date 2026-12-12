import { useState } from "react";
import BestSellerSlider from "../components/BestSellerSlider";
import Marquee from "../components/Marquee";
import Stats from "../components/Stats";
import ProductCard from "../components/ProductCard";
import { useStore } from "../context/StoreContext";
import { discounted } from "../utils/price";

const startPrice = (p) => discounted(p.sizes[0].price, p.offer);

export default function Home() {
  const { products, openProduct } = useStore();
  const [filter, setFilter] = useState("All");
  const [query, setQuery] = useState("");
  const [sort, setSort] = useState("featured");
  const [offersOnly, setOffersOnly] = useState(false);

  const categories = ["All", ...new Set(products.map((p) => p.category))];
  const countOf = (c) => (c === "All" ? products.length : products.filter((p) => p.category === c).length);

  const q = query.trim().toLowerCase();
  let shown = products.filter(
    (p) =>
      (filter === "All" || p.category === filter) &&
      (!offersOnly || p.offer > 0) &&
      (!q || (p.name + " " + p.category + " " + p.desc).toLowerCase().includes(q))
  );

  if (sort === "rating") shown = [...shown].sort((a, b) => b.rating - a.rating);
  if (sort === "low") shown = [...shown].sort((a, b) => startPrice(a) - startPrice(b));
  if (sort === "high") shown = [...shown].sort((a, b) => startPrice(b) - startPrice(a));
  if (sort === "offer") shown = [...shown].sort((a, b) => b.offer - a.offer);

  const scrollToMenu = () =>
    document.getElementById("menu")?.scrollIntoView({ behavior: "smooth" });

  const surprise = () => {
    const pick = products[Math.floor(Math.random() * products.length)];
    openProduct(pick.id);
  };

  return (
    <>
      <Marquee />
      <BestSellerSlider onExplore={scrollToMenu} />
      <Stats products={products} />

      <section className="container pt-5 mt-3" id="menu">
        <h2 className="section-title">Our Sweet Menu</h2>
        <p className="section-sub">
          Click any sweet to see details. Choose ½ kg, 1 kg or 2 kg, save favourites ❤️ and grab the offers! 🍦
        </p>

        <div className="controls">
          <div className="search-box">
            <span className="icon">🔍</span>
            <input
              placeholder="Search cakes, chocolates, donuts..."
              value={query}
              onChange={(e) => setQuery(e.target.value)}
            />
            {query && (
              <button className="clear" onClick={() => setQuery("")} aria-label="Clear search">
                ✕
              </button>
            )}
          </div>
          <select className="form-select sort-select" value={sort} onChange={(e) => setSort(e.target.value)}>
            <option value="featured">Sort: Featured</option>
            <option value="rating">Top rated</option>
            <option value="low">Price: Low to High</option>
            <option value="high">Price: High to Low</option>
            <option value="offer">Biggest offer</option>
          </select>
          <button className={"filter-btn " + (offersOnly ? "active" : "")} onClick={() => setOffersOnly(!offersOnly)}>
            🔥 Offers only
          </button>
          <button className="filter-btn" onClick={surprise}>
            🎲 Surprise me
          </button>
        </div>

        <div className="text-center mb-4">
          {categories.map((c) => (
            <button
              key={c}
              className={"filter-btn " + (filter === c ? "active" : "")}
              onClick={() => setFilter(c)}
            >
              {c} ({countOf(c)})
            </button>
          ))}
        </div>

        {shown.length === 0 ? (
          <div className="text-center my-5">
            <div className="empty-state">🔎</div>
            <p>No sweets match your search. Try another word or clear the filters.</p>
            <button
              className="btn btn-sweet"
              onClick={() => {
                setQuery("");
                setFilter("All");
                setOffersOnly(false);
              }}
            >
              Clear filters
            </button>
          </div>
        ) : (
          <div className="row g-4" key={filter}>
            {shown.map((p, i) => (
              <ProductCard key={p.id} p={p} index={i} />
            ))}
          </div>
        )}
      </section>
    </>
  );
}
