# Descobertas sobre o site

Comportamentos do [AutomationExercise](https://automationexercise.com) descobertos por sondagem (curl, scripts Playwright descartáveis e execuções da suíte), organizados por área. Cada item indica o teste que depende dele quando há um. O que é bug do site está em [bugs-conhecidos.md](./bugs-conhecidos.md); as decisões que esses comportamentos motivaram estão em [decisoes-tecnicas.md](./decisoes-tecnicas.md).

## API

- **O status HTTP é sempre 200, inclusive em erro de negócio** (método não suportado, login inválido, conta inexistente). O código real vem no campo `responseCode` do corpo. As asserções validam esse campo; um status HTTP 200 não prova nada.
- **O corpo chega como texto:** o `GET` responde com `Content-Type: text/html; charset=utf-8` mesmo sendo JSON, e por isso os helpers fazem `JSON.parse` do texto. Curiosamente, um `HEAD` na mesma rota anuncia `application/json`.
- `POST /api/productsList` responde `responseCode` 405 (método não suportado) no corpo, com HTTP 200.
- `GET /api/getUserDetailByEmail` **não retorna `mobile_number`**: o campo é aceito no cadastro, mas não é exposto na leitura.
- **`birth_month` não é normalizado pelo backend:** uma conta criada pela UI guarda o `value` do `<select>` (`"6"`), e uma conta criada via API guarda o que foi enviado (`"June"`). O CONTA-02 pegou isso na primeira execução e hoje asserta o valor numérico com `monthNumber()`.
- `DELETE /api/deleteAccount` responde `responseCode` 200 quando exclui e 404 quando a conta não existe (por exemplo, quando o teste já a excluiu pela UI). A limpeza automática aceita os dois.
- **Exceções ao "sempre 200":** método não suportado em `createAccount`, `deleteAccount` e `updateAccount` (e `PATCH` em qualquer rota) responde HTTP 405 de verdade, com o corpo do framework (API-47). Sob carga, qualquer rota pode responder HTTP 503 com uma página HTML ("heavy load (queue full)"), que não é JSON.
- **E-mail comparado byte a byte em todos os endpoints de conta:** `verifyLogin` (API-25), `getUserDetailByEmail` (API-52), `updateAccount` e `deleteAccount` (API-53) não acham a conta com o e-mail em maiúsculas. Já o `createAccount` deixa cadastrar a variação como conta nova (API-32).
- **Só presença é validada no cadastro:** `createAccount` exige 11 campos (API-28), mas aceita qualquer valor neles, inclusive vazio (API-31), e-mail sem `@` (API-30) e valores fora do domínio, como `title=Banana` ou `country=Narnia` (API-50).
- **Busca e login tratam a entrada como texto literal:** `%`, `_`, `'` e `<script>` na busca devolvem lista vazia, sem erro (API-16), e `' OR '1'='1` no `verifyLogin` responde 404, mesmo com o e-mail de uma conta real (API-51).
- **`?email=` vazio não é "parâmetro ausente":** `getUserDetailByEmail` sem o parâmetro responde 400 (API-35), mas com `email=` vazio busca o e-mail `""` e devolve a conta cadastrada assim (API-36).

## Cadastro e login

- Os formulários usam o atributo `data-qa`.
- A validação de campos obrigatórios e de formato de e-mail é só a nativa do HTML5: o browser bloqueia o submit e a URL continua em `/login` ou `/signup` (CAD-03 a CAD-07, LOG-04 a LOG-06).
- **O telefone não tem validação de formato:** o site só exige que o campo esteja preenchido, e `"abc"` é aceito (CAD-08).
- **O rodapé de Subscription tem um input de e-mail em todas as páginas**, inclusive na 404. Um seletor genérico de e-mail não serve como âncora de asserção.
- Sob lentidão, o primeiro comando na página `/signup` pode disparar antes de a navegação assentar (`"waiting for scheduled navigations to finish"`). Por isso o Playwright espera o formulário com `AccountInfoPage.waitForForm()`.

## Conta

- **Não existem páginas de visualização ou edição de conta na UI** (`/account/edit` não existe). O gerenciamento só existe na API, via `PUT /api/updateAccount` e `GET /api/getUserDetailByEmail` (CONTA-01, CONTA-02).
- `/account` existe como rota e, **deslogado, redireciona (302) para a home**, sem página de login no meio e sem expor estado autenticado (CONTA-03).
- `/delete_account` acessado deslogado **não tem guarda**: renderiza a página "Account Deleted" (HTTP 200) sem sessão. Não há efeito no banco, mas uma página de confirmação acessível por URL direta é um achado de QA (veja [bugs-conhecidos.md](./bugs-conhecidos.md)).

## Catálogo e busca

- O grid de `/products` não expõe `data-qa`. A âncora estável é `.features_items .productinfo`, e o nome do produto aparece duas vezes por card (o bloco de info e o overlay de hover `.product-overlay p`).
- O grid mostra exatamente os produtos de `GET /api/productsList`, na mesma ordem (CAT-02). Os preços aparecem no formato `Rs. N` (CAT-01).
- Categoria (accordion da sidebar, por exemplo Women → Dress) navega para `/category_products/<id>`, e os produtos exibidos são os mesmos que a API devolve para aquela combinação de tipo de usuário e categoria (CAT-03).
- **O contador `(n)` de cada marca na sidebar é pré-calculado pelo backend** e bate com a contagem real por marca em `productsList` (CAT-04, marca Polo). A marca navega para `/brand_products/<marca>`.
- **A busca da UI navega para `/products?search=<termo>` (GET)** e o resultado coincide 1:1 com `POST /api/searchProduct`: é a mesma engine (BUS-01).
- Uma busca sem resultados mostra o título "Searched Products" com a lista vazia e sem erro (BUS-02).
- **A busca vazia não é bloqueada:** volta para "All Products" com o catálogo completo (BUS-03).
- **`POST /products` fora do browser responde 403** (CSRF do Django + Cloudflare). A sondagem de busca precisa ser feita com um browser real, não com `curl`.
- **Os auto-ads do Google injetam elementos dentro do `<p>` do card**, de forma não determinística. O `innerText` vem com rótulos de anúncio grudados no nome (`"...PinkT-Shirts"`, `"...& PinkEconomics"`), e o script chega a transformar palavras do próprio nome em links de tópicos: "Sleeveless Dress" vira `Sleeveless` + link `Dress`, o que trunca qualquer extração por nós de texto. Em outros cards o tópico não coincide e vira sufixo. A cópia do overlay de hover fica oculta e não é tocada. Esse flakiness real apareceu em uma rodada extra de validação e motivou o bloqueio de ads.

## Detalhe de produto

- `/product_details/<id>` exibe nome, categoria (`<Tipo de usuário> > <Categoria>`), preço, disponibilidade, condição e marca, e esses dados conferem com o registro da API (PROD-01, PROD-02).
- O input `#quantity` começa em 1 e é editável (PROD-03). Ele declara `min=1`, mas esse mínimo não é aplicado (CART-11).

## Carrinho

- **A rota real é `/view_cart`**; `/cart` redireciona para a home.
- **Adicionar e remover são XHR** (`/add_to_cart/<id>` e `/delete_cart/<id>`), sem confirmação. `/delete_cart` responde 200 até para um produto que não está no carrinho, e `/add_to_cart` responde 200 até para id inexistente. O status HTTP não serve de asserção; o que vale é o DOM.
- O único feedback de adição é o modal "Added!", com "Continue Shopping" e "View Cart". Ele não informa quantidade nem qual produto foi adicionado. **Não há badge de carrinho** em nenhum lugar da navbar.
- Adicionar o mesmo produto de novo **soma** a quantidade na mesma linha, tanto pelo grid (CART-02) quanto pelo detalhe (CART-04).
- **A quantidade no carrinho é só leitura** (`<button class="disabled">`, não um input): só dá para alterá-la re-adicionando pelo detalhe (o que soma) ou removendo a linha.
- **Não existe total geral em `/view_cart`.** O "Total Amount" só aparece no checkout, então toda a matemática de preços no carrinho é por linha.
- **O estado de carrinho vazio tem duas formas diferentes.** Num carregamento fresco, a tabela (`#cart_info_table`) e o botão de checkout (`.check_out`) **não existem** no DOM. Logo após um delete AJAX, eles **continuam no DOM, ocultos**. O `span#empty_cart` existe sempre no DOM e só muda de visibilidade. Adivinhar uma das formas teria gerado um teste intermitente (CART-06).
- O link "here" da mensagem de carrinho vazio leva a `/products` (CART-06).
- `.check_out` é "Proceed To Checkout" em `/view_cart` e "Place Order" em `/checkout`.
- **Checkout de visitante:** "Proceed To Checkout" abre `#checkoutModal` ("Register / Login account to proceed on checkout."). "Continue On Cart" fecha o modal e preserva o carrinho, e o link "Register / Login" do modal leva a `/login`. A navbar tem outro `a[href='/login']` (CART-10).
- **O carrossel "recommended items" da home roda sozinho**, e o slide ativo pode mudar entre ler um botão e clicar nele (CART-12).

## Carrinho e sessão

- **O carrinho de visitante sobrevive ao login e é mesclado ao carrinho da conta** (CART-07).
- **O merge é aditivo por produto:** uma conta com Blue Top ×1 mais um visitante com Blue Top ×1 resulta em ×2, e os itens que só o visitante tinha entram intactos. Nenhum dos dois carrinhos prevalece sozinho. Esse comportamento foi confirmado por sondagem em 2026-08-31 (CART-09).
- **O logout não destrói o carrinho da conta**, só o tira de vista: o carrinho aparece vazio deslogado e o re-login restaura tudo (CART-07).
- Depois do primeiro login, **o carrinho fica associado ao usuário no servidor, não ao cookie**: ele persiste entre sessões de browser distintas, incluindo remoções feitas em outra sessão (CART-08). Guardar os cookies de visitante não preserva carrinho nenhum.
- Com os cookies limpos, o servidor trata o browser como um visitante novo.

## Infraestrutura e estabilidade

- **O site é um sandbox público compartilhado e tem fila de carga.** Sob concorrência alta, responde `"This website is under heavy load (queue full)"`. O sintoma pode aparecer longe da causa, por exemplo em asserções depois do login. Uma falha desse tipo é indisponibilidade, não regressão; vale repetir antes de concluir que o teste está errado.
- **A página é lenta para carregar** por causa dos anúncios, mas os elementos respondem rápido depois de renderizados. Os scripts de anúncio disparam erros cross-origin ("Script error") que não são da aplicação.
