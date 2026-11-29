# automation-exercise-automacao

Segundo projeto do desafio de automação de testes — foco em [AutomationExercise](https://automationexercise.com), um e-commerce de prática que, diferente do Sauce Demo, expõe **API própria testável**, permitindo unir testes de UI e API sobre o mesmo domínio de negócio.

## Contexto

Este projeto dá sequência ao [sauce-demo-automacao](https://github.com/flavio-freitas-QA/sauce-demo-automacao), depois de esgotar a cobertura possível naquele alvo (61 cenários, Cypress + Playwright em paridade). Aqui o objetivo é aumentar a complexidade: formulários mais extensos, dados que persistem de verdade (exigindo estratégia de limpeza pós-teste), checkout completo com download de fatura e testes de API nativos da aplicação.

## Stack técnica

- TypeScript
- Cypress
- Playwright
- Postman / Newman (API própria do AutomationExercise)
- GitHub Actions (CI)

## Cobertura

**311 cenários**, cada um com o mesmo ID e título no Cypress e no Playwright. Os cenários de API também estão na collection Postman.

| Área | Pasta | Prefixos | Cenários | O que cobre |
|------|-------|----------|---------:|-------------|
| Autenticação | `autenticacao/` | CAD, LOG | 49 | Cadastro completo, validações HTML5, login, logout, sessão, exclusão de conta pela UI |
| Conta | `conta/` | CONTA | 13 | Dados persistidos conferidos via API, atualização de conta, acesso deslogado |
| Catálogo | `catalogo/` | CAT, BUS, PROD, REV | 68 | Grid, todas as categorias e marcas conferidas contra a API, busca, detalhe de produto, reviews |
| Carrinho | `carrinho/` | CART | 13 | Adição, acúmulo, remoção, carrinho vazio, merge de carrinho no login, persistência entre sessões |
| Checkout | `checkout/` | CHK | 30 | Pedido completo (registro durante e antes do checkout, login antes), endereços, totais, pagamento, download da fatura |
| Contato e inscrição | `contato/` | CTT, SUB | 40 | Contact Us com upload e diálogo de confirmação, newsletter em várias páginas |
| Navegação | `navegacao/` | NAV | 44 | Home, navbar, carrossel, sidebar, scroll, páginas estáticas, rotas inexistentes, viewport mobile |
| API | `api/` | API | 54 | Os 14 endpoints de `/api_list`, esquema das respostas, cenários negativos, consistência, tempo de resposta |

- **Bugs do site:** 46 cenários são marcados `[BUG CONHECIDO]`. Eles assertam o comportamento atual do site, de modo que o teste falha e avisa quando o bug for corrigido. Detalhes em [docs/bugs-conhecidos.md](docs/bugs-conhecidos.md).
- **Matriz completa:** todos os cenários, com arquivo de cada framework, em [docs/matriz-de-cobertura.md](docs/matriz-de-cobertura.md).

## Estrutura do projeto

As pastas de specs são espelhadas entre Cypress e Playwright, uma por funcionalidade.

```
automation-exercise-automacao/
├── cypress/
│   ├── e2e/<area>/         # specs por funcionalidade
│   ├── fixtures/           # dados de teste por área
│   └── support/
│       ├── pages/          # Page Objects
│       └── <area>.ts       # helpers por área
├── playwright/
│   ├── tests/<area>/       # mesmas áreas e nomes de arquivo do Cypress
│   ├── pages/
│   ├── fixtures/
│   └── support/
├── postman/
│   ├── collections/
│   └── environments/
├── docs/
└── .github/workflows/
```

Áreas: `autenticacao`, `conta`, `catalogo`, `carrinho`, `checkout`, `contato`, `navegacao`, `api`.

## Como rodar localmente

```bash
npm install
npx playwright install --with-deps

npm run typecheck
npm run cy:run
npm run pw:test
npm run api:test
npm run test:all
```

Rodar uma área ou um projeto específico:

```bash
npx cypress run --spec "cypress/e2e/checkout/**"
npx playwright test playwright/tests/checkout
npx playwright test --project=api
npx playwright test --project=chromium -g "CHK-"
```

O Playwright tem três projetos: `chromium` e `firefox` (testes de UI) e `api` (testes de API, sem browser).

## Nota importante sobre dados reais

Diferente do Sauce Demo (que não persiste dados entre execuções), o AutomationExercise **cria contas reais** no banco da aplicação. Todo teste que cria uma conta a registra para limpeza, e a exclusão via `DELETE /api/deleteAccount` roda ao final de cada teste, mesmo quando ele falha. Assim a base do site não acumula contas de teste.

O site também é um sandbox público compartilhado e responde `"This website is under heavy load (queue full)"` quando recebe muitas requisições ao mesmo tempo. Por isso o número de workers do Playwright é limitado.

## Documentação

- [Matriz de cobertura](docs/matriz-de-cobertura.md)
- [Bugs conhecidos do site](docs/bugs-conhecidos.md)
- [Decisões técnicas](docs/decisoes-tecnicas.md)
- [Descobertas sobre o site](docs/descobertas-do-site.md)

## Autor

Flavio — QA em automação de testes, portfólio público com atualizações contínuas.
