import { test as base, expect } from "@playwright/test";
import { AccountData, createAccountViaApi, deleteAccountViaApi } from "./api";
import accountFixture from "../fixtures/account.json";

/**
 * Fixture de contas com limpeza automática e à prova de falha.
 *
 * O AutomationExercise persiste contas de verdade no banco do site. A limpeza
 * antiga ficava no fim do corpo de cada teste — se uma asserção anterior
 * falhasse, a conta vazava. O teardown desta fixture roda mesmo quando o
 * teste falha, excluindo via API toda conta registrada.
 */
type AccountsFixture = {
  accounts: {
    /**
     * Gera um e-mail único e já o registra para limpeza pós-teste.
     * workerIndex + sufixo aleatório evitam a colisão de Date.now() entre os
     * projetos chromium/firefox rodando o mesmo teste em paralelo.
     */
    newEmail(prefix: string): string;
    /** Cria uma conta via API (setup programático) e retorna o e-mail. */
    createViaApi(prefix: string, account?: AccountData): Promise<string>;
  };
};

export const test = base.extend<AccountsFixture>({
  accounts: async ({ request }, use, testInfo) => {
    const tracked: { email: string; password: string }[] = [];

    const newEmail = (prefix: string) => {
      const unique = `${Date.now()}.w${testInfo.workerIndex}.${Math.random().toString(36).slice(2, 8)}`;
      const email = `flavio.pw.${prefix}.${unique}@example.com`;
      tracked.push({ email, password: accountFixture.validAccount.password });
      return email;
    };

    await use({
      newEmail,
      async createViaApi(prefix: string, account: AccountData = accountFixture.validAccount) {
        const email = newEmail(prefix);
        await createAccountViaApi(request, email, account);
        return email;
      },
    });

    // Teardown: roda mesmo com o teste vermelho — nenhuma conta vaza
    for (const { email, password } of tracked) {
      await deleteAccountViaApi(request, email, password);
    }
  },
});

export { expect };

/**
 * Asserção de validação HTML5: o browser deve marcar o campo como inválido,
 * impedindo o submit. Substitui a checagem antiga de "existe um input de
 * e-mail na página" — que passava trivialmente em QUALQUER página do site,
 * porque o rodapé de Subscription tem um input de e-mail (inclusive na 404).
 */
export async function expectHtml5Invalid(locator: import("@playwright/test").Locator) {
  const isValid = await locator.evaluate((el) => (el as HTMLInputElement).checkValidity());
  expect(isValid, "campo deve ser inválido para o browser bloquear o submit").toBe(false);
}
