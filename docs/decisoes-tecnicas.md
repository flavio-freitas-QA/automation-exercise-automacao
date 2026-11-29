# Decisões técnicas

Decisões de arquitetura e estratégia da suíte de automação do [AutomationExercise](https://automationexercise.com), com o porquê de cada uma. Os comportamentos do site que motivaram várias delas estão em [descobertas-do-site.md](./descobertas-do-site.md); os bugs do site cobertos por teste, em [bugs-conhecidos.md](./bugs-conhecidos.md).

## Contexto

Este é o segundo projeto do portfólio. Depois de esgotar a cobertura possível no Sauce Demo (61 cenários), o objetivo aqui é subir a complexidade: um formulário de cadastro extenso, dados persistidos de verdade no banco da aplicação, um carrinho guardado no servidor e uma API própria, que o Sauce Demo não oferecia.

## Organização da suíte

- **Pastas por área funcional, espelhadas nos dois frameworks:** `cypress/e2e/<area>/*.cy.ts` e `playwright/tests/<area>/*.spec.ts`, com as áreas `autenticacao`, `conta`, `catalogo`, `carrinho`, `checkout`, `contato`, `navegacao` e `api`. Para qualquer cenário, o arquivo equivalente na outra suíte tem o mesmo caminho relativo e o mesmo nome base.
- **IDs estáveis por prefixo**, no formato `PREFIXO-NN - deve ...`: `CAD` (cadastro), `LOG` (login/logout), `CONTA` (conta), `CAT` (catálogo/filtros), `BUS` (busca), `PROD` (detalhe de produto), `REV` (reviews), `CART` (carrinho), `CHK` (checkout/pedido/fatura), `CTT` (contato), `SUB` (inscrição/newsletter), `NAV` (home/navegação/páginas estáticas) e `API` (endpoints). Um ID numerado por área não muda quando outra área ganha cenários, o que não acontecia com a numeração global sequencial.
- **Paridade Cypress ↔ Playwright:** todo cenário de UI existe nas duas suítes com o mesmo ID e o mesmo título. Isso permite comparar o mesmo fluxo nos dois frameworks e serve de controle cruzado: uma falha que só aparece em um deles aponta para o framework ou para a concorrência, não para a aplicação (veja [Concorrência limitada](#concorrência-limitada-contra-o-alvo)).
- **Page Objects:** no Cypress ficam em `cypress/support/pages/` (objetos exportados por default, com métodos que devolvem chainables) e no Playwright em `playwright/pages/` (classes com `Locator`s). A sequência de cadastro, que tem cerca de 20 linhas, vive em um só lugar: `AccountInfoPage.completeRegistration(account, overrides?)`. Antes ela estava copiada 8 vezes nos specs Cypress e 3 vezes nos Playwright.

## Seletores

- **`data-qa` primeiro:** o AutomationExercise usa esse atributo nos formulários (o Sauce Demo usava `data-test`).
- **Seletores estruturais onde não há `data-qa`:** o grid de produtos não expõe `data-qa`, então a âncora estável é `.features_items .productinfo`. O nome do produto aparece duas vezes por card (o bloco de info e a cópia do overlay de hover), por isso o seletor precisa desse escopo.
- **Nomes lidos do overlay (`.product-overlay p`):** os auto-ads do Google reescreviam o `<p>` visível do card (veja [descobertas](./descobertas-do-site.md#catálogo-e-busca)). A cópia do overlay fica oculta e o script de anúncios não mexe nela. Com o bloqueio de ads esse cuidado deixou de ser estritamente necessário, mas continua como defesa em profundidade.
- **Escopo explícito quando o seletor se repete:** `.check_out` é "Proceed To Checkout" em `/view_cart` e "Place Order" em `/checkout`, por isso os testes confirmam a URL antes do clique (CART-10). Há um `a[href='/login']` na navbar e outro no modal de checkout, e o link é sempre buscado dentro de `#checkoutModal`.

## Isolamento e limpeza de dados

O site persiste contas e carrinhos de verdade. Esta é a regra central do projeto: **nenhuma execução pode deixar conta de teste no banco público**, nem mesmo quando o teste falha.

- **E-mail único por teste:** `Date.now()` mais um sufixo aleatório e, no Playwright, o `workerIndex`. O sufixo evita colisão quando chromium e firefox rodam o mesmo teste no mesmo milissegundo. A geração é centralizada (`uniqueEmail()` no Cypress e `accounts.newEmail()` no Playwright); antes havia 6 cópias.
- **Limpeza que funciona mesmo com falha:**
  - **Cypress:** todo e-mail gerado por `uniqueEmail(prefix, password)` (`cypress/support/accounts.ts`) é registrado, e um `afterEach` global (`cypress/support/e2e.ts`) exclui essas contas via `DELETE /api/deleteAccount`. Ele roda mesmo quando o teste falha.
  - **Playwright:** a fixture `accounts` (`playwright/support/fixtures.ts`, via `test.extend`) faz o mesmo no teardown, com `accounts.newEmail(prefix)` e `accounts.createViaApi(prefix)`.
  - A limpeza aceita `200` (conta excluída) e `404` (o próprio teste já excluiu pela UI) como base limpa.
  - Antes, a exclusão ficava no fim do corpo do teste, e qualquer asserção anterior que falhasse deixava a conta no banco.
- **Exclusão pela UI só onde ela é o objeto do teste:** `/delete_account` é exercitado em CAD-01. Nos outros cenários a exclusão é só limpeza.
- **Contas sempre novas, nunca compartilhadas:** o carrinho fica no servidor e pertence à conta, então reaproveitar uma conta traria o carrinho da execução anterior. Cada cenário de sessão (CART-07 a CART-09) cria a própria conta via API.

## Setup programático (API e request)

- **Conta via API quando o cadastro é só pré-condição:** em LOG-02, LOG-03, LOG-07, CONTA-01 e na conta pré-existente de CAD-02, a conta é criada por `POST /api/createAccount` (`cy.createAccountViaApi` / `accounts.createViaApi`). O formulário de cadastro pela UI continua coberto de ponta a ponta onde ele é o objeto: CAD-01, CAD-06, CAD-07, CAD-08 e CONTA-02. É o equivalente ao login programático usado no projeto do Sauce Demo.
- **Carrinho semeado por request:** quando adicionar produtos não é o objeto do teste, o carrinho é criado com `GET /add_to_cart/<id>` na própria sessão do browser (`cy.seedCart(ids)` / `seedCart(page, ids)` em `playwright/support/cart.ts`). No Playwright, `page.request` compartilha os cookies do context, então a página enxerga o carrinho semeado. A rota responde 200 até para id inexistente, por isso o que vale é o DOM do carrinho que cada teste confere.

## Asserções que provam comportamento

- **Validação HTML5 precisa provar o bloqueio:** a primeira versão dos testes de campo obrigatório (hoje CAD-03 a CAD-05 e LOG-04 a LOG-06) terminava esperando um `input[type='email']` genérico. O rodapé de Subscription tem um input de e-mail em todas as páginas, inclusive na 404, então essas asserções passavam em qualquer lugar. Hoje cada teste de validação confere duas coisas:
  - o campo específico está inválido para o browser (`checkValidity() === false`), pelos helpers `shouldBeHtml5Invalid` (Cypress) e `expectHtml5Invalid` (Playwright);
  - a URL não mudou (`/login` ou `/signup`).
- **Sem testes condicionais:** a primeira versão dos cenários de conta testava páginas que não existem (`/account/edit`), com um `if/else` que sempre caía no ramo "página não disponível" e não assertava nada. Eles foram redesenhados a partir de uma sondagem real do site: CONTA-01 valida a atualização via API e pelo login na UI, CONTA-02 confere campo a campo o que a UI persistiu e CONTA-03 cobre o redirect de `/account` deslogado.
- **Validação cruzada UI ↔ API:** a vitrine é comparada com o que o banco expõe, nunca com valores decorados.
  - **Contagem e amostra ordenada (CAT-02):** contagem exata do grid contra `GET /api/productsList`, mais os 5 primeiros nomes na mesma ordem. Comparar as 34 posições do grid inteiro deixaria o teste frágil a qualquer reordenação cosmética. Contagem mais amostra pega regressões reais sem alarme falso.
  - **Conjuntos ordenados nos filtros (CAT-03, BUS-01):** dentro de uma categoria ou de uma busca, a ordem relativa não faz parte do contrato; o conjunto de nomes faz. Por isso os dois lados passam por `sort()`.
  - **Detalhe de produto em duas frentes:** PROD-01 compara com o fixture e PROD-02 compara com o registro da API, independente do fixture.
- **Totais calculados, nunca strings fixas:** o fixture guarda o preço como número e as asserções montam `Rs. <price × qty>`. Um teste que dependa de `"Rs. 1500"` escrito à mão fica errado quando o preço muda.
- **Estado vazio do carrinho:** a asserção universal é `#empty_cart` visível. Tabela e botão de checkout usam "não visível", nunca "não existe", porque o site tem duas formas de carrinho vazio (veja [descobertas](./descobertas-do-site.md#carrinho)).
- **Carrossel com rotação automática (CART-12):** o id do slide ativo é lido e clicado no mesmo elemento, em uma única operação: `evaluate` no Playwright e `.then` sobre o mesmo `$btn` no Cypress. Sem isso, o slide pode trocar entre a leitura e o clique.

## Bugs do site: registrar, não esconder

Quando o site tem um bug, o teste asserta o comportamento atual. Assim ele fica verde enquanto o bug existe e falha quando o bug for corrigido, o que avisa que o teste precisa ser atualizado. O título leva `[BUG CONHECIDO]` quando o próprio cenário é o bug. No Playwright, o bug também é registrado com `test.info().annotations.push({ type: 'known-bug', description })` e aparece no relatório HTML. Esse padrão vem do projeto do Sauce Demo. A lista está em [bugs-conhecidos.md](./bugs-conhecidos.md).

## Fixtures tipadas

Os specs importam o JSON diretamente (`resolveJsonModule`), e o tipo `AccountData` é derivado do próprio fixture. Um erro de digitação em qualquer campo quebra o `npm run typecheck`. Isso substituiu o padrão `cy.fixture().as()` + `this.account`, que não tinha tipo. Chaves de fixture que nenhum teste usava (`invalidEmails`, `weakPasswords`, `blankAddress`, ...) foram removidas, assim como cerca de 20 métodos mortos dos Page Objects e o `AccountPage`, que apontava para páginas inexistentes, nos dois frameworks.

## Anúncios e exceções de terceiros

- **Bloqueio de ads nas duas suítes:** os anúncios de terceiros deixavam a suíte lenta, interceptavam cliques e reescreviam o DOM dos cards. Eles são cortados na origem:
  - **Cypress:** `cy.intercept` responde 204 vazio para os domínios de ads, em um `beforeEach` global.
  - **Playwright:** uma fixture automática chama `context.route(...)` com `route.abort()`. A função `prepareContext(context)` é exportada para os contexts criados à mão (`browser.newContext()`), que a fixture automática não cobre.
- **Fim do `catch` global de exceções:** `Cypress.on("uncaught:exception", () => false)` engolia qualquer erro da aplicação. Hoje só os erros dos scripts de anúncio (o "Script error" cross-origin, `adsbygoogle`, `googlesyndication`, `doubleclick`) são ignorados. Um `TypeError` legítimo da aplicação volta a falhar o teste.

## Sessões de browser distintas

- **Playwright:** CART-08 e CART-09 usam contexts reais e independentes (`browser.newContext`). `browser.newContext` não herda o `use.baseURL` do `playwright.config.ts`, então a `baseURL` precisa ser passada explicitamente; sem ela, `page.goto("/view_cart")` quebra com "Invalid URL". O bloqueio de ads e a nova tentativa em erros de gateway (`prepareContext`) também são aplicados à mão em cada context.
- **Cypress:** a nova sessão é simulada com `cy.clearCookies()` e `cy.clearLocalStorage()`. Com os cookies limpos, o servidor volta a tratar o browser como visitante novo.

## Configuração e timeouts

- `cypress.config.ts`: foram removidos o hack de `NODE_PATH` no `setupNodeEvents`, o `redirectionLimit: 100` e o `requestTimeout: 30s`. O `defaultCommandTimeout` caiu de 30s para 10s, e o `pageLoadTimeout` segue em 60s. O site demora para **carregar** por causa dos anúncios, mas responde rápido depois de renderizado.
- **Sem esperas fixas:** nada de `cy.wait(ms)` ou `page.waitForTimeout`; toda espera é uma asserção com retry. Sob lentidão, o primeiro comando na página `/signup` chegou a disparar antes de a navegação assentar (`"waiting for scheduled navigations to finish"`). Para isso, `AccountInfoPage.waitForForm()` no Playwright espera o formulário ficar pronto antes de qualquer interação.
- O `.gitignore` cobre os logs locais de execução (`*-output*.txt`), que ficavam soltos na raiz.

## Concorrência limitada contra o alvo

- **Erros de gateway não são resultado de teste:** sob carga, a Cloudflare do site devolve páginas 520 (e eventualmente 502/503/504) no lugar da aplicação. No Playwright, `prepareContext` faz o `page.goto` tentar de novo até 3 vezes quando a resposta é um desses códigos de gateway. Qualquer outro status, inclusive o 500 da aplicação que o LOG-17 documenta, chega ao teste sem nova tentativa.

O AutomationExercise é um sandbox público compartilhado e tem fila de carga. Quando a suíte Playwright cresceu de 56 para 84 testes, rodando com 8 workers (metade dos 16 cores da máquina), o site começou a responder `"This website is under heavy load (queue full)"`. Os testes falhavam por indisponibilidade, não por regressão, e o sintoma enganava: a falha aparecia em asserções depois do login, o que sugeria um bug de merge do carrinho. A pista veio do snapshot da página anexado ao relatório de falha. O Cypress, que roda em série, passava 40/40 o tempo todo, e foi essa diferença que confirmou a hipótese.

A correção foi limitar `workers` a 3 localmente e 2 no CI. Isso mantém a suíte estável e não sobrecarrega o alvo. Pelo mesmo motivo, o Playwright tem `retries: 1` no CI e o Cypress tem `retries.runMode: 1`.

## API (Cypress, Playwright e Postman/Newman)

A API tem 54 cenários (`API-01` a `API-54`), com os mesmos IDs e títulos em três suítes: `cypress/e2e/api/`, `playwright/tests/api/` e a collection `postman/collections/api-automationexercise.postman_collection.json`. Além dos 14 endpoints da `/api_list`, eles cobrem o que só a sondagem revelou: esquema das respostas, oráculo da busca, campos obrigatórios, case-sensitivity do e-mail, métodos não suportados, `Content-Type` e tempo de resposta.

- **Project `api` no Playwright:** os specs de `playwright/tests/api/` usam só o fixture `request`, sem browser. O `playwright.config.ts` os tira dos projects `chromium` e `firefox` (`testIgnore`) e os roda uma vez no project `api`, o que evita duplicar as requisições por browser contra o sandbox. Consequência prática: `--project=chromium` ou `--project=firefox` executa **zero** testes de API. Para rodar só a API: `npx playwright test --project=api`. O `npm run pw:test` sem filtro roda os três projects.
- **Corpo como texto:** os helpers (`cypress/support/api-endpoints.ts`, `playwright/support/api-endpoints.ts`) leem o corpo como texto e fazem `JSON.parse`, porque o site responde com `Content-Type: text/html` (bug API-48). As asserções validam o `responseCode` do corpo, e não só o status HTTP, porque a API responde 200 até em erro de negócio (veja [descobertas](./descobertas-do-site.md#api)).
- **Contas fora do padrão:** contas com e-mail sem `@`, em maiúsculas, vazio ou com senha diferente da padrão não passam pelo `accounts`/`uniqueEmail`. Elas são registradas em `extraAccounts.track` (Playwright) ou `trackExtraAccount` (Cypress) e excluídas no teardown/`afterEach`, mesmo com o teste vermelho.
- **Pré-condição garantida, não sorteada:** o API-36 depende de existir uma conta com e-mail vazio. Hoje existe uma de terceiro no sandbox; se ela sumir, o próprio teste cria a sua com senha única, para a limpeza excluir só a própria. As asserções não têm `if`: o teste sempre exige o vazamento.
- **Newman resiliente ao sandbox:** sob carga o site responde HTTP 503 com uma página HTML. Na collection, as requisições auxiliares tentam até 4 vezes com backoff, e o request principal é repetido via `pm.execution.setNextRequest`. Só depois das tentativas o teste falha, com o nome `site indisponível (503/queue full)`, para não ser lido como quebra de contrato. No Cypress e no Playwright, esse papel é dos `retries` do CI.
- **Limpeza no Newman:** toda conta criada entra na fila `createdAccounts`. Cada pasta que cria contas termina com um request `Limpeza` que exclui a fila uma conta por vez, e a conta só sai da fila depois de o DELETE responder 200 ou 404. Por isso `newman run ... --folder <pasta>` também limpa. A pasta `Limpeza` final é a rede de segurança. Evite `--bail`, que interrompe a execução antes da limpeza.
