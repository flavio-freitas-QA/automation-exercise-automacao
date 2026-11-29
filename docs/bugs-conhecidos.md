# Bugs conhecidos do site

Defeitos do [AutomationExercise](https://automationexercise.com) encontrados durante a automação. A política da suíte está em [decisoes-tecnicas.md](./decisoes-tecnicas.md#bugs-do-site-registrar-não-esconder): o teste **asserta o comportamento atual**, não esconde o bug. O título leva `[BUG CONHECIDO]` quando o próprio cenário é o bug, e no Playwright o bug fica registrado como anotação `known-bug` (`test.info().annotations`), visível no relatório HTML. Quando o site for corrigido, o teste correspondente falha e avisa.

## Bugs cobertos por teste

| # | Bug | Teste | Área | Impacto |
|---|-----|-------|------|---------|
| 1 | Quantidade zero e negativa aceitas no carrinho | **CART-11** | carrinho | Alto: gera totais `Rs. 0` e negativos |
| 2 | Nome trocado por preço no carrossel "recommended items" | **CART-12** | carrinho / home | Baixo: problema de exibição |

### 1. Quantidade zero e negativa aceitas no carrinho (CART-11)

- **Onde:** `/product_details/<id>`, input `#quantity`, e o carrinho em `/view_cart`.
- **Esperado:** o input declara `min=1`, então quantidades menores que 1 deveriam ser rejeitadas no cliente e, principalmente, no servidor.
- **Atual:** o `min=1` não é validado em nenhum dos dois lados. O form submete `0` e `-2`, e o servidor persiste a linha com o total calculado: com `0` o total é `Rs. 0`, e com `-2` no Blue Top (Rs. 500) a linha mostra **`Rs. -1000`**.
- **Como o teste cobre:** `CART-11 - [BUG CONHECIDO] servidor aceita quantidade zero e negativa no carrinho` (`carrinho/fronteira-e-bugs`) adiciona com quantidade `0`, confere a linha com qty `0` e total `Rs. 0`, remove a linha e repete com `-2`, conferindo qty `-2` e total `Rs. <price × -2>`. No Cypress, o helper `forceQuantity` usa `type()` e, se o browser normalizar o `input number`, um fallback via jQuery, para garantir que o valor fora do mínimo chegue ao form.

### 2. Nome trocado por preço no carrossel "recommended items" (CART-12)

- **Onde:** home, seção `.recommended_items`.
- **Esperado:** cada card do carrossel mostra o nome do produto.
- **Atual:** o card do produto 3 mostra `Rs. 1000` no lugar de "Sleeveless Dress". Isso foi verificado com os anúncios bloqueados, então não é efeito dos ads.
- **Como o teste cobre:** `CART-12 - deve adicionar o produto correto a partir do carrossel recommended items` (`carrinho/fronteira-e-bugs`) não confia no texto do card. Ele lê o `data-product-id` do slide ativo, adiciona o produto e compara o nome da linha do carrinho com o registro em `GET /api/productsList`. Como o cenário em si não é o bug (o produto certo entra no carrinho), o título não leva `[BUG CONHECIDO]`, mas o Playwright registra a anotação `known-bug`.

## Bugs da API

Cobertos com o mesmo ID em Cypress (`cypress/e2e/api/`), Playwright (`playwright/tests/api/`, anotação `known-bug`) e Postman (asserções com prefixo `[BUG]`).

| Teste | Requisição | Atual | Esperado |
|-------|------------|-------|----------|
| **API-08** | `GET /api/brandsList` | Um registro por **produto** (o `id` da marca é o `id` do produto), com nomes de marca repetidos | Um registro por marca, sem repetição |
| **API-30** | `POST /api/createAccount` com e-mail sem `@` | `201 User created!`, e a conta passa a existir | `400`, com validação de formato |
| **API-31** | `POST /api/createAccount` com `name=""` e `password=""` | `201`, e `verifyLogin` com senha vazia responde `200 User exists!` | `400` para campo obrigatório vazio |
| **API-32** | `POST /api/createAccount` com o e-mail de uma conta existente em maiúsculas | `201`: segunda conta, com outro `id`, para o mesmo endereço | `400 Email already exists!` (e-mail comparado sem caixa) |
| **API-36** | `GET /api/getUserDetailByEmail?email=` | `200` com os dados pessoais da conta cadastrada com e-mail vazio (hoje, uma conta de terceiro) | `400` de parâmetro ausente, como no API-35 |
| **API-47** | Método não suportado em `createAccount`, `deleteAccount`, `updateAccount` e `PATCH` em qualquer rota | HTTP `405` de verdade com `{"detail": "Method \"X\" not allowed."}`, sem `responseCode` | HTTP 200 com `responseCode` 405, como no resto da API (API-46) |
| **API-48** | Qualquer endpoint JSON | Corpo JSON com `Content-Type: text/html; charset=utf-8` | `application/json` |
| **API-50** | `POST /api/createAccount` com `title=Banana`, `birth_date=99`, `birth_month=Foo`, `birth_year=abc`, `country=Narnia`, `mobile_number=abc` | `201`, e a leitura devolve os valores sem normalização | `400`, com validação de domínio (a UI só oferece valores válidos) |

## Achados sem teste dedicado

Comportamentos questionáveis observados por sondagem que ainda não têm um cenário próprio.

- **`/delete_account` sem guarda de sessão:** acessado deslogado, renderiza a página "Account Deleted" (HTTP 200) sem sessão nenhuma. Não há efeito no banco, mas uma página de confirmação de ação destrutiva acessível por URL direta é um defeito de fluxo.

## Comportamentos do site documentados (não tratados como bug)

Decisões de produto discutíveis que os testes assumem como comportamento esperado, registradas para que ninguém as confunda com regressão:

| Comportamento | Teste | Detalhe |
|---------------|-------|---------|
| Telefone sem validação de formato | CAD-08 | Só a presença do campo é exigida; `"abc"` é aceito. |
| `birth_month` não normalizado | CONTA-02 | A UI persiste `"6"` e a API persiste o que receber (`"June"`). |
| `mobile_number` não exposto na leitura | — | `GET /api/getUserDetailByEmail` não devolve o campo aceito no cadastro. |
| Busca vazia não bloqueada | BUS-03 | Volta para "All Products" com o catálogo completo. |
| API sempre com HTTP 200 | — | Erros de negócio só aparecem em `responseCode` no corpo; vale para todos os testes de API. |

## Índice de todos os cenários `[BUG CONHECIDO]`

Lista gerada a partir dos títulos dos testes.

| ID | Cenário | Área |
|----|---------|------|
| CAD-22 | deve aceitar senha de 1 caractere (sem política de senha) | Autenticação |
| CAD-23 | deve aceitar campos obrigatórios preenchidos só com espaços | Autenticação |
| CAD-24 | deve permitir conta duplicada com o mesmo e-mail em maiúsculas | Autenticação |
| LOG-08 | deve recusar login com o e-mail cadastrado digitado em maiúsculas | Autenticação |
| LOG-17 | deve responder erro 500 do Django com DEBUG exposto ao acessar /logout deslogado | Autenticação |
| LOG-20 | deve exibir /signup com navbar de visitante mesmo com a sessão ativa | Autenticação |
| LOG-21 | deve devolver a senha digitada em texto puro no HTML após login inválido | Autenticação |
| CONTA-11 | deve renderizar ACCOUNT DELETED! em /delete_account mesmo sem sessão | Conta |
| BUS-11 | busca não remove os espaços das extremidades do termo | Catálogo |
| BUS-12 | termo com & ou # é truncado porque a busca não codifica a URL | Catálogo |
| BUS-13 | Enter no campo de busca não dispara a busca | Catálogo |
| CAT-16 | categoria inexistente responde 200 com título vazio em vez de 404 | Catálogo |
| CAT-27 | marca inexistente responde 200 com o nome refletido no título em vez de 404 | Catálogo |
| PROD-09 | produto inexistente responde 200 com a página de detalhe vazia em vez de 404 | Catálogo |
| PROD-10 | id não numérico responde 404 com a página de debug do Django expondo as rotas | Catálogo |
| REV-09 | aceita nome e review preenchidos só com espaços | Catálogo |
| REV-10 | review não é enviada ao servidor, a confirmação é só visual | Catálogo |
| CART-11 | servidor aceita quantidade zero e negativa no carrinho | Carrinho |
| CHK-12 | comentário do pedido é descartado e não chega ao servidor | Checkout |
| CHK-22 | servidor aceita dados de cartão inválidos e confirma o pedido | Checkout |
| CHK-23 | campos de pagamento preenchidos só com espaços confirmam o pedido | Checkout |
| CHK-25 | fatura é emitida com qualquer valor informado na URL | Checkout |
| CHK-26 | visitante baixa fatura sem nome de cliente | Checkout |
| CHK-27 | visitante acessa /checkout direto e vê endereço vazio e total Rs. 0 | Checkout |
| CHK-28 | visitante confirma pedido em /payment com total 0 e o carrinho continua cheio | Checkout |
| CHK-29 | usuário logado com carrinho vazio finaliza pedido de Rs. 0 | Checkout |
| CHK-30 | /payment_done/<valor> acessado direto exibe Order Placed! sem pagamento | Checkout |
| CTT-05 | aceita o envio só com e-mail, sem nome, assunto nem mensagem | Contato e inscrição |
| CTT-11 | não envia os dados nem o anexo ao servidor apesar da mensagem de sucesso | Contato e inscrição |
| CTT-17 | responde ao POST direto válido só re-renderizando o formulário, sem confirmar o recebimento | Contato e inscrição |
| SUB-15 | não envia a inscrição ao servidor apesar da mensagem de sucesso | Contato e inscrição |
| SUB-16 | exibe a mensagem do Contact Us ao inscrever após enviar o formulário de contato | Contato e inscrição |
| SUB-19 | apaga o e-mail digitado logo após uma inscrição, pelo timer da inscrição anterior | Contato e inscrição |
| SUB-20 | esconde antes de 1,5 s a mensagem de uma segunda inscrição feita logo após a primeira | Contato e inscrição |
| NAV-12 | card do produto 3 em recommended items exibe o preço no lugar do nome | Navegação |
| NAV-33 | aba do carrinho exibe o título 'Checkout' | Navegação |
| NAV-38 | rota inexistente com subcaminho expõe a página de debug do Django com as rotas internas | Navegação |
| NAV-40 | /home exibe a página 'Coming Soon' da hospedagem em vez da home da loja | Navegação |
| API-08 | brandsList repete marcas: um registro por produto em vez de um por marca | API |
| API-30 | createAccount aceita e-mail em formato inválido | API |
| API-31 | createAccount aceita nome e senha vazios e o login com senha vazia é válido | API |
| API-32 | createAccount permite duplicar a conta variando maiúsculas no e-mail | API |
| API-36 | getUserDetailByEmail com e-mail vazio não valida o parâmetro e expõe a conta cadastrada com e-mail vazio | API |
| API-47 | endpoints de conta respondem método não suportado fora do contrato, com HTTP 405 e corpo do framework | API |
| API-48 | respostas JSON da API são anunciadas como Content-Type text/html | API |
| API-50 | createAccount aceita valores fora do domínio em título, data de nascimento, país e telefone | API |
