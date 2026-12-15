import { useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { api } from "@/api/endpoints";
import { useApp } from "@/lib/app-state";
import { Btn, Empty, ErrorState, IconBtn, Input, Loading, Select } from "@/components/ui";
import { ProductCard } from "@/components/ProductCard";
import { Logo } from "@/layouts/Shells";

const PAGE_SIZE = 12;

/** Public catalog: every published product, with search, category and format filters. */
export default function Marketplace() {
  const { isDark, toggleTheme, session } = useApp();
  const [params, setParams] = useSearchParams();
  const q = params.get("q") ?? "";
  const category = params.get("categoria") ?? "";
  const type = params.get("tipo") ?? "";
  const page = Math.max(1, Number(params.get("pagina")) || 1);
  const [search, setSearch] = useState(q);

  const update = (changes: Record<string, string>) =>
    setParams(
      (current) => {
        const next = new URLSearchParams(current);
        for (const [key, value] of Object.entries(changes)) {
          if (value) next.set(key, value);
          else next.delete(key);
        }
        return next;
      },
      { replace: true },
    );
  useEffect(() => {
    if (search.trim() === q) return;
    const timer = setTimeout(() => update({ q: search.trim(), pagina: "" }), 350);
    return () => clearTimeout(timer);
  }, [search]);

  const categories = useQuery({
    queryKey: ["public", "categories"],
    queryFn: () => api.catalog.categories(),
  });
  const products = useQuery({
    queryKey: ["public", "products", { q, category, type, page }],
    queryFn: () => api.catalog.products({ q, category, type, page, pageSize: PAGE_SIZE }),
    placeholderData: (previous) => previous,
  });
  const lastPage = products.data ? Math.max(1, Math.ceil(products.data.total / PAGE_SIZE)) : 1;

  return (
    <div className="lp">
      <nav className="lp-nav" aria-label="Principal">
        <div className="lp-wrap">
          <Logo />
          <div className="row" style={{ gap: 8 }}>
            <IconBtn icon={isDark ? "sun" : "moon"} label="Alternar tema" onClick={toggleTheme} />
            <Btn v="ghost" to={session ? "/aluno" : "/entrar"}>
              {session ? "As minhas compras" : "Entrar"}
            </Btn>
          </div>
        </div>
      </nav>
      <main className="lp-wrap market">
        <header className="market-head">
          <h1>Produtos</h1>
          <p>Cursos e ebooks publicados por produtores moçambicanos.</p>
        </header>
        <div className="market-filters">
          <Input
            icon="search"
            type="search"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Pesquisar produtos"
            aria-label="Pesquisar produtos"
          />
          <Select
            aria-label="Categoria"
            value={category}
            onChange={(event) => update({ categoria: event.target.value, pagina: "" })}
            options={[
              ["", "Todas as categorias"],
              ...(categories.data ?? []).map((item) => [item.slug, item.name] as [string, string]),
            ]}
          />
          <Select
            aria-label="Formato"
            value={type}
            onChange={(event) => update({ tipo: event.target.value, pagina: "" })}
            options={[
              ["", "Todos os formatos"],
              ["course", "Cursos"],
              ["ebook", "Ebooks"],
            ]}
          />
        </div>
        {products.isPending && <Loading />}
        {products.isError && <ErrorState error={products.error} retry={() => products.refetch()} />}
        {products.data &&
          (products.data.items.length ? (
            <>
              <div className="pgrid">
                {products.data.items.map((product) => (
                  <ProductCard key={product.id} product={product} />
                ))}
              </div>
              {lastPage > 1 && (
                <nav className="market-pages" aria-label="Páginas">
                  <Btn
                    s="sm"
                    disabled={page <= 1}
                    onClick={() => update({ pagina: page > 2 ? String(page - 1) : "" })}
                  >
                    Anterior
                  </Btn>
                  <span>
                    Página {page} de {lastPage}
                  </span>
                  <Btn
                    s="sm"
                    disabled={page >= lastPage}
                    onClick={() => update({ pagina: String(page + 1) })}
                  >
                    Seguinte
                  </Btn>
                </nav>
              )}
            </>
          ) : (
            <Empty
              icon="search"
              title="Nenhum produto encontrado"
              desc="Experimente outra pesquisa ou limpe os filtros."
            />
          ))}
      </main>
    </div>
  );
}
