# Matriz de cobertura

Gerada a partir dos arquivos de teste. Cada cenário tem o mesmo ID e título no Cypress e no Playwright; os cenários de API também estão na collection Postman (`postman/collections/api-automationexercise.postman_collection.json`).

| Área | Cenários | Bugs conhecidos |
|------|---------:|----------------:|
| Autenticação | 49 | 7 |
| Conta | 13 | 1 |
| Catálogo | 68 | 9 |
| Carrinho | 13 | 1 |
| Checkout | 30 | 9 |
| Contato e inscrição | 40 | 7 |
| Navegação | 44 | 4 |
| API | 54 | 8 |
| **Total** | **311** | **46** |

## Autenticação

| ID | Cenário | Cypress | Playwright |
|----|---------|---------|------------|
| CAD-01 | deve criar uma conta com sucesso e depois excluí-la (fluxo feliz + limpeza) | [cadastro.cy.ts](../cypress/e2e/autenticacao/cadastro.cy.ts) | [cadastro.spec.ts](../playwright/tests/autenticacao/cadastro.spec.ts) |
| CAD-02 | deve impedir cadastro com e-mail já existente | [cadastro.cy.ts](../cypress/e2e/autenticacao/cadastro.cy.ts) | [cadastro.spec.ts](../playwright/tests/autenticacao/cadastro.spec.ts) |
| CAD-03 | deve impedir cadastro quando o campo nome está vazio (validação HTML5) | [cadastro.cy.ts](../cypress/e2e/autenticacao/cadastro.cy.ts) | [cadastro.spec.ts](../playwright/tests/autenticacao/cadastro.spec.ts) |
| CAD-04 | deve impedir cadastro quando o campo e-mail está vazio (validação HTML5) | [cadastro.cy.ts](../cypress/e2e/autenticacao/cadastro.cy.ts) | [cadastro.spec.ts](../playwright/tests/autenticacao/cadastro.spec.ts) |
| CAD-05 | deve impedir cadastro com e-mail em formato inválido (validação HTML5) | [cadastro.cy.ts](../cypress/e2e/autenticacao/cadastro.cy.ts) | [cadastro.spec.ts](../playwright/tests/autenticacao/cadastro.spec.ts) |
| CAD-06 | deve impedir cadastro com senha vazia (campo obrigatório) | [cadastro.cy.ts](../cypress/e2e/autenticacao/cadastro.cy.ts) | [cadastro.spec.ts](../playwright/tests/autenticacao/cadastro.spec.ts) |
| CAD-07 | deve impedir cadastro com campos de endereço obrigatórios em branco | [cadastro.cy.ts](../cypress/e2e/autenticacao/cadastro.cy.ts) | [cadastro.spec.ts](../playwright/tests/autenticacao/cadastro.spec.ts) |
| CAD-08 | deve permitir cadastro com telefone 'inválido' (site não valida formato) | [cadastro.cy.ts](../cypress/e2e/autenticacao/cadastro.cy.ts) | [cadastro.spec.ts](../playwright/tests/autenticacao/cadastro.spec.ts) |
| CAD-09 | deve completar o Test Case 1 oficial ponta a ponta pela UI, excluindo pelo link Delete Account | [cadastro-formulario.cy.ts](../cypress/e2e/autenticacao/cadastro-formulario.cy.ts) | [cadastro-formulario.spec.ts](../playwright/tests/autenticacao/cadastro-formulario.spec.ts) |
| CAD-10 | deve pré-preencher nome e e-mail da etapa 1 no formulário, com o e-mail desabilitado | [cadastro-formulario.cy.ts](../cypress/e2e/autenticacao/cadastro-formulario.cy.ts) | [cadastro-formulario.spec.ts](../playwright/tests/autenticacao/cadastro-formulario.spec.ts) |
| CAD-11 | deve persistir o nome editado na etapa 2 no lugar do nome digitado na etapa 1 | [cadastro-formulario.cy.ts](../cypress/e2e/autenticacao/cadastro-formulario.cy.ts) | [cadastro-formulario.spec.ts](../playwright/tests/autenticacao/cadastro-formulario.spec.ts) |
| CAD-12 | deve persistir o title Mrs selecionado no formulário | [cadastro-formulario.cy.ts](../cypress/e2e/autenticacao/cadastro-formulario.cy.ts) | [cadastro-formulario.spec.ts](../playwright/tests/autenticacao/cadastro-formulario.spec.ts) |
| CAD-13 | deve permitir cadastro sem title e sem data de nascimento (opcionais persistidos vazios) | [cadastro-formulario.cy.ts](../cypress/e2e/autenticacao/cadastro-formulario.cy.ts) | [cadastro-formulario.spec.ts](../playwright/tests/autenticacao/cadastro-formulario.spec.ts) |
| CAD-14 | deve oferecer exatamente os países suportados no select de country, com India como padrão | [cadastro-formulario.cy.ts](../cypress/e2e/autenticacao/cadastro-formulario.cy.ts) | [cadastro-formulario.spec.ts](../playwright/tests/autenticacao/cadastro-formulario.spec.ts) |
| CAD-15 | deve persistir os campos opcionais (company, address2) e um país diferente do padrão | [cadastro-formulario.cy.ts](../cypress/e2e/autenticacao/cadastro-formulario.cy.ts) | [cadastro-formulario.spec.ts](../playwright/tests/autenticacao/cadastro-formulario.spec.ts) |
| CAD-16 | deve oferecer dias 1 a 31, os 12 meses e anos de 2021 a 1900 na data de nascimento | [cadastro-formulario.cy.ts](../cypress/e2e/autenticacao/cadastro-formulario.cy.ts) | [cadastro-formulario.spec.ts](../playwright/tests/autenticacao/cadastro-formulario.spec.ts) |
| CAD-17 | deve persistir a data de nascimento nos limites do select (31 de dezembro de 1900) | [cadastro-formulario.cy.ts](../cypress/e2e/autenticacao/cadastro-formulario.cy.ts) | [cadastro-formulario.spec.ts](../playwright/tests/autenticacao/cadastro-formulario.spec.ts) |
| CAD-18 | deve enviar newsletter e ofertas marcadas no POST de criação da conta | [cadastro-formulario.cy.ts](../cypress/e2e/autenticacao/cadastro-formulario.cy.ts) | [cadastro-formulario.spec.ts](../playwright/tests/autenticacao/cadastro-formulario.spec.ts) |
| CAD-19 | deve cadastrar e logar com senha de caracteres especiais e unicode | [cadastro-fronteira-e-bugs.cy.ts](../cypress/e2e/autenticacao/cadastro-fronteira-e-bugs.cy.ts) | [cadastro-fronteira-e-bugs.spec.ts](../playwright/tests/autenticacao/cadastro-fronteira-e-bugs.spec.ts) |
| CAD-20 | deve aceitar e persistir textos de 1000 caracteres e nome de 300 (sem limite de tamanho) | [cadastro-fronteira-e-bugs.cy.ts](../cypress/e2e/autenticacao/cadastro-fronteira-e-bugs.cy.ts) | [cadastro-fronteira-e-bugs.spec.ts](../playwright/tests/autenticacao/cadastro-fronteira-e-bugs.spec.ts) |
| CAD-21 | deve escapar HTML do nome exibido em Logged in as, sem executar script injetado | [cadastro-fronteira-e-bugs.cy.ts](../cypress/e2e/autenticacao/cadastro-fronteira-e-bugs.cy.ts) | [cadastro-fronteira-e-bugs.spec.ts](../playwright/tests/autenticacao/cadastro-fronteira-e-bugs.spec.ts) |
| CAD-22 | [BUG CONHECIDO] deve aceitar senha de 1 caractere (sem política de senha) | [cadastro-fronteira-e-bugs.cy.ts](../cypress/e2e/autenticacao/cadastro-fronteira-e-bugs.cy.ts) | [cadastro-fronteira-e-bugs.spec.ts](../playwright/tests/autenticacao/cadastro-fronteira-e-bugs.spec.ts) |
| CAD-23 | [BUG CONHECIDO] deve aceitar campos obrigatórios preenchidos só com espaços | [cadastro-fronteira-e-bugs.cy.ts](../cypress/e2e/autenticacao/cadastro-fronteira-e-bugs.cy.ts) | [cadastro-fronteira-e-bugs.spec.ts](../playwright/tests/autenticacao/cadastro-fronteira-e-bugs.spec.ts) |
| CAD-24 | [BUG CONHECIDO] deve permitir conta duplicada com o mesmo e-mail em maiúsculas | [cadastro-fronteira-e-bugs.cy.ts](../cypress/e2e/autenticacao/cadastro-fronteira-e-bugs.cy.ts) | [cadastro-fronteira-e-bugs.spec.ts](../playwright/tests/autenticacao/cadastro-fronteira-e-bugs.spec.ts) |
| CAD-25 | deve barrar e-mail existente no bloco de signup sem abrir a etapa 2 nem alterar a conta original | [cadastro-fronteira-e-bugs.cy.ts](../cypress/e2e/autenticacao/cadastro-fronteira-e-bugs.cy.ts) | [cadastro-fronteira-e-bugs.spec.ts](../playwright/tests/autenticacao/cadastro-fronteira-e-bugs.spec.ts) |
| CAD-26 | deve exibir a tela de login/signup ao acessar /signup direto, sem o formulário de informações | [cadastro-fronteira-e-bugs.cy.ts](../cypress/e2e/autenticacao/cadastro-fronteira-e-bugs.cy.ts) | [cadastro-fronteira-e-bugs.spec.ts](../playwright/tests/autenticacao/cadastro-fronteira-e-bugs.spec.ts) |
| CAD-27 | deve bloquear o cadastro quando qualquer campo obrigatório isolado está vazio | [cadastro-fronteira-e-bugs.cy.ts](../cypress/e2e/autenticacao/cadastro-fronteira-e-bugs.cy.ts) | [cadastro-fronteira-e-bugs.spec.ts](../playwright/tests/autenticacao/cadastro-fronteira-e-bugs.spec.ts) |
| LOG-01 | deve exibir erro ao logar com credenciais inválidas | [login.cy.ts](../cypress/e2e/autenticacao/login.cy.ts) | [login.spec.ts](../playwright/tests/autenticacao/login.spec.ts) |
| LOG-02 | deve logar com sucesso com e-mail e senha corretos | [login.cy.ts](../cypress/e2e/autenticacao/login.cy.ts) | [login.spec.ts](../playwright/tests/autenticacao/login.spec.ts) |
| LOG-03 | deve fazer logout e redirecionar para a página de login | [login.cy.ts](../cypress/e2e/autenticacao/login.cy.ts) | [login.spec.ts](../playwright/tests/autenticacao/login.spec.ts) |
| LOG-04 | deve impedir login quando a senha está vazia (validação HTML5) | [login.cy.ts](../cypress/e2e/autenticacao/login.cy.ts) | [login.spec.ts](../playwright/tests/autenticacao/login.spec.ts) |
| LOG-05 | deve impedir login quando o e-mail está vazio (validação HTML5) | [login.cy.ts](../cypress/e2e/autenticacao/login.cy.ts) | [login.spec.ts](../playwright/tests/autenticacao/login.spec.ts) |
| LOG-06 | deve impedir login com ambos os campos vazios (validação HTML5) | [login.cy.ts](../cypress/e2e/autenticacao/login.cy.ts) | [login.spec.ts](../playwright/tests/autenticacao/login.spec.ts) |
| LOG-07 | deve exibir erro ao logar com e-mail existente e senha incorreta | [login.cy.ts](../cypress/e2e/autenticacao/login.cy.ts) | [login.spec.ts](../playwright/tests/autenticacao/login.spec.ts) |
| LOG-08 | [BUG CONHECIDO] deve recusar login com o e-mail cadastrado digitado em maiúsculas | [sessao.cy.ts](../cypress/e2e/autenticacao/sessao.cy.ts) | [sessao.spec.ts](../playwright/tests/autenticacao/sessao.spec.ts) |
| LOG-09 | deve logar com espaços nas bordas do e-mail, aparados pelo input type=email do browser | [sessao.cy.ts](../cypress/e2e/autenticacao/sessao.cy.ts) | [sessao.spec.ts](../playwright/tests/autenticacao/sessao.spec.ts) |
| LOG-10 | deve recusar login com a senha em caixa diferente (senha case-sensitive) | [sessao.cy.ts](../cypress/e2e/autenticacao/sessao.cy.ts) | [sessao.spec.ts](../playwright/tests/autenticacao/sessao.spec.ts) |
| LOG-11 | deve recusar login com espaço extra no fim da senha (senha não é aparada) | [sessao.cy.ts](../cypress/e2e/autenticacao/sessao.cy.ts) | [sessao.spec.ts](../playwright/tests/autenticacao/sessao.spec.ts) |
| LOG-12 | deve manter a sessão após recarregar a página | [sessao.cy.ts](../cypress/e2e/autenticacao/sessao.cy.ts) | [sessao.spec.ts](../playwright/tests/autenticacao/sessao.spec.ts) |
| LOG-13 | deve compartilhar a sessão com uma nova aba do mesmo navegador | [sessao.cy.ts](../cypress/e2e/autenticacao/sessao.cy.ts) | [sessao.spec.ts](../playwright/tests/autenticacao/sessao.spec.ts) |
| LOG-14 | deve redirecionar /login para a home quando o usuário já está logado | [sessao.cy.ts](../cypress/e2e/autenticacao/sessao.cy.ts) | [sessao.spec.ts](../playwright/tests/autenticacao/sessao.spec.ts) |
| LOG-15 | deve alternar a navbar entre Signup / Login (visitante) e Logout + Delete Account (logado) | [sessao.cy.ts](../cypress/e2e/autenticacao/sessao.cy.ts) | [sessao.spec.ts](../playwright/tests/autenticacao/sessao.spec.ts) |
| LOG-16 | deve encerrar a sessão no servidor no logout (voltar no histórico não restaura o login) | [sessao.cy.ts](../cypress/e2e/autenticacao/sessao.cy.ts) | [sessao.spec.ts](../playwright/tests/autenticacao/sessao.spec.ts) |
| LOG-17 | [BUG CONHECIDO] deve responder erro 500 do Django com DEBUG exposto ao acessar /logout deslogado | [sessao.cy.ts](../cypress/e2e/autenticacao/sessao.cy.ts) | [sessao.spec.ts](../playwright/tests/autenticacao/sessao.spec.ts) |
| LOG-18 | deve logar com senha longa de 200 caracteres | [sessao.cy.ts](../cypress/e2e/autenticacao/sessao.cy.ts) | [sessao.spec.ts](../playwright/tests/autenticacao/sessao.spec.ts) |
| LOG-19 | deve trocar de conta após logout sem vazar o nome da sessão anterior | [sessao.cy.ts](../cypress/e2e/autenticacao/sessao.cy.ts) | [sessao.spec.ts](../playwright/tests/autenticacao/sessao.spec.ts) |
| LOG-20 | [BUG CONHECIDO] deve exibir /signup com navbar de visitante mesmo com a sessão ativa | [sessao.cy.ts](../cypress/e2e/autenticacao/sessao.cy.ts) | [sessao.spec.ts](../playwright/tests/autenticacao/sessao.spec.ts) |
| LOG-21 | [BUG CONHECIDO] deve devolver a senha digitada em texto puro no HTML após login inválido | [sessao.cy.ts](../cypress/e2e/autenticacao/sessao.cy.ts) | [sessao.spec.ts](../playwright/tests/autenticacao/sessao.spec.ts) |
| LOG-22 | deve exibir o erro de credenciais dentro do bloco de login, sem afetar o bloco de signup | [sessao.cy.ts](../cypress/e2e/autenticacao/sessao.cy.ts) | [sessao.spec.ts](../playwright/tests/autenticacao/sessao.spec.ts) |

## Conta

| ID | Cenário | Cypress | Playwright |
|----|---------|---------|------------|
| CONTA-01 | deve atualizar dados da conta via API e refletir a mudança no login via UI | [conta.cy.ts](../cypress/e2e/conta/conta.cy.ts) | [conta.spec.ts](../playwright/tests/conta/conta.spec.ts) |
| CONTA-02 | deve persistir no banco exatamente os dados preenchidos no formulário da UI | [conta.cy.ts](../cypress/e2e/conta/conta.cy.ts) | [conta.spec.ts](../playwright/tests/conta/conta.spec.ts) |
| CONTA-03 | deve redirecionar /account para a home sem expor sessão quando deslogado | [conta.cy.ts](../cypress/e2e/conta/conta.cy.ts) | [conta.spec.ts](../playwright/tests/conta/conta.spec.ts) |
| CONTA-04 | deve excluir a conta pela UI e recusar o login posterior com Your email or password is incorrect! | [ciclo-de-vida.cy.ts](../cypress/e2e/conta/ciclo-de-vida.cy.ts) | [ciclo-de-vida.spec.ts](../playwright/tests/conta/ciclo-de-vida.spec.ts) |
| CONTA-05 | deve excluir a conta pela UI e a API confirmar que ela não existe mais (404) | [ciclo-de-vida.cy.ts](../cypress/e2e/conta/ciclo-de-vida.cy.ts) | [ciclo-de-vida.spec.ts](../playwright/tests/conta/ciclo-de-vida.spec.ts) |
| CONTA-06 | deve encerrar a sessão já na página ACCOUNT DELETED! e o Continue levar à home como visitante | [ciclo-de-vida.cy.ts](../cypress/e2e/conta/ciclo-de-vida.cy.ts) | [ciclo-de-vida.spec.ts](../playwright/tests/conta/ciclo-de-vida.spec.ts) |
| CONTA-07 | deve recusar updateAccount com senha diferente da atual e manter o login com a senha original | [ciclo-de-vida.cy.ts](../cypress/e2e/conta/ciclo-de-vida.cy.ts) | [ciclo-de-vida.spec.ts](../playwright/tests/conta/ciclo-de-vida.spec.ts) |
| CONTA-08 | deve refletir na navbar da sessão ativa o nome atualizado via API, sem novo login | [ciclo-de-vida.cy.ts](../cypress/e2e/conta/ciclo-de-vida.cy.ts) | [ciclo-de-vida.spec.ts](../playwright/tests/conta/ciclo-de-vida.spec.ts) |
| CONTA-09 | deve invalidar a sessão ativa quando a conta é excluída via API em paralelo | [ciclo-de-vida.cy.ts](../cypress/e2e/conta/ciclo-de-vida.cy.ts) | [ciclo-de-vida.spec.ts](../playwright/tests/conta/ciclo-de-vida.spec.ts) |
| CONTA-10 | deve redirecionar /account para a home mantendo a sessão quando logado | [ciclo-de-vida.cy.ts](../cypress/e2e/conta/ciclo-de-vida.cy.ts) | [ciclo-de-vida.spec.ts](../playwright/tests/conta/ciclo-de-vida.spec.ts) |
| CONTA-11 | [BUG CONHECIDO] deve renderizar ACCOUNT DELETED! em /delete_account mesmo sem sessão | [ciclo-de-vida.cy.ts](../cypress/e2e/conta/ciclo-de-vida.cy.ts) | [ciclo-de-vida.spec.ts](../playwright/tests/conta/ciclo-de-vida.spec.ts) |
| CONTA-12 | deve excluir apenas a conta logada, preservando outra conta existente | [ciclo-de-vida.cy.ts](../cypress/e2e/conta/ciclo-de-vida.cy.ts) | [ciclo-de-vida.spec.ts](../playwright/tests/conta/ciclo-de-vida.spec.ts) |
| CONTA-13 | deve permitir recadastrar o mesmo e-mail depois de excluir a conta pela UI | [ciclo-de-vida.cy.ts](../cypress/e2e/conta/ciclo-de-vida.cy.ts) | [ciclo-de-vida.spec.ts](../playwright/tests/conta/ciclo-de-vida.spec.ts) |

## Catálogo

| ID | Cenário | Cypress | Playwright |
|----|---------|---------|------------|
| BUS-01 | deve buscar por termo válido e exibir os mesmos resultados da API | [busca.cy.ts](../cypress/e2e/catalogo/busca.cy.ts) | [busca.spec.ts](../playwright/tests/catalogo/busca.spec.ts) |
| BUS-02 | deve exibir lista vazia sem erro ao buscar termo inexistente | [busca.cy.ts](../cypress/e2e/catalogo/busca.cy.ts) | [busca.spec.ts](../playwright/tests/catalogo/busca.spec.ts) |
| BUS-03 | deve recarregar o catálogo completo ao buscar com o campo vazio | [busca.cy.ts](../cypress/e2e/catalogo/busca.cy.ts) | [busca.spec.ts](../playwright/tests/catalogo/busca.spec.ts) |
| BUS-04 | deve ignorar maiúsculas e minúsculas no termo buscado | [busca-avancada.cy.ts](../cypress/e2e/catalogo/busca-avancada.cy.ts) | [busca-avancada.spec.ts](../playwright/tests/catalogo/busca-avancada.spec.ts) |
| BUS-05 | deve encontrar produtos por termo parcial | [busca-avancada.cy.ts](../cypress/e2e/catalogo/busca-avancada.cy.ts) | [busca-avancada.spec.ts](../playwright/tests/catalogo/busca-avancada.spec.ts) |
| BUS-06 | deve retornar apenas produtos cujo nome ou subcategoria contém o termo | [busca-avancada.cy.ts](../cypress/e2e/catalogo/busca-avancada.cy.ts) | [busca-avancada.spec.ts](../playwright/tests/catalogo/busca-avancada.spec.ts) |
| BUS-07 | deve encontrar produtos pelo nome da subcategoria | [busca-avancada.cy.ts](../cypress/e2e/catalogo/busca-avancada.cy.ts) | [busca-avancada.spec.ts](../playwright/tests/catalogo/busca-avancada.spec.ts) |
| BUS-08 | deve ignorar a marca como critério de busca | [busca-avancada.cy.ts](../cypress/e2e/catalogo/busca-avancada.cy.ts) | [busca-avancada.spec.ts](../playwright/tests/catalogo/busca-avancada.spec.ts) |
| BUS-09 | deve manter o termo no campo e na URL após a busca | [busca-avancada.cy.ts](../cypress/e2e/catalogo/busca-avancada.cy.ts) | [busca-avancada.spec.ts](../playwright/tests/catalogo/busca-avancada.spec.ts) |
| BUS-10 | deve abrir a busca pela URL direta com os mesmos resultados da API | [busca-avancada.cy.ts](../cypress/e2e/catalogo/busca-avancada.cy.ts) | [busca-avancada.spec.ts](../playwright/tests/catalogo/busca-avancada.spec.ts) |
| BUS-11 | [BUG CONHECIDO] busca não remove os espaços das extremidades do termo | [busca-avancada.cy.ts](../cypress/e2e/catalogo/busca-avancada.cy.ts) | [busca-avancada.spec.ts](../playwright/tests/catalogo/busca-avancada.spec.ts) |
| BUS-12 | [BUG CONHECIDO] termo com & ou # é truncado porque a busca não codifica a URL | [busca-avancada.cy.ts](../cypress/e2e/catalogo/busca-avancada.cy.ts) | [busca-avancada.spec.ts](../playwright/tests/catalogo/busca-avancada.spec.ts) |
| BUS-13 | [BUG CONHECIDO] Enter no campo de busca não dispara a busca | [busca-avancada.cy.ts](../cypress/e2e/catalogo/busca-avancada.cy.ts) | [busca-avancada.spec.ts](../playwright/tests/catalogo/busca-avancada.spec.ts) |
| BUS-14 | deve tratar tentativa de SQL injection como texto literal, sem erro e sem vazar o catálogo | [busca-avancada.cy.ts](../cypress/e2e/catalogo/busca-avancada.cy.ts) | [busca-avancada.spec.ts](../playwright/tests/catalogo/busca-avancada.spec.ts) |
| BUS-15 | deve exibir termo com script como texto, sem executar (XSS refletido) | [busca-avancada.cy.ts](../cypress/e2e/catalogo/busca-avancada.cy.ts) | [busca-avancada.spec.ts](../playwright/tests/catalogo/busca-avancada.spec.ts) |
| BUS-16 | deve tratar os curingas SQL % e _ como texto literal | [busca-avancada.cy.ts](../cypress/e2e/catalogo/busca-avancada.cy.ts) | [busca-avancada.spec.ts](../playwright/tests/catalogo/busca-avancada.spec.ts) |
| CAT-01 | deve exibir o grid de produtos com nome, preço e imagem | [catalogo.cy.ts](../cypress/e2e/catalogo/catalogo.cy.ts) | [catalogo.spec.ts](../playwright/tests/catalogo/catalogo.spec.ts) |
| CAT-02 | deve exibir no grid os mesmos produtos retornados pela API | [catalogo.cy.ts](../cypress/e2e/catalogo/catalogo.cy.ts) | [catalogo.spec.ts](../playwright/tests/catalogo/catalogo.spec.ts) |
| CAT-03 | deve filtrar por categoria e exibir os mesmos produtos do filtro na API | [catalogo.cy.ts](../cypress/e2e/catalogo/catalogo.cy.ts) | [catalogo.spec.ts](../playwright/tests/catalogo/catalogo.spec.ts) |
| CAT-04 | deve filtrar por marca com contador da sidebar, grid e API consistentes | [catalogo.cy.ts](../cypress/e2e/catalogo/catalogo.cy.ts) | [catalogo.spec.ts](../playwright/tests/catalogo/catalogo.spec.ts) |
| CAT-05 | deve exibir na home as categorias e subcategorias que existem no catálogo da API | [categorias.cy.ts](../cypress/e2e/catalogo/categorias.cy.ts) | [categorias.spec.ts](../playwright/tests/catalogo/categorias.spec.ts) |
| CAT-06 | deve manter apenas um painel de categoria aberto por vez no accordion | [categorias.cy.ts](../cypress/e2e/catalogo/categorias.cy.ts) | [categorias.spec.ts](../playwright/tests/catalogo/categorias.spec.ts) |
| CAT-07 | deve filtrar Women > Dress com o título e os mesmos produtos da API | [categorias.cy.ts](../cypress/e2e/catalogo/categorias.cy.ts) | [categorias.spec.ts](../playwright/tests/catalogo/categorias.spec.ts) |
| CAT-08 | deve filtrar Women > Tops com o título e os mesmos produtos da API | [categorias.cy.ts](../cypress/e2e/catalogo/categorias.cy.ts) | [categorias.spec.ts](../playwright/tests/catalogo/categorias.spec.ts) |
| CAT-09 | deve filtrar Women > Saree com o título e os mesmos produtos da API | [categorias.cy.ts](../cypress/e2e/catalogo/categorias.cy.ts) | [categorias.spec.ts](../playwright/tests/catalogo/categorias.spec.ts) |
| CAT-10 | deve filtrar Men > Tshirts com o título e os mesmos produtos da API | [categorias.cy.ts](../cypress/e2e/catalogo/categorias.cy.ts) | [categorias.spec.ts](../playwright/tests/catalogo/categorias.spec.ts) |
| CAT-11 | deve filtrar Men > Jeans com o título e os mesmos produtos da API | [categorias.cy.ts](../cypress/e2e/catalogo/categorias.cy.ts) | [categorias.spec.ts](../playwright/tests/catalogo/categorias.spec.ts) |
| CAT-12 | deve filtrar Kids > Dress com o título e os mesmos produtos da API | [categorias.cy.ts](../cypress/e2e/catalogo/categorias.cy.ts) | [categorias.spec.ts](../playwright/tests/catalogo/categorias.spec.ts) |
| CAT-13 | deve filtrar Kids > Tops & Shirts com o título e os mesmos produtos da API | [categorias.cy.ts](../cypress/e2e/catalogo/categorias.cy.ts) | [categorias.spec.ts](../playwright/tests/catalogo/categorias.spec.ts) |
| CAT-14 | deve exibir o título da categoria em caixa alta como na especificação (WOMEN - DRESS PRODUCTS) | [categorias.cy.ts](../cypress/e2e/catalogo/categorias.cy.ts) | [categorias.spec.ts](../playwright/tests/catalogo/categorias.spec.ts) |
| CAT-15 | deve navegar de uma categoria Women para uma Men pela sidebar da página de categoria | [categorias.cy.ts](../cypress/e2e/catalogo/categorias.cy.ts) | [categorias.spec.ts](../playwright/tests/catalogo/categorias.spec.ts) |
| CAT-16 | [BUG CONHECIDO] categoria inexistente responde 200 com título vazio em vez de 404 | [categorias.cy.ts](../cypress/e2e/catalogo/categorias.cy.ts) | [categorias.spec.ts](../playwright/tests/catalogo/categorias.spec.ts) |
| CAT-17 | deve listar na sidebar as marcas da API com contadores que somam o catálogo inteiro | [marcas.cy.ts](../cypress/e2e/catalogo/marcas.cy.ts) | [marcas.spec.ts](../playwright/tests/catalogo/marcas.spec.ts) |
| CAT-18 | deve filtrar a marca Polo com título, contador da sidebar e grid iguais à API | [marcas.cy.ts](../cypress/e2e/catalogo/marcas.cy.ts) | [marcas.spec.ts](../playwright/tests/catalogo/marcas.spec.ts) |
| CAT-19 | deve filtrar a marca H&M com título, contador da sidebar e grid iguais à API | [marcas.cy.ts](../cypress/e2e/catalogo/marcas.cy.ts) | [marcas.spec.ts](../playwright/tests/catalogo/marcas.spec.ts) |
| CAT-20 | deve filtrar a marca Madame com título, contador da sidebar e grid iguais à API | [marcas.cy.ts](../cypress/e2e/catalogo/marcas.cy.ts) | [marcas.spec.ts](../playwright/tests/catalogo/marcas.spec.ts) |
| CAT-21 | deve filtrar a marca Mast & Harbour com título, contador da sidebar e grid iguais à API | [marcas.cy.ts](../cypress/e2e/catalogo/marcas.cy.ts) | [marcas.spec.ts](../playwright/tests/catalogo/marcas.spec.ts) |
| CAT-22 | deve filtrar a marca Babyhug com título, contador da sidebar e grid iguais à API | [marcas.cy.ts](../cypress/e2e/catalogo/marcas.cy.ts) | [marcas.spec.ts](../playwright/tests/catalogo/marcas.spec.ts) |
| CAT-23 | deve filtrar a marca Allen Solly Junior com título, contador da sidebar e grid iguais à API | [marcas.cy.ts](../cypress/e2e/catalogo/marcas.cy.ts) | [marcas.spec.ts](../playwright/tests/catalogo/marcas.spec.ts) |
| CAT-24 | deve filtrar a marca Kookie Kids com título, contador da sidebar e grid iguais à API | [marcas.cy.ts](../cypress/e2e/catalogo/marcas.cy.ts) | [marcas.spec.ts](../playwright/tests/catalogo/marcas.spec.ts) |
| CAT-25 | deve filtrar a marca Biba com título, contador da sidebar e grid iguais à API | [marcas.cy.ts](../cypress/e2e/catalogo/marcas.cy.ts) | [marcas.spec.ts](../playwright/tests/catalogo/marcas.spec.ts) |
| CAT-26 | deve navegar entre marcas pela sidebar da página de marca | [marcas.cy.ts](../cypress/e2e/catalogo/marcas.cy.ts) | [marcas.spec.ts](../playwright/tests/catalogo/marcas.spec.ts) |
| CAT-27 | [BUG CONHECIDO] marca inexistente responde 200 com o nome refletido no título em vez de 404 | [marcas.cy.ts](../cypress/e2e/catalogo/marcas.cy.ts) | [marcas.spec.ts](../playwright/tests/catalogo/marcas.spec.ts) |
| CAT-28 | deve tratar o nome da marca na URL com diferença entre maiúsculas e minúsculas | [marcas.cy.ts](../cypress/e2e/catalogo/marcas.cy.ts) | [marcas.spec.ts](../playwright/tests/catalogo/marcas.spec.ts) |
| CAT-29 | deve escapar o HTML do nome de marca refletido no título | [marcas.cy.ts](../cypress/e2e/catalogo/marcas.cy.ts) | [marcas.spec.ts](../playwright/tests/catalogo/marcas.spec.ts) |
| CAT-30 | deve exibir em cada card do grid o mesmo preço do produto na API | [grid.cy.ts](../cypress/e2e/catalogo/grid.cy.ts) | [grid.spec.ts](../playwright/tests/catalogo/grid.spec.ts) |
| CAT-31 | deve carregar a imagem de todos os cards do grid | [grid.cy.ts](../cypress/e2e/catalogo/grid.cy.ts) | [grid.spec.ts](../playwright/tests/catalogo/grid.spec.ts) |
| CAT-32 | deve exibir na aba do browser o título de cada listagem (todos, categoria e marca) | [grid.cy.ts](../cypress/e2e/catalogo/grid.cy.ts) | [grid.spec.ts](../playwright/tests/catalogo/grid.spec.ts) |
| PROD-01 | deve exibir nome, categoria, preço, disponibilidade, condição e marca | [detalhe-produto.cy.ts](../cypress/e2e/catalogo/detalhe-produto.cy.ts) | [detalhe-produto.spec.ts](../playwright/tests/catalogo/detalhe-produto.spec.ts) |
| PROD-02 | deve exibir no detalhe os mesmos dados do produto na API | [detalhe-produto.cy.ts](../cypress/e2e/catalogo/detalhe-produto.cy.ts) | [detalhe-produto.spec.ts](../playwright/tests/catalogo/detalhe-produto.spec.ts) |
| PROD-03 | deve permitir alterar a quantidade do produto no detalhe | [detalhe-produto.cy.ts](../cypress/e2e/catalogo/detalhe-produto.cy.ts) | [detalhe-produto.spec.ts](../playwright/tests/catalogo/detalhe-produto.spec.ts) |
| PROD-04 | deve ter em cada card do grid um "View Product" apontando para o detalhe do próprio produto | [detalhe-avancado.cy.ts](../cypress/e2e/catalogo/detalhe-avancado.cy.ts) | [detalhe-avancado.spec.ts](../playwright/tests/catalogo/detalhe-avancado.spec.ts) |
| PROD-05 | deve abrir pelo "View Product" o detalhe do mesmo produto do card | [detalhe-avancado.cy.ts](../cypress/e2e/catalogo/detalhe-avancado.cy.ts) | [detalhe-avancado.spec.ts](../playwright/tests/catalogo/detalhe-avancado.spec.ts) |
| PROD-06 | deve carregar a imagem do produto no detalhe | [detalhe-avancado.cy.ts](../cypress/e2e/catalogo/detalhe-avancado.cy.ts) | [detalhe-avancado.spec.ts](../playwright/tests/catalogo/detalhe-avancado.spec.ts) |
| PROD-07 | deve exibir detalhe igual à API para um produto de cada subcategoria | [detalhe-avancado.cy.ts](../cypress/e2e/catalogo/detalhe-avancado.cy.ts) | [detalhe-avancado.spec.ts](../playwright/tests/catalogo/detalhe-avancado.spec.ts) |
| PROD-08 | deve exibir o título da aba e a sidebar de categorias e marcas no detalhe | [detalhe-avancado.cy.ts](../cypress/e2e/catalogo/detalhe-avancado.cy.ts) | [detalhe-avancado.spec.ts](../playwright/tests/catalogo/detalhe-avancado.spec.ts) |
| PROD-09 | [BUG CONHECIDO] produto inexistente responde 200 com a página de detalhe vazia em vez de 404 | [detalhe-avancado.cy.ts](../cypress/e2e/catalogo/detalhe-avancado.cy.ts) | [detalhe-avancado.spec.ts](../playwright/tests/catalogo/detalhe-avancado.spec.ts) |
| PROD-10 | [BUG CONHECIDO] id não numérico responde 404 com a página de debug do Django expondo as rotas | [detalhe-avancado.cy.ts](../cypress/e2e/catalogo/detalhe-avancado.cy.ts) | [detalhe-avancado.spec.ts](../playwright/tests/catalogo/detalhe-avancado.spec.ts) |
| REV-01 | deve exibir a aba "Write Your Review" com o formulário no detalhe do produto | [reviews.cy.ts](../cypress/e2e/catalogo/reviews.cy.ts) | [reviews.spec.ts](../playwright/tests/catalogo/reviews.spec.ts) |
| REV-02 | deve enviar a review com nome, e-mail e texto e exibir "Thank you for your review." | [reviews.cy.ts](../cypress/e2e/catalogo/reviews.cy.ts) | [reviews.spec.ts](../playwright/tests/catalogo/reviews.spec.ts) |
| REV-03 | deve ocultar a mensagem de sucesso e limpar o formulário após o envio | [reviews.cy.ts](../cypress/e2e/catalogo/reviews.cy.ts) | [reviews.spec.ts](../playwright/tests/catalogo/reviews.spec.ts) |
| REV-04 | deve bloquear o envio com o nome vazio | [reviews.cy.ts](../cypress/e2e/catalogo/reviews.cy.ts) | [reviews.spec.ts](../playwright/tests/catalogo/reviews.spec.ts) |
| REV-05 | deve bloquear o envio com o e-mail vazio | [reviews.cy.ts](../cypress/e2e/catalogo/reviews.cy.ts) | [reviews.spec.ts](../playwright/tests/catalogo/reviews.spec.ts) |
| REV-06 | deve bloquear o envio com o texto da review vazio | [reviews.cy.ts](../cypress/e2e/catalogo/reviews.cy.ts) | [reviews.spec.ts](../playwright/tests/catalogo/reviews.spec.ts) |
| REV-07 | deve bloquear o envio com e-mail em formato inválido | [reviews.cy.ts](../cypress/e2e/catalogo/reviews.cy.ts) | [reviews.spec.ts](../playwright/tests/catalogo/reviews.spec.ts) |
| REV-08 | deve aceitar review longa, sem limite de tamanho no campo | [reviews.cy.ts](../cypress/e2e/catalogo/reviews.cy.ts) | [reviews.spec.ts](../playwright/tests/catalogo/reviews.spec.ts) |
| REV-09 | [BUG CONHECIDO] aceita nome e review preenchidos só com espaços | [reviews.cy.ts](../cypress/e2e/catalogo/reviews.cy.ts) | [reviews.spec.ts](../playwright/tests/catalogo/reviews.spec.ts) |
| REV-10 | [BUG CONHECIDO] review não é enviada ao servidor, a confirmação é só visual | [reviews.cy.ts](../cypress/e2e/catalogo/reviews.cy.ts) | [reviews.spec.ts](../playwright/tests/catalogo/reviews.spec.ts) |

## Carrinho

| ID | Cenário | Cypress | Playwright |
|----|---------|---------|------------|
| CART-01 | deve adicionar dois produtos pelo grid e exibi-los no carrinho com nome, preço, quantidade e total | [carrinho.cy.ts](../cypress/e2e/carrinho/carrinho.cy.ts) | [carrinho.spec.ts](../playwright/tests/carrinho/carrinho.spec.ts) |
| CART-02 | deve acumular quantidade ao adicionar o mesmo produto duas vezes pelo grid | [carrinho.cy.ts](../cypress/e2e/carrinho/carrinho.cy.ts) | [carrinho.spec.ts](../playwright/tests/carrinho/carrinho.spec.ts) |
| CART-03 | deve adicionar produtos com quantidades independentes a partir da página de detalhe | [carrinho.cy.ts](../cypress/e2e/carrinho/carrinho.cy.ts) | [carrinho.spec.ts](../playwright/tests/carrinho/carrinho.spec.ts) |
| CART-04 | deve somar a quantidade ao re-adicionar um produto que já está no carrinho | [carrinho.cy.ts](../cypress/e2e/carrinho/carrinho.cy.ts) | [carrinho.spec.ts](../playwright/tests/carrinho/carrinho.spec.ts) |
| CART-05 | deve remover um item via AJAX mantendo os demais intactos | [carrinho.cy.ts](../cypress/e2e/carrinho/carrinho.cy.ts) | [carrinho.spec.ts](../playwright/tests/carrinho/carrinho.spec.ts) |
| CART-06 | deve exibir o estado de carrinho vazio após remover o último item | [carrinho.cy.ts](../cypress/e2e/carrinho/carrinho.cy.ts) | [carrinho.spec.ts](../playwright/tests/carrinho/carrinho.spec.ts) |
| CART-07 | deve mesclar o carrinho de visitante no login, esvaziar no logout e restaurar no re-login | [sessao.cy.ts](../cypress/e2e/carrinho/sessao.cy.ts) | [sessao.spec.ts](../playwright/tests/carrinho/sessao.spec.ts) |
| CART-08 | deve persistir o carrinho da conta entre sessões de browser distintas | [sessao.cy.ts](../cypress/e2e/carrinho/sessao.cy.ts) | [sessao.spec.ts](../playwright/tests/carrinho/sessao.spec.ts) |
| CART-09 | deve somar as quantidades ao logar com carrinho de visitante sobre conta que já tem itens | [sessao.cy.ts](../cypress/e2e/carrinho/sessao.cy.ts) | [sessao.spec.ts](../playwright/tests/carrinho/sessao.spec.ts) |
| CART-10 | deve exigir login no checkout de visitante mantendo o carrinho intacto | [fronteira-e-bugs.cy.ts](../cypress/e2e/carrinho/fronteira-e-bugs.cy.ts) | [fronteira-e-bugs.spec.ts](../playwright/tests/carrinho/fronteira-e-bugs.spec.ts) |
| CART-11 | [BUG CONHECIDO] servidor aceita quantidade zero e negativa no carrinho | [fronteira-e-bugs.cy.ts](../cypress/e2e/carrinho/fronteira-e-bugs.cy.ts) | [fronteira-e-bugs.spec.ts](../playwright/tests/carrinho/fronteira-e-bugs.spec.ts) |
| CART-12 | deve adicionar o produto correto a partir do carrossel recommended items | [fronteira-e-bugs.cy.ts](../cypress/e2e/carrinho/fronteira-e-bugs.cy.ts) | [fronteira-e-bugs.spec.ts](../playwright/tests/carrinho/fronteira-e-bugs.spec.ts) |
| CART-13 | deve buscar produtos, adicionar todos ao carrinho e mantê-los após o login | [busca-e-login.cy.ts](../cypress/e2e/carrinho/busca-e-login.cy.ts) | [busca-e-login.spec.ts](../playwright/tests/carrinho/busca-e-login.spec.ts) |

## Checkout

| ID | Cenário | Cypress | Playwright |
|----|---------|---------|------------|
| CHK-01 | deve registrar durante o checkout, finalizar o pedido e excluir a conta pela UI | [fluxo-completo.cy.ts](../cypress/e2e/checkout/fluxo-completo.cy.ts) | [fluxo-completo.spec.ts](../playwright/tests/checkout/fluxo-completo.spec.ts) |
| CHK-02 | deve registrar antes do checkout, finalizar o pedido e excluir a conta pela UI | [fluxo-completo.cy.ts](../cypress/e2e/checkout/fluxo-completo.cy.ts) | [fluxo-completo.spec.ts](../playwright/tests/checkout/fluxo-completo.spec.ts) |
| CHK-03 | deve logar antes do checkout, finalizar o pedido e excluir a conta pela UI | [fluxo-completo.cy.ts](../cypress/e2e/checkout/fluxo-completo.cy.ts) | [fluxo-completo.spec.ts](../playwright/tests/checkout/fluxo-completo.spec.ts) |
| CHK-04 | deve ir direto para /checkout, sem o modal de login, ao clicar em Proceed To Checkout logado | [fluxo-completo.cy.ts](../cypress/e2e/checkout/fluxo-completo.cy.ts) | [fluxo-completo.spec.ts](../playwright/tests/checkout/fluxo-completo.spec.ts) |
| CHK-05 | deve exibir a mensagem de sucesso ao submeter o pagamento | [fluxo-completo.cy.ts](../cypress/e2e/checkout/fluxo-completo.cy.ts) | [fluxo-completo.spec.ts](../playwright/tests/checkout/fluxo-completo.spec.ts) |
| CHK-06 | deve finalizar pedido com múltiplos produtos e quantidades levando o total calculado à confirmação | [fluxo-completo.cy.ts](../cypress/e2e/checkout/fluxo-completo.cy.ts) | [fluxo-completo.spec.ts](../playwright/tests/checkout/fluxo-completo.spec.ts) |
| CHK-07 | deve esvaziar o carrinho após o pedido concluído | [fluxo-completo.cy.ts](../cypress/e2e/checkout/fluxo-completo.cy.ts) | [fluxo-completo.spec.ts](../playwright/tests/checkout/fluxo-completo.spec.ts) |
| CHK-08 | deve voltar à home ainda logado ao clicar em Continue após Order Placed! | [fluxo-completo.cy.ts](../cypress/e2e/checkout/fluxo-completo.cy.ts) | [fluxo-completo.spec.ts](../playwright/tests/checkout/fluxo-completo.spec.ts) |
| CHK-09 | deve listar cada item com nome, categoria, preço, quantidade e total por linha | [revisao-pedido.cy.ts](../cypress/e2e/checkout/revisao-pedido.cy.ts) | [revisao-pedido.spec.ts](../playwright/tests/checkout/revisao-pedido.spec.ts) |
| CHK-10 | deve exibir Total Amount igual à soma dos totais por linha | [revisao-pedido.cy.ts](../cypress/e2e/checkout/revisao-pedido.cy.ts) | [revisao-pedido.spec.ts](../playwright/tests/checkout/revisao-pedido.spec.ts) |
| CHK-11 | deve refletir na revisão a remoção de item feita no carrinho | [revisao-pedido.cy.ts](../cypress/e2e/checkout/revisao-pedido.cy.ts) | [revisao-pedido.spec.ts](../playwright/tests/checkout/revisao-pedido.spec.ts) |
| CHK-12 | [BUG CONHECIDO] comentário do pedido é descartado e não chega ao servidor | [revisao-pedido.cy.ts](../cypress/e2e/checkout/revisao-pedido.cy.ts) | [revisao-pedido.spec.ts](../playwright/tests/checkout/revisao-pedido.spec.ts) |
| CHK-13 | deve exibir o endereço de entrega igual aos dados do cadastro feito pela UI | [enderecos.cy.ts](../cypress/e2e/checkout/enderecos.cy.ts) | [enderecos.spec.ts](../playwright/tests/checkout/enderecos.spec.ts) |
| CHK-14 | deve exibir o endereço de cobrança idêntico ao de entrega e ao cadastro | [enderecos.cy.ts](../cypress/e2e/checkout/enderecos.cy.ts) | [enderecos.spec.ts](../playwright/tests/checkout/enderecos.spec.ts) |
| CHK-15 | deve refletir no checkout o endereço atualizado depois do login | [enderecos.cy.ts](../cypress/e2e/checkout/enderecos.cy.ts) | [enderecos.spec.ts](../playwright/tests/checkout/enderecos.spec.ts) |
| CHK-16 | deve manter vazias as linhas de empresa e complemento de cadastro sem esses dados | [enderecos.cy.ts](../cypress/e2e/checkout/enderecos.cy.ts) | [enderecos.spec.ts](../playwright/tests/checkout/enderecos.spec.ts) |
| CHK-17 | deve bloquear o pagamento sem o nome no cartão (validação HTML5) | [pagamento.cy.ts](../cypress/e2e/checkout/pagamento.cy.ts) | [pagamento.spec.ts](../playwright/tests/checkout/pagamento.spec.ts) |
| CHK-18 | deve bloquear o pagamento sem o número do cartão (validação HTML5) | [pagamento.cy.ts](../cypress/e2e/checkout/pagamento.cy.ts) | [pagamento.spec.ts](../playwright/tests/checkout/pagamento.spec.ts) |
| CHK-19 | deve bloquear o pagamento sem o CVC (validação HTML5) | [pagamento.cy.ts](../cypress/e2e/checkout/pagamento.cy.ts) | [pagamento.spec.ts](../playwright/tests/checkout/pagamento.spec.ts) |
| CHK-20 | deve bloquear o pagamento sem o mês de expiração (validação HTML5) | [pagamento.cy.ts](../cypress/e2e/checkout/pagamento.cy.ts) | [pagamento.spec.ts](../playwright/tests/checkout/pagamento.spec.ts) |
| CHK-21 | deve bloquear o pagamento sem o ano de expiração (validação HTML5) | [pagamento.cy.ts](../cypress/e2e/checkout/pagamento.cy.ts) | [pagamento.spec.ts](../playwright/tests/checkout/pagamento.spec.ts) |
| CHK-22 | [BUG CONHECIDO] servidor aceita dados de cartão inválidos e confirma o pedido | [pagamento.cy.ts](../cypress/e2e/checkout/pagamento.cy.ts) | [pagamento.spec.ts](../playwright/tests/checkout/pagamento.spec.ts) |
| CHK-23 | [BUG CONHECIDO] campos de pagamento preenchidos só com espaços confirmam o pedido | [pagamento.cy.ts](../cypress/e2e/checkout/pagamento.cy.ts) | [pagamento.spec.ts](../playwright/tests/checkout/pagamento.spec.ts) |
| CHK-24 | deve baixar a fatura após o pedido com o nome do cliente e o total | [fatura.cy.ts](../cypress/e2e/checkout/fatura.cy.ts) | [fatura.spec.ts](../playwright/tests/checkout/fatura.spec.ts) |
| CHK-25 | [BUG CONHECIDO] fatura é emitida com qualquer valor informado na URL | [fatura.cy.ts](../cypress/e2e/checkout/fatura.cy.ts) | [fatura.spec.ts](../playwright/tests/checkout/fatura.spec.ts) |
| CHK-26 | [BUG CONHECIDO] visitante baixa fatura sem nome de cliente | [fatura.cy.ts](../cypress/e2e/checkout/fatura.cy.ts) | [fatura.spec.ts](../playwright/tests/checkout/fatura.spec.ts) |
| CHK-27 | [BUG CONHECIDO] visitante acessa /checkout direto e vê endereço vazio e total Rs. 0 | [acesso-e-bugs.cy.ts](../cypress/e2e/checkout/acesso-e-bugs.cy.ts) | [acesso-e-bugs.spec.ts](../playwright/tests/checkout/acesso-e-bugs.spec.ts) |
| CHK-28 | [BUG CONHECIDO] visitante confirma pedido em /payment com total 0 e o carrinho continua cheio | [acesso-e-bugs.cy.ts](../cypress/e2e/checkout/acesso-e-bugs.cy.ts) | [acesso-e-bugs.spec.ts](../playwright/tests/checkout/acesso-e-bugs.spec.ts) |
| CHK-29 | [BUG CONHECIDO] usuário logado com carrinho vazio finaliza pedido de Rs. 0 | [acesso-e-bugs.cy.ts](../cypress/e2e/checkout/acesso-e-bugs.cy.ts) | [acesso-e-bugs.spec.ts](../playwright/tests/checkout/acesso-e-bugs.spec.ts) |
| CHK-30 | [BUG CONHECIDO] /payment_done/<valor> acessado direto exibe Order Placed! sem pagamento | [acesso-e-bugs.cy.ts](../cypress/e2e/checkout/acesso-e-bugs.cy.ts) | [acesso-e-bugs.spec.ts](../playwright/tests/checkout/acesso-e-bugs.spec.ts) |

## Contato e inscrição

| ID | Cenário | Cypress | Playwright |
|----|---------|---------|------------|
| CTT-01 | deve enviar o formulário completo com anexo, confirmar o dialog e voltar à home pelo botão Home | [contact-us.cy.ts](../cypress/e2e/contato/contact-us.cy.ts) | [contact-us.spec.ts](../playwright/tests/contato/contact-us.spec.ts) |
| CTT-02 | deve abrir o Contact Us pela navbar com o link destacado e o formulário visível | [contact-us.cy.ts](../cypress/e2e/contato/contact-us.cy.ts) | [contact-us.spec.ts](../playwright/tests/contato/contact-us.spec.ts) |
| CTT-03 | deve exibir o bloco Feedback For Us com o e-mail de contato decodificado | [contact-us.cy.ts](../cypress/e2e/contato/contact-us.cy.ts) | [contact-us.spec.ts](../playwright/tests/contato/contact-us.spec.ts) |
| CTT-04 | deve enviar o formulário sem anexo | [contact-us.cy.ts](../cypress/e2e/contato/contact-us.cy.ts) | [contact-us.spec.ts](../playwright/tests/contato/contact-us.spec.ts) |
| CTT-05 | [BUG CONHECIDO] aceita o envio só com e-mail, sem nome, assunto nem mensagem | [contact-us.cy.ts](../cypress/e2e/contato/contact-us.cy.ts) | [contact-us.spec.ts](../playwright/tests/contato/contact-us.spec.ts) |
| CTT-06 | deve bloquear o envio com e-mail vazio sem exibir o dialog de confirmação | [contact-us.cy.ts](../cypress/e2e/contato/contact-us.cy.ts) | [contact-us.spec.ts](../playwright/tests/contato/contact-us.spec.ts) |
| CTT-07 | deve bloquear o envio com e-mail em formato inválido sem exibir o dialog de confirmação | [contact-us.cy.ts](../cypress/e2e/contato/contact-us.cy.ts) | [contact-us.spec.ts](../playwright/tests/contato/contact-us.spec.ts) |
| CTT-08 | deve aceitar e-mail sem TLD, que é válido pela regra HTML5 | [contact-us.cy.ts](../cypress/e2e/contato/contact-us.cy.ts) | [contact-us.spec.ts](../playwright/tests/contato/contact-us.spec.ts) |
| CTT-09 | deve manter o formulário e os dados preenchidos ao cancelar o dialog de confirmação | [contact-us.cy.ts](../cypress/e2e/contato/contact-us.cy.ts) | [contact-us.spec.ts](../playwright/tests/contato/contact-us.spec.ts) |
| CTT-10 | deve disparar o envio ao pressionar Enter em um campo de texto | [contact-us.cy.ts](../cypress/e2e/contato/contact-us.cy.ts) | [contact-us.spec.ts](../playwright/tests/contato/contact-us.spec.ts) |
| CTT-11 | [BUG CONHECIDO] não envia os dados nem o anexo ao servidor apesar da mensagem de sucesso | [contact-us.cy.ts](../cypress/e2e/contato/contact-us.cy.ts) | [contact-us.spec.ts](../playwright/tests/contato/contact-us.spec.ts) |
| CTT-12 | deve voltar ao formulário sem mensagem de sucesso ao recarregar após o envio, sem guardar os dados | [contact-us.cy.ts](../cypress/e2e/contato/contact-us.cy.ts) | [contact-us.spec.ts](../playwright/tests/contato/contact-us.spec.ts) |
| CTT-13 | deve bloquear o envio com e-mail só de espaços sem exibir o dialog de confirmação | [contact-us.cy.ts](../cypress/e2e/contato/contact-us.cy.ts) | [contact-us.spec.ts](../playwright/tests/contato/contact-us.spec.ts) |
| CTT-14 | deve aceitar anexo binário com extensão incomum, já que o campo não restringe tipo | [contact-us.cy.ts](../cypress/e2e/contato/contact-us.cy.ts) | [contact-us.spec.ts](../playwright/tests/contato/contact-us.spec.ts) |
| CTT-15 | deve permitir trocar e remover o anexo antes de enviar | [contact-us.cy.ts](../cypress/e2e/contato/contact-us.cy.ts) | [contact-us.spec.ts](../playwright/tests/contato/contact-us.spec.ts) |
| CTT-16 | deve rejeitar com 403 o POST direto ao /contact_us sem o token CSRF | [contact-us.cy.ts](../cypress/e2e/contato/contact-us.cy.ts) | [contact-us.spec.ts](../playwright/tests/contato/contact-us.spec.ts) |
| CTT-17 | [BUG CONHECIDO] responde ao POST direto válido só re-renderizando o formulário, sem confirmar o recebimento | [contact-us.cy.ts](../cypress/e2e/contato/contact-us.cy.ts) | [contact-us.spec.ts](../playwright/tests/contato/contact-us.spec.ts) |
| CTT-18 | deve enviar sem interpretar HTML e script digitados nos campos | [contact-us.cy.ts](../cypress/e2e/contato/contact-us.cy.ts) | [contact-us.spec.ts](../playwright/tests/contato/contact-us.spec.ts) |
| CTT-19 | deve exibir e enviar o formulário em viewport mobile de 375 px | [contact-us.cy.ts](../cypress/e2e/contato/contact-us.cy.ts) | [contact-us.spec.ts](../playwright/tests/contato/contact-us.spec.ts) |
| SUB-01 | deve inscrever pelo rodapé da home exibindo SUBSCRIPTION e a mensagem de sucesso | [inscricao.cy.ts](../cypress/e2e/contato/inscricao.cy.ts) | [inscricao.spec.ts](../playwright/tests/contato/inscricao.spec.ts) |
| SUB-02 | deve inscrever pelo rodapé do carrinho acessado pela navbar | [inscricao.cy.ts](../cypress/e2e/contato/inscricao.cy.ts) | [inscricao.spec.ts](../playwright/tests/contato/inscricao.spec.ts) |
| SUB-03 | deve inscrever pelo rodapé da página lista de produtos | [inscricao.cy.ts](../cypress/e2e/contato/inscricao.cy.ts) | [inscricao.spec.ts](../playwright/tests/contato/inscricao.spec.ts) |
| SUB-04 | deve inscrever pelo rodapé da página detalhe de produto | [inscricao.cy.ts](../cypress/e2e/contato/inscricao.cy.ts) | [inscricao.spec.ts](../playwright/tests/contato/inscricao.spec.ts) |
| SUB-05 | deve inscrever pelo rodapé da página login/cadastro | [inscricao.cy.ts](../cypress/e2e/contato/inscricao.cy.ts) | [inscricao.spec.ts](../playwright/tests/contato/inscricao.spec.ts) |
| SUB-06 | deve inscrever pelo rodapé da página Contact Us | [inscricao.cy.ts](../cypress/e2e/contato/inscricao.cy.ts) | [inscricao.spec.ts](../playwright/tests/contato/inscricao.spec.ts) |
| SUB-07 | deve inscrever pelo rodapé da página Test Cases | [inscricao.cy.ts](../cypress/e2e/contato/inscricao.cy.ts) | [inscricao.spec.ts](../playwright/tests/contato/inscricao.spec.ts) |
| SUB-08 | deve inscrever pelo rodapé da página resultado de busca | [inscricao.cy.ts](../cypress/e2e/contato/inscricao.cy.ts) | [inscricao.spec.ts](../playwright/tests/contato/inscricao.spec.ts) |
| SUB-09 | deve bloquear a inscrição com e-mail vazio | [inscricao.cy.ts](../cypress/e2e/contato/inscricao.cy.ts) | [inscricao.spec.ts](../playwright/tests/contato/inscricao.spec.ts) |
| SUB-10 | deve bloquear a inscrição com e-mail em formato inválido | [inscricao.cy.ts](../cypress/e2e/contato/inscricao.cy.ts) | [inscricao.spec.ts](../playwright/tests/contato/inscricao.spec.ts) |
| SUB-11 | deve aceitar e-mail sem TLD, que é válido pela regra HTML5 | [inscricao.cy.ts](../cypress/e2e/contato/inscricao.cy.ts) | [inscricao.spec.ts](../playwright/tests/contato/inscricao.spec.ts) |
| SUB-12 | deve aceitar e-mail com espaços nas pontas removendo-os do valor | [inscricao.cy.ts](../cypress/e2e/contato/inscricao.cy.ts) | [inscricao.spec.ts](../playwright/tests/contato/inscricao.spec.ts) |
| SUB-13 | deve inscrever ao pressionar Enter no campo de e-mail | [inscricao.cy.ts](../cypress/e2e/contato/inscricao.cy.ts) | [inscricao.spec.ts](../playwright/tests/contato/inscricao.spec.ts) |
| SUB-14 | deve esconder a mensagem de sucesso e limpar o campo cerca de 1,5 s após a inscrição | [inscricao.cy.ts](../cypress/e2e/contato/inscricao.cy.ts) | [inscricao.spec.ts](../playwright/tests/contato/inscricao.spec.ts) |
| SUB-15 | [BUG CONHECIDO] não envia a inscrição ao servidor apesar da mensagem de sucesso | [inscricao.cy.ts](../cypress/e2e/contato/inscricao.cy.ts) | [inscricao.spec.ts](../playwright/tests/contato/inscricao.spec.ts) |
| SUB-16 | [BUG CONHECIDO] exibe a mensagem do Contact Us ao inscrever após enviar o formulário de contato | [inscricao.cy.ts](../cypress/e2e/contato/inscricao.cy.ts) | [inscricao.spec.ts](../playwright/tests/contato/inscricao.spec.ts) |
| SUB-17 | deve inscrever pelo rodapé da página categoria | [inscricao.cy.ts](../cypress/e2e/contato/inscricao.cy.ts) | [inscricao.spec.ts](../playwright/tests/contato/inscricao.spec.ts) |
| SUB-18 | deve inscrever pelo rodapé da página marca | [inscricao.cy.ts](../cypress/e2e/contato/inscricao.cy.ts) | [inscricao.spec.ts](../playwright/tests/contato/inscricao.spec.ts) |
| SUB-19 | [BUG CONHECIDO] apaga o e-mail digitado logo após uma inscrição, pelo timer da inscrição anterior | [inscricao.cy.ts](../cypress/e2e/contato/inscricao.cy.ts) | [inscricao.spec.ts](../playwright/tests/contato/inscricao.spec.ts) |
| SUB-20 | [BUG CONHECIDO] esconde antes de 1,5 s a mensagem de uma segunda inscrição feita logo após a primeira | [inscricao.cy.ts](../cypress/e2e/contato/inscricao.cy.ts) | [inscricao.spec.ts](../playwright/tests/contato/inscricao.spec.ts) |
| SUB-21 | deve inscrever pelo rodapé em viewport mobile de 375 px | [inscricao.cy.ts](../cypress/e2e/contato/inscricao.cy.ts) | [inscricao.spec.ts](../playwright/tests/contato/inscricao.spec.ts) |

## Navegação

| ID | Cenário | Cypress | Playwright |
|----|---------|---------|------------|
| NAV-01 | deve carregar a home com o título da aba, o logo e o item Home ativo na navbar | [home.cy.ts](../cypress/e2e/navegacao/home.cy.ts) | [home.spec.ts](../playwright/tests/navegacao/home.spec.ts) |
| NAV-02 | deve exibir as seções principais da home: slider, Category, Brands, Features Items e recommended items | [home.cy.ts](../cypress/e2e/navegacao/home.cy.ts) | [home.spec.ts](../playwright/tests/navegacao/home.spec.ts) |
| NAV-03 | deve exibir em Features Items da home os mesmos produtos retornados pela API | [home.cy.ts](../cypress/e2e/navegacao/home.cy.ts) | [home.spec.ts](../playwright/tests/navegacao/home.spec.ts) |
| NAV-04 | deve abrir a página Test Cases pelo botão do slider | [home.cy.ts](../cypress/e2e/navegacao/home.cy.ts) | [home.spec.ts](../playwright/tests/navegacao/home.spec.ts) |
| NAV-05 | deve abrir a página API Testing pelo botão 'APIs list for practice' do slider | [home.cy.ts](../cypress/e2e/navegacao/home.cy.ts) | [home.spec.ts](../playwright/tests/navegacao/home.spec.ts) |
| NAV-06 | deve abrir o detalhe do produto pelo link View Product de um card da home | [home.cy.ts](../cypress/e2e/navegacao/home.cy.ts) | [home.spec.ts](../playwright/tests/navegacao/home.spec.ts) |
| NAV-07 | deve exibir o rodapé com Subscription e o copyright | [home.cy.ts](../cypress/e2e/navegacao/home.cy.ts) | [home.spec.ts](../playwright/tests/navegacao/home.spec.ts) |
| NAV-08 | deve avançar o slider principal automaticamente | [carrossel.cy.ts](../cypress/e2e/navegacao/carrossel.cy.ts) | [carrossel.spec.ts](../playwright/tests/navegacao/carrossel.spec.ts) |
| NAV-09 | deve exibir o slide escolhido ao clicar nos indicadores do slider | [carrossel.cy.ts](../cypress/e2e/navegacao/carrossel.cy.ts) | [carrossel.spec.ts](../playwright/tests/navegacao/carrossel.spec.ts) |
| NAV-10 | deve avançar e voltar o slider pelas setas com retorno circular | [carrossel.cy.ts](../cypress/e2e/navegacao/carrossel.cy.ts) | [carrossel.spec.ts](../playwright/tests/navegacao/carrossel.spec.ts) |
| NAV-11 | deve alternar os produtos do carrossel recommended items pelas setas | [carrossel.cy.ts](../cypress/e2e/navegacao/carrossel.cy.ts) | [carrossel.spec.ts](../playwright/tests/navegacao/carrossel.spec.ts) |
| NAV-12 | [BUG CONHECIDO] card do produto 3 em recommended items exibe o preço no lugar do nome | [carrossel.cy.ts](../cypress/e2e/navegacao/carrossel.cy.ts) | [carrossel.spec.ts](../playwright/tests/navegacao/carrossel.spec.ts) |
| NAV-13 | deve iniciar o accordion da home recolhido e apontar cada subcategoria para /category_products/<id> | [sidebar.cy.ts](../cypress/e2e/navegacao/sidebar.cy.ts) | [sidebar.spec.ts](../playwright/tests/navegacao/sidebar.spec.ts) |
| NAV-14 | deve recolher e reabrir o painel de categoria ao clicar de novo no seu cabeçalho | [sidebar.cy.ts](../cypress/e2e/navegacao/sidebar.cy.ts) | [sidebar.spec.ts](../playwright/tests/navegacao/sidebar.spec.ts) |
| NAV-15 | deve apontar cada marca da sidebar da home para /brand_products/<marca> na ordem da API | [sidebar.cy.ts](../cypress/e2e/navegacao/sidebar.cy.ts) | [sidebar.spec.ts](../playwright/tests/navegacao/sidebar.spec.ts) |
| NAV-16 | deve abrir 'Products' pela navbar na rota /products e marcá-lo como ativo | [navbar.cy.ts](../cypress/e2e/navegacao/navbar.cy.ts) | [navbar.spec.ts](../playwright/tests/navegacao/navbar.spec.ts) |
| NAV-17 | deve abrir 'Cart' pela navbar na rota /view_cart e marcá-lo como ativo | [navbar.cy.ts](../cypress/e2e/navegacao/navbar.cy.ts) | [navbar.spec.ts](../playwright/tests/navegacao/navbar.spec.ts) |
| NAV-18 | deve abrir 'Signup / Login' pela navbar na rota /login e marcá-lo como ativo | [navbar.cy.ts](../cypress/e2e/navegacao/navbar.cy.ts) | [navbar.spec.ts](../playwright/tests/navegacao/navbar.spec.ts) |
| NAV-19 | deve abrir 'Test Cases' pela navbar na rota /test_cases e marcá-lo como ativo | [navbar.cy.ts](../cypress/e2e/navegacao/navbar.cy.ts) | [navbar.spec.ts](../playwright/tests/navegacao/navbar.spec.ts) |
| NAV-20 | deve abrir 'API Testing' pela navbar na rota /api_list e marcá-lo como ativo | [navbar.cy.ts](../cypress/e2e/navegacao/navbar.cy.ts) | [navbar.spec.ts](../playwright/tests/navegacao/navbar.spec.ts) |
| NAV-21 | deve abrir 'Contact us' pela navbar na rota /contact_us e marcá-lo como ativo | [navbar.cy.ts](../cypress/e2e/navegacao/navbar.cy.ts) | [navbar.spec.ts](../playwright/tests/navegacao/navbar.spec.ts) |
| NAV-22 | deve abrir 'Home' pela navbar na rota / e marcá-lo como ativo | [navbar.cy.ts](../cypress/e2e/navegacao/navbar.cy.ts) | [navbar.spec.ts](../playwright/tests/navegacao/navbar.spec.ts) |
| NAV-23 | deve exibir a mesma navbar e o mesmo rodapé em todas as páginas principais | [navbar.cy.ts](../cypress/e2e/navegacao/navbar.cy.ts) | [navbar.spec.ts](../playwright/tests/navegacao/navbar.spec.ts) |
| NAV-24 | deve voltar à home ao clicar no logo a partir de outra página | [navbar.cy.ts](../cypress/e2e/navegacao/navbar.cy.ts) | [navbar.spec.ts](../playwright/tests/navegacao/navbar.spec.ts) |
| NAV-25 | deve apontar Video Tutorials para o canal externo do YouTube | [navbar.cy.ts](../cypress/e2e/navegacao/navbar.cy.ts) | [navbar.spec.ts](../playwright/tests/navegacao/navbar.spec.ts) |
| NAV-26 | deve preservar rota e item ativo ao voltar e avançar no histórico do browser | [navbar.cy.ts](../cypress/e2e/navegacao/navbar.cy.ts) | [navbar.spec.ts](../playwright/tests/navegacao/navbar.spec.ts) |
| NAV-27 | deve exibir 'Logged in as <nome>', Logout e Delete Account na navbar quando logado | [navbar.cy.ts](../cypress/e2e/navegacao/navbar.cy.ts) | [navbar.spec.ts](../playwright/tests/navegacao/navbar.spec.ts) |
| NAV-28 | deve manter o estado logado na navbar ao navegar entre páginas | [navbar.cy.ts](../cypress/e2e/navegacao/navbar.cy.ts) | [navbar.spec.ts](../playwright/tests/navegacao/navbar.spec.ts) |
| NAV-29 | deve abrir a página Test Cases pela navbar e listar os 26 casos de teste oficiais (TC7) | [paginas-estaticas.cy.ts](../cypress/e2e/navegacao/paginas-estaticas.cy.ts) | [paginas-estaticas.spec.ts](../playwright/tests/navegacao/paginas-estaticas.spec.ts) |
| NAV-30 | deve expandir um caso de teste no accordion e exibir seus passos | [paginas-estaticas.cy.ts](../cypress/e2e/navegacao/paginas-estaticas.cy.ts) | [paginas-estaticas.spec.ts](../playwright/tests/navegacao/paginas-estaticas.spec.ts) |
| NAV-31 | deve listar na página API Testing os 14 endpoints com URL, método e código documentados | [paginas-estaticas.cy.ts](../cypress/e2e/navegacao/paginas-estaticas.cy.ts) | [paginas-estaticas.spec.ts](../playwright/tests/navegacao/paginas-estaticas.spec.ts) |
| NAV-32 | deve expandir um endpoint em API Testing e exibir seus detalhes | [paginas-estaticas.cy.ts](../cypress/e2e/navegacao/paginas-estaticas.cy.ts) | [paginas-estaticas.spec.ts](../playwright/tests/navegacao/paginas-estaticas.spec.ts) |
| NAV-33 | [BUG CONHECIDO] aba do carrinho exibe o título 'Checkout' | [paginas-estaticas.cy.ts](../cypress/e2e/navegacao/paginas-estaticas.cy.ts) | [paginas-estaticas.spec.ts](../playwright/tests/navegacao/paginas-estaticas.spec.ts) |
| NAV-34 | deve rolar até o rodapé e voltar ao topo pela seta scrollUp (TC25) | [scroll.cy.ts](../cypress/e2e/navegacao/scroll.cy.ts) | [scroll.spec.ts](../playwright/tests/navegacao/scroll.spec.ts) |
| NAV-35 | deve rolar até o rodapé e voltar ao topo manualmente, sem a seta (TC26) | [scroll.cy.ts](../cypress/e2e/navegacao/scroll.cy.ts) | [scroll.spec.ts](../playwright/tests/navegacao/scroll.spec.ts) |
| NAV-36 | deve manter a seta scrollUp oculta no topo e escondê-la ao voltar ao topo | [scroll.cy.ts](../cypress/e2e/navegacao/scroll.cy.ts) | [scroll.spec.ts](../playwright/tests/navegacao/scroll.spec.ts) |
| NAV-37 | deve redirecionar rota inexistente de um segmento para a home | [rotas.cy.ts](../cypress/e2e/navegacao/rotas.cy.ts) | [rotas.spec.ts](../playwright/tests/navegacao/rotas.spec.ts) |
| NAV-38 | [BUG CONHECIDO] rota inexistente com subcaminho expõe a página de debug do Django com as rotas internas | [rotas.cy.ts](../cypress/e2e/navegacao/rotas.cy.ts) | [rotas.spec.ts](../playwright/tests/navegacao/rotas.spec.ts) |
| NAV-39 | deve responder 404 para rotas conhecidas acessadas com barra final | [rotas.cy.ts](../cypress/e2e/navegacao/rotas.cy.ts) | [rotas.spec.ts](../playwright/tests/navegacao/rotas.spec.ts) |
| NAV-40 | [BUG CONHECIDO] /home exibe a página 'Coming Soon' da hospedagem em vez da home da loja | [rotas.cy.ts](../cypress/e2e/navegacao/rotas.cy.ts) | [rotas.spec.ts](../playwright/tests/navegacao/rotas.spec.ts) |
| NAV-41 | deve exibir todos os itens da navbar, sem menu hamburger, em viewport mobile | [responsivo.cy.ts](../cypress/e2e/navegacao/responsivo.cy.ts) | [responsivo.spec.ts](../playwright/tests/navegacao/responsivo.spec.ts) |
| NAV-42 | deve ocultar as setas do slider em viewport mobile mantendo os indicadores | [responsivo.cy.ts](../cypress/e2e/navegacao/responsivo.cy.ts) | [responsivo.spec.ts](../playwright/tests/navegacao/responsivo.spec.ts) |
| NAV-43 | deve empilhar a sidebar acima dos produtos sem rolagem horizontal em viewport mobile | [responsivo.cy.ts](../cypress/e2e/navegacao/responsivo.cy.ts) | [responsivo.spec.ts](../playwright/tests/navegacao/responsivo.spec.ts) |
| NAV-44 | deve pausar o slider principal com o ponteiro sobre ele e retomar o auto-play ao sair | [carrossel.cy.ts](../cypress/e2e/navegacao/carrossel.cy.ts) | [carrossel.spec.ts](../playwright/tests/navegacao/carrossel.spec.ts) |

## API

| ID | Cenário | Cypress | Playwright |
|----|---------|---------|------------|
| API-01 | deve listar todos os produtos com responseCode 200 no GET productsList | [produtos.cy.ts](../cypress/e2e/api/produtos.cy.ts) | [produtos.spec.ts](../playwright/tests/api/produtos.spec.ts) |
| API-02 | deve devolver cada produto com o esquema esperado (campos e tipos) | [produtos.cy.ts](../cypress/e2e/api/produtos.cy.ts) | [produtos.spec.ts](../playwright/tests/api/produtos.spec.ts) |
| API-03 | deve identificar cada produto por um id inteiro positivo e único | [produtos.cy.ts](../cypress/e2e/api/produtos.cy.ts) | [produtos.spec.ts](../playwright/tests/api/produtos.spec.ts) |
| API-04 | deve recusar POST no productsList com responseCode 405 | [produtos.cy.ts](../cypress/e2e/api/produtos.cy.ts) | [produtos.spec.ts](../playwright/tests/api/produtos.spec.ts) |
| API-05 | deve listar as marcas com responseCode 200 e o esquema esperado no GET brandsList | [produtos.cy.ts](../cypress/e2e/api/produtos.cy.ts) | [produtos.spec.ts](../playwright/tests/api/produtos.spec.ts) |
| API-06 | deve recusar PUT no brandsList com responseCode 405 | [produtos.cy.ts](../cypress/e2e/api/produtos.cy.ts) | [produtos.spec.ts](../playwright/tests/api/produtos.spec.ts) |
| API-07 | deve ter exatamente as mesmas marcas em productsList e brandsList | [produtos.cy.ts](../cypress/e2e/api/produtos.cy.ts) | [produtos.spec.ts](../playwright/tests/api/produtos.spec.ts) |
| API-08 | [BUG CONHECIDO] brandsList repete marcas: um registro por produto em vez de um por marca | [produtos.cy.ts](../cypress/e2e/api/produtos.cy.ts) | [produtos.spec.ts](../playwright/tests/api/produtos.spec.ts) |
| API-09 | deve buscar produtos por termo com responseCode 200 no POST searchProduct | [busca.cy.ts](../cypress/e2e/api/busca.cy.ts) | [busca.spec.ts](../playwright/tests/api/busca.spec.ts) |
| API-10 | deve retornar responseCode 400 no searchProduct sem o parâmetro search_product | [busca.cy.ts](../cypress/e2e/api/busca.cy.ts) | [busca.spec.ts](../playwright/tests/api/busca.spec.ts) |
| API-11 | deve devolver resultados contidos em productsList com os mesmos dados de cada produto | [busca.cy.ts](../cypress/e2e/api/busca.cy.ts) | [busca.spec.ts](../playwright/tests/api/busca.spec.ts) |
| API-12 | deve buscar sem diferenciar maiúsculas de minúsculas | [busca.cy.ts](../cypress/e2e/api/busca.cy.ts) | [busca.spec.ts](../playwright/tests/api/busca.spec.ts) |
| API-13 | deve casar o termo no nome ou na categoria, nunca na marca nem no tipo de usuário | [busca.cy.ts](../cypress/e2e/api/busca.cy.ts) | [busca.spec.ts](../playwright/tests/api/busca.spec.ts) |
| API-14 | deve retornar lista vazia com responseCode 200 para termo sem resultados | [busca.cy.ts](../cypress/e2e/api/busca.cy.ts) | [busca.spec.ts](../playwright/tests/api/busca.spec.ts) |
| API-15 | deve devolver o catálogo completo quando search_product é enviado vazio | [busca.cy.ts](../cypress/e2e/api/busca.cy.ts) | [busca.spec.ts](../playwright/tests/api/busca.spec.ts) |
| API-16 | deve tratar curingas e caracteres especiais como texto literal, sem erro | [busca.cy.ts](../cypress/e2e/api/busca.cy.ts) | [busca.spec.ts](../playwright/tests/api/busca.spec.ts) |
| API-17 | deve usar o termo literalmente, sem remover espaços das bordas | [busca.cy.ts](../cypress/e2e/api/busca.cy.ts) | [busca.spec.ts](../playwright/tests/api/busca.spec.ts) |
| API-18 | deve aceitar só form-urlencoded: corpo JSON é tratado como parâmetro ausente | [busca.cy.ts](../cypress/e2e/api/busca.cy.ts) | [busca.spec.ts](../playwright/tests/api/busca.spec.ts) |
| API-19 | deve validar credenciais existentes com responseCode 200 no POST verifyLogin | [login.cy.ts](../cypress/e2e/api/login.cy.ts) | [login.spec.ts](../playwright/tests/api/login.spec.ts) |
| API-20 | deve retornar responseCode 400 no verifyLogin sem o parâmetro email | [login.cy.ts](../cypress/e2e/api/login.cy.ts) | [login.spec.ts](../playwright/tests/api/login.spec.ts) |
| API-21 | deve retornar responseCode 400 no verifyLogin sem o parâmetro password | [login.cy.ts](../cypress/e2e/api/login.cy.ts) | [login.spec.ts](../playwright/tests/api/login.spec.ts) |
| API-22 | deve recusar DELETE no verifyLogin com responseCode 405 | [login.cy.ts](../cypress/e2e/api/login.cy.ts) | [login.spec.ts](../playwright/tests/api/login.spec.ts) |
| API-23 | deve retornar responseCode 404 no verifyLogin com credenciais inexistentes | [login.cy.ts](../cypress/e2e/api/login.cy.ts) | [login.spec.ts](../playwright/tests/api/login.spec.ts) |
| API-24 | deve retornar responseCode 404 no verifyLogin com senha errada de conta existente | [login.cy.ts](../cypress/e2e/api/login.cy.ts) | [login.spec.ts](../playwright/tests/api/login.spec.ts) |
| API-25 | deve diferenciar maiúsculas de minúsculas no e-mail e na senha do verifyLogin | [login.cy.ts](../cypress/e2e/api/login.cy.ts) | [login.spec.ts](../playwright/tests/api/login.spec.ts) |
| API-26 | deve criar conta com todos os campos (responseCode 201) e persistir cada um deles | [cadastro.cy.ts](../cypress/e2e/api/cadastro.cy.ts) | [cadastro.spec.ts](../playwright/tests/api/cadastro.spec.ts) |
| API-27 | deve criar conta só com os campos obrigatórios, gravando os opcionais vazios | [cadastro.cy.ts](../cypress/e2e/api/cadastro.cy.ts) | [cadastro.spec.ts](../playwright/tests/api/cadastro.spec.ts) |
| API-28 | deve rejeitar com responseCode 400 o cadastro sem cada campo obrigatório | [cadastro.cy.ts](../cypress/e2e/api/cadastro.cy.ts) | [cadastro.spec.ts](../playwright/tests/api/cadastro.spec.ts) |
| API-29 | deve retornar responseCode 400 ao cadastrar e-mail já existente sem alterar a conta original | [cadastro.cy.ts](../cypress/e2e/api/cadastro.cy.ts) | [cadastro.spec.ts](../playwright/tests/api/cadastro.spec.ts) |
| API-30 | [BUG CONHECIDO] createAccount aceita e-mail em formato inválido | [cadastro.cy.ts](../cypress/e2e/api/cadastro.cy.ts) | [cadastro.spec.ts](../playwright/tests/api/cadastro.spec.ts) |
| API-31 | [BUG CONHECIDO] createAccount aceita nome e senha vazios e o login com senha vazia é válido | [cadastro.cy.ts](../cypress/e2e/api/cadastro.cy.ts) | [cadastro.spec.ts](../playwright/tests/api/cadastro.spec.ts) |
| API-32 | [BUG CONHECIDO] createAccount permite duplicar a conta variando maiúsculas no e-mail | [cadastro.cy.ts](../cypress/e2e/api/cadastro.cy.ts) | [cadastro.spec.ts](../playwright/tests/api/cadastro.spec.ts) |
| API-33 | deve devolver os detalhes do usuário por e-mail com esquema completo e sem expor credenciais | [gestao-conta.cy.ts](../cypress/e2e/api/gestao-conta.cy.ts) | [gestao-conta.spec.ts](../playwright/tests/api/gestao-conta.spec.ts) |
| API-34 | deve retornar responseCode 404 no getUserDetailByEmail para e-mail não cadastrado | [gestao-conta.cy.ts](../cypress/e2e/api/gestao-conta.cy.ts) | [gestao-conta.spec.ts](../playwright/tests/api/gestao-conta.spec.ts) |
| API-35 | deve retornar responseCode 400 no getUserDetailByEmail sem o parâmetro email | [gestao-conta.cy.ts](../cypress/e2e/api/gestao-conta.cy.ts) | [gestao-conta.spec.ts](../playwright/tests/api/gestao-conta.spec.ts) |
| API-36 | [BUG CONHECIDO] getUserDetailByEmail com e-mail vazio não valida o parâmetro e expõe a conta cadastrada com e-mail vazio | [gestao-conta.cy.ts](../cypress/e2e/api/gestao-conta.cy.ts) | [gestao-conta.spec.ts](../playwright/tests/api/gestao-conta.spec.ts) |
| API-37 | deve atualizar todos os campos da conta com responseCode 200 no PUT updateAccount | [gestao-conta.cy.ts](../cypress/e2e/api/gestao-conta.cy.ts) | [gestao-conta.spec.ts](../playwright/tests/api/gestao-conta.spec.ts) |
| API-38 | deve aplicar atualização parcial preservando os campos não enviados | [gestao-conta.cy.ts](../cypress/e2e/api/gestao-conta.cy.ts) | [gestao-conta.spec.ts](../playwright/tests/api/gestao-conta.spec.ts) |
| API-39 | deve retornar responseCode 404 ao atualizar conta inexistente | [gestao-conta.cy.ts](../cypress/e2e/api/gestao-conta.cy.ts) | [gestao-conta.spec.ts](../playwright/tests/api/gestao-conta.spec.ts) |
| API-40 | deve retornar responseCode 404 ao atualizar com senha errada sem alterar os dados | [gestao-conta.cy.ts](../cypress/e2e/api/gestao-conta.cy.ts) | [gestao-conta.spec.ts](../playwright/tests/api/gestao-conta.spec.ts) |
| API-41 | deve retornar responseCode 400 ao atualizar sem e-mail ou sem senha | [gestao-conta.cy.ts](../cypress/e2e/api/gestao-conta.cy.ts) | [gestao-conta.spec.ts](../playwright/tests/api/gestao-conta.spec.ts) |
| API-42 | deve excluir a conta com responseCode 200 e invalidar login e consulta | [gestao-conta.cy.ts](../cypress/e2e/api/gestao-conta.cy.ts) | [gestao-conta.spec.ts](../playwright/tests/api/gestao-conta.spec.ts) |
| API-43 | deve retornar responseCode 404 ao excluir com senha errada mantendo a conta intacta | [gestao-conta.cy.ts](../cypress/e2e/api/gestao-conta.cy.ts) | [gestao-conta.spec.ts](../playwright/tests/api/gestao-conta.spec.ts) |
| API-44 | deve retornar responseCode 404 ao excluir conta inexistente | [gestao-conta.cy.ts](../cypress/e2e/api/gestao-conta.cy.ts) | [gestao-conta.spec.ts](../playwright/tests/api/gestao-conta.spec.ts) |
| API-45 | deve retornar responseCode 400 ao excluir sem e-mail ou sem senha | [gestao-conta.cy.ts](../cypress/e2e/api/gestao-conta.cy.ts) | [gestao-conta.spec.ts](../playwright/tests/api/gestao-conta.spec.ts) |
| API-46 | deve recusar métodos não suportados com responseCode 405 no corpo e HTTP 200 | [contrato.cy.ts](../cypress/e2e/api/contrato.cy.ts) | [contrato.spec.ts](../playwright/tests/api/contrato.spec.ts) |
| API-47 | [BUG CONHECIDO] endpoints de conta respondem método não suportado fora do contrato, com HTTP 405 e corpo do framework | [contrato.cy.ts](../cypress/e2e/api/contrato.cy.ts) | [contrato.spec.ts](../playwright/tests/api/contrato.spec.ts) |
| API-48 | [BUG CONHECIDO] respostas JSON da API são anunciadas como Content-Type text/html | [contrato.cy.ts](../cypress/e2e/api/contrato.cy.ts) | [contrato.spec.ts](../playwright/tests/api/contrato.spec.ts) |
| API-49 | deve responder às consultas dentro do limite de tempo aceitável | [contrato.cy.ts](../cypress/e2e/api/contrato.cy.ts) | [contrato.spec.ts](../playwright/tests/api/contrato.spec.ts) |
| API-50 | [BUG CONHECIDO] createAccount aceita valores fora do domínio em título, data de nascimento, país e telefone | [cadastro.cy.ts](../cypress/e2e/api/cadastro.cy.ts) | [cadastro.spec.ts](../playwright/tests/api/cadastro.spec.ts) |
| API-51 | deve recusar payload de injeção de SQL no verifyLogin com responseCode 404 | [login.cy.ts](../cypress/e2e/api/login.cy.ts) | [login.spec.ts](../playwright/tests/api/login.spec.ts) |
| API-52 | deve diferenciar maiúsculas de minúsculas na consulta do getUserDetailByEmail | [gestao-conta.cy.ts](../cypress/e2e/api/gestao-conta.cy.ts) | [gestao-conta.spec.ts](../playwright/tests/api/gestao-conta.spec.ts) |
| API-53 | deve retornar responseCode 404 ao atualizar ou excluir com o e-mail em outra caixa, mantendo a conta intacta | [gestao-conta.cy.ts](../cypress/e2e/api/gestao-conta.cy.ts) | [gestao-conta.spec.ts](../playwright/tests/api/gestao-conta.spec.ts) |
| API-54 | deve executar criação, atualização e exclusão de conta dentro do limite de tempo aceitável | [contrato.cy.ts](../cypress/e2e/api/contrato.cy.ts) | [contrato.spec.ts](../playwright/tests/api/contrato.spec.ts) |

