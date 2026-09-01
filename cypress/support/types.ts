import account from "../fixtures/account.json";

/**
 * Tipo derivado direto do fixture (resolveJsonModule): um typo em qualquer
 * campo quebra o `npm run typecheck` — mesmo padrão do dia 007 do sauce-demo.
 */
export type AccountData = typeof account.validAccount;
