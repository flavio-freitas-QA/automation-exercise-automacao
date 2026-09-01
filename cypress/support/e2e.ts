import "./commands";
import { resetTrackedAccounts, deleteTrackedAccounts } from "./accounts";

// O site carrega scripts de anúncios (Google Ads) que disparam erros de
// terceiros — cross-origin, chegam como "Script error". O handler antigo
// (`() => false`) engolia QUALQUER erro, inclusive um TypeError legítimo da
// aplicação; agora só os erros de anúncio são ignorados (padrão do dia 007
// do sauce-demo).
Cypress.on("uncaught:exception", (err) => {
  if (/Script error|adsbygoogle|googlesyndication|doubleclick/i.test(err.message)) {
    return false;
  }
  return true;
});

// Limpeza pós-teste global e à prova de falha: toda conta registrada por
// `uniqueEmail()` é excluída via API mesmo quando o teste falha no meio.
beforeEach(() => {
  resetTrackedAccounts();
});

afterEach(() => {
  deleteTrackedAccounts();
});
