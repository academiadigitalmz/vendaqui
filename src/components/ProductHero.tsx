import type { Offer, Product } from "@/api/endpoints";

type HeroProduct = Pick<Product, "name" | "description" | "guaranteeDays"> & { type: string };
import { Badge } from "@/components/ui";
import { Icon } from "@/lib/icons";
import { money } from "@/lib/format";

/** Product highlight shown at the top of the checkout page and of the producer's preview. */
export function ProductHero({
  product,
  offer,
  sellerName,
  coverUrl,
}: {
  product: HeroProduct;
  offer?: Pick<Offer, "priceAmount" | "currency">;
  sellerName: string;
  coverUrl?: string;
}) {
  return (
    <section className="co-box co-hero" aria-labelledby="co-product-name">
      <div className="co-hero-cover">
        {coverUrl ? (
          <img src={coverUrl} alt={`Capa de ${product.name}`} />
        ) : (
          <div className="co-cover-placeholder">
            <Icon name={product.type === "course" ? "cap" : "file"} size={44} />
          </div>
        )}
      </div>
      <div className="co-hero-body">
        <div className="row">
          <Badge tone={product.type === "course" ? "blue" : "green"}>
            {product.type === "course" ? "Curso" : "Ebook"}
          </Badge>
          {product.guaranteeDays ? (
            <Badge tone="success">Garantia de {product.guaranteeDays} dias</Badge>
          ) : null}
        </div>
        <h1 id="co-product-name">{product.name}</h1>
        <p className="co-hero-seller">por {sellerName}</p>
        <p className="co-hero-desc">{product.description}</p>
        <div className="co-hero-price">
          <b>{offer ? money(offer.priceAmount, offer.currency) : "Indisponível"}</b>
          <span>Pagamento único · acesso depois da confirmação</span>
        </div>
      </div>
    </section>
  );
}
