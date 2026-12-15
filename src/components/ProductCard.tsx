import { Link } from "react-router-dom";
import type { CatalogProduct } from "@/api/endpoints";
import { money } from "@/lib/format";
import { Icon } from "@/lib/icons";

/** Card of a published product; opens its checkout page. */
export function ProductCard({ product }: { product: CatalogProduct }) {
  const offer = product.defaultOffer;
  return (
    <Link className="pcard" to={`/checkout/${product.slug}`}>
      <div className="pcard-cover">
        {product.coverUrl ? (
          <img src={product.coverUrl} alt="" loading="lazy" />
        ) : (
          <Icon name={product.type === "course" ? "cap" : "file"} size={30} />
        )}
      </div>
      <div className="pcard-body">
        <span className="pcard-type">{product.type === "course" ? "Curso" : "Ebook"}</span>
        <h3>{product.name}</h3>
        <small>{product.sellerDisplayName}</small>
        <b>{offer ? money(offer.priceAmount, offer.currency) : "—"}</b>
      </div>
    </Link>
  );
}
