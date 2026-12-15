// Testes do marketplace e dos produtos sugeridos no checkout, com a API simulada por HTTP.
// Uso: npm run build && npm run test:marketplace
import assert from "node:assert/strict";
import { fail, ok, startHarness } from "./browser-harness.mjs";

const harness = await startHarness();

const item = (n, extra = {}) => ({
  id: `00000000-0000-4000-8000-${String(n).padStart(12, "0")}`,
  slug: `produto-${n}`,
  name: `Produto ${n}`,
  description: "Descrição",
  type: n % 2 ? "ebook" : "course",
  guaranteeDays: 7,
  sellerSlug: "loja",
  sellerDisplayName: n < 3 ? "Loja A" : "Loja B",
  defaultOffer: { priceAmount: 100 * n, currency: "MZN", isDefault: true },
  ...extra,
});

const mock = (page, requests) =>
  page.route("**/api/v1/**", (route) => {
    const url = new URL(route.request().url());
    const path = url.pathname.replace("/api/v1", "");
    if (path === "/public/categories")
      return ok(route, [{ id: "c1", slug: "negocios", name: "Negócios" }]);
    if (path === "/public/products") {
      requests.push(Object.fromEntries(url.searchParams));
      const page = Number(url.searchParams.get("page") || 1);
      const all = Array.from({ length: 14 }, (_, index) => item(index + 1));
      const items = all
        .filter(
          (product) =>
            !url.searchParams.get("q") || product.name.includes(url.searchParams.get("q")),
        )
        .slice((page - 1) * 12, page * 12);
      return ok(route, {
        items,
        total: url.searchParams.get("q") ? items.length : 14,
        page,
        pageSize: 12,
      });
    }
    if (path === "/public/products/produto-1")
      return ok(route, {
        product: item(1),
        offers: [
          {
            id: "o1",
            name: "Principal",
            priceAmount: 100,
            currency: "MZN",
            isActive: true,
            isDefault: true,
          },
        ],
        sellerDisplayName: "Loja A",
        coverUrl: "data:image/gif;base64,R0lGODlhAQABAAAAACw=",
      });
    if (path === "/payments/methods")
      return ok(route, [{ method: "mpesa", isEnabled: true, ready: true }]);
    return fail(route, 401, "unauthorized", "Sem sessão.");
  });

await harness.test(
  "marketplace: lista, pesquisa com o filtro na URL e paginação",
  async ({ page, base }) => {
    const requests = [];
    await mock(page, requests);
    await page.goto(`${base}/produtos`);
    await page.getByText("Produto 1", { exact: true }).waitFor();
    assert.equal(await page.locator(".pcard").count(), 12);
    await page.getByRole("button", { name: "Seguinte" }).click();
    await page.getByText("Página 2 de 2").waitFor();
    assert.equal(await page.locator(".pcard").count(), 2);
    assert.ok(page.url().includes("pagina=2"));
    await page.getByRole("searchbox", { name: "Pesquisar produtos" }).fill("Produto 13");
    await page.waitForURL(/q=Produto\+13|q=Produto%2013/);
    await page.getByText("Produto 13", { exact: true }).waitFor();
    assert.equal(await page.locator(".pcard").count(), 1);
    assert.equal(requests.at(-1).q, "Produto 13");
    assert.equal(requests.at(-1).page, "1");
  },
);

await harness.test(
  "checkout: o produto aparece em destaque com a capa e sugere outros do mesmo produtor primeiro",
  async ({ page, base }) => {
    await mock(page, []);
    await page.goto(`${base}/checkout/produto-1`);
    const hero = page.locator(".co-hero");
    await hero.getByRole("heading", { name: "Produto 1" }).waitFor();
    assert.equal(await hero.locator("img").count(), 1);
    const related = page.locator(".co-related .pcard");
    await related.first().waitFor();
    assert.equal(await related.count(), 3);
    assert.ok((await related.first().innerText()).includes("Loja A"));
    assert.ok(!(await page.locator(".co-related").innerText()).includes("Produto 1\n"));
  },
);

await harness.close();
