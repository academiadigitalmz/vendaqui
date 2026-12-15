import { useParams } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { api } from "@/api/endpoints";
import { useApp } from "@/lib/app-state";
import { Alert, Btn, ErrorState, Loading } from "@/components/ui";
import { ProductHero } from "@/components/ProductHero";

/** What buyers will see on the checkout page; only the owner can open it, in any product state. */
export default function ProductPreview() {
  const { id = "" } = useParams();
  const { session } = useApp();
  const query = useQuery({
    queryKey: ["seller", "product", id],
    queryFn: () => api.seller.product(id),
  });
  if (query.isPending) return <Loading />;
  if (query.isError) return <ErrorState error={query.error} retry={() => query.refetch()} />;
  const { product, offers } = query.data;
  const offer = offers.find((item) => item.isDefault) ?? offers[0];
  return (
    <div className="stack">
      <Alert
        title="Pré-visualização"
        text="Assim é que os compradores vão ver o seu produto. Esta página só é visível para si e não permite comprar."
      />
      <ProductHero
        product={product}
        offer={offer}
        sellerName={session?.user.business?.name ?? session?.user.name ?? ""}
        coverUrl={product.coverUrl}
      />
      <div className="row">
        <Btn to={`/produtor/produtos/${id}`} icon="arrowl">
          Voltar ao produto
        </Btn>
      </div>
    </div>
  );
}
