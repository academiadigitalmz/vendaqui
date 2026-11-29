# Integração da compra

## Rotas

| Operação                              | Método e caminho, depois de `/v1`             |
| ------------------------------------- | --------------------------------------------- |
| Consultar produto                     | `GET /public/products/{slug}`                 |
| Consultar métodos                     | `GET /payments/methods`                       |
| Criar encomenda e iniciar cobrança    | `POST /checkout/orders`                       |
| Consultar resultado                   | `GET /checkout/orders/{id}`                   |
| Nova tentativa confirmada como segura | `POST /checkout/orders/{id}/payment-attempts` |
| Associar compra de convidado          | `POST /checkout/orders/{id}/claim`            |

A criação envia `productId`, `offerId`, `method`, `msisdn` (formato `+258…`) e, sem sessão, `buyer: { name, email, msisdn }`. Só há M-Pesa. O contrato completo está no repositório do backend, em `docs/commerce.md` e `docs/openapi.yaml`.

O reenvio do código usa `POST /checkout/orders/{id}/claim/resend`, no máximo uma vez por minuto.

## Idempotência

Antes da criação, o frontend guarda o UUID da operação e o payload em `sessionStorage`. Se a resposta se perder, repete exactamente o mesmo pedido e a mesma `Idempotency-Key`. O ID da encomenda e o `Checkout-Token` ficam associados ao mesmo rascunho e nunca aparecem no URL.

Uma nova tentativa só é oferecida quando a encomenda ainda está válida e o backend confirma uma recusa. Estados `pending`, `processing`, `unknown` ou de reconciliação não permitem repetir a cobrança.

O `Checkout-Token` é igual à chave de idempotência original: ambos são credenciais e não podem aparecer em logs nem em URLs.

Uma recusa definitiva descarta o pedido guardado: 400, 422, `seller_unavailable` e `order_not_found` na criação; 400, 422 e `order_not_payable` na nova tentativa. Qualquer outra falha, incluindo os restantes 404 e 409, mantém a mesma chave e o mesmo payload, e o número fica bloqueado enquanto essa tentativa não for resolvida.

Uma encomenda paga liberta o rascunho do produto. Uma encomenda expirada ou cancelada só permite uma nova encomenda se o pagamento (`pending`, `cancelled`) e a tentativa (`failed`, `cancelled`) já não puderem cobrar; caso contrário o comprador é encaminhado para o apoio.

Enquanto espera, o comprador vê o número da encomenda. Depois de `expiresAt` é avisado para não pagar de novo e a consulta passa de 2 para 15 segundos.

## Sessão

Pedidos usam `credentials: include`. O refresh token permanece no cookie HttpOnly; o access token existe apenas em memória. Para convidados, o `Checkout-Token` autoriza apenas a encomenda concreta e deve estar permitido pelo CORS.

Depois do pagamento, `claimMode` diz o que o comprador tem de provar:

- `existing_account`: sessão da conta do email da compra. O frontend pede para iniciar sessão e só então associa.
- `unverified_account`: sessão dessa conta e o código. Sem sessão, o formulário pede a palavra-passe, inicia sessão e envia o código.
- `create_account`: código e uma palavra-passe de 12–128 caracteres.

O código vale cinco minutos e pode ser reenviado. O acesso só aparece depois de a associação resultar. Das respostas o frontend copia apenas ID, nome, email e MSISDN.

## Conteúdo

Depois da associação, `/compras/{productId}/conteudo` consulta exclusivamente endpoints protegidos em `/me/products` e `/me/lessons`. O servidor continua a ser a autoridade sobre os direitos de acesso.

Valores monetários JSON são expressos em MZN. O frontend nunca divide ou multiplica valores por 100.

## Publicação

- `VITE_API_URL` é a origem HTTPS da API, sem `/v1`.
- O cookie de sessão é `SameSite=Strict`: o frontend e a API têm de estar no mesmo site (por exemplo `vendaqui.academiamz.digital` e `api.vendaqui.academiamz.digital`). Num domínio `*.vercel.app` a sessão não sobrevive a um recarregamento.
- A origem do frontend tem de constar em `CORS_ALLOWED_ORIGINS` no backend.

## Cabeçalhos de segurança

`vercel.json` define a Content Security Policy e os restantes cabeçalhos. Scripts só da própria origem (por isso o arranque do tema está em `public/theme.js`); ligações, imagens e vídeo externos só por HTTPS. A API definida em `VITE_API_URL` e os URLs de armazenamento têm de ser HTTPS. A barra de comentários das pré-visualizações do Vercel fica bloqueada.

## Testes

```sh
npm run build
npm run test:checkout
```

Os testes simulam a API por HTTP, servem `dist/` com os cabeçalhos de `vercel.json` e usam o Chrome instalado (`CHROME_PATH` escolhe outro). Não fazem cobranças nem testam o backend real.
