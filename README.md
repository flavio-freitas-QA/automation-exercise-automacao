# automation-exercise-automacao

Segundo projeto do desafio de automação de testes — foco em [AutomationExercise](https://automationexercise.com), um e-commerce de prática que, diferente do Sauce Demo, expõe **API própria testável**, permitindo unir testes de UI e API sobre o mesmo domínio de negócio.

## Contexto

Este projeto dá sequência ao [sauce-demo-automacao](https://github.com/flavio-freitas-QA/sauce-demo-automacao), depois de esgotar a cobertura possível naquele alvo (61 cenários, Cypress + Playwright em paridade). Aqui o objetivo é aumentar a complexidade: formulários mais extensos, dados que persistem de verdade (exigindo estratégia de limpeza pós-teste), e testes de API nativos da aplicação.

## Stack técnica

- TypeScript
- Cypress
- Playwright
- Postman / Newman (API própria do AutomationExercise)
- GitHub Actions (CI)

## Estrutura do projeto

```
automation-exercise-automacao/
├── cypress/
│   ├── e2e/                  # specs organizados por dia (dia-XXX-nome-do-fluxo)
│   ├── fixtures/
│   └── support/
│       ├── pages/              # Page Objects
│       └── e2e.ts
├── playwright/
│   ├── tests/
│   ├── pages/
│   └── fixtures/
├── postman/
│   ├── collections/
│   └── environments/
├── docs/                      # 1 markdown por dia
└── .github/workflows/
```

## Progresso diário

| Dia | Ferramenta | Fluxo testado | Destaque técnico |
|-----|-----------|----------------|-------------------|
| 001 | Cypress + Playwright + Postman | Cadastro, login, logout e conta (18 cenários em paridade) + API própria | Dados reais com limpeza pós-teste (delete account), seletores `data-qa` |
| 002 | Cypress + Playwright | Refatoração da suíte | Setup e limpeza via API própria (à prova de falha), asserções HTML5 reais (`checkValidity`), fixtures tipadas, fim do catch global de exceções |
| 003 | Cypress + Playwright | Catálogo, busca e detalhe de produto | Validação cruzada UI ↔ API (`productsList`, `searchProduct`): vitrine, filtros e busca conferidos contra o banco |

## Como rodar localmente

```bash
npm install
npx playwright install --with-deps

npm run cy:open
npm run pw:test:ui
npm run api:test
npm run test:all
```

## Nota importante sobre dados reais

Diferente do Sauce Demo (que não persiste dados entre execuções), o AutomationExercise **cria contas reais** no banco da aplicação. Todo teste que cria uma conta precisa excluí-la ao final (`DELETE /deleteAccount` ou fluxo `/delete_account` na UI), para não poluir a base do site com contas de teste acumuladas. Esse padrão é aplicado em todos os specs deste projeto.

## Autor

Flavio — QA em automação de testes, portfólio público com atualizações contínuas.
