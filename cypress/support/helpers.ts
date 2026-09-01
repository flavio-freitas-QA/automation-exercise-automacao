/**
 * Asserção de validação HTML5: o browser deve marcar o campo como inválido,
 * impedindo o submit. Substitui a checagem antiga de "ainda existe um input de
 * e-mail na página" — que passava trivialmente em QUALQUER página do site,
 * porque o rodapé de Subscription tem um input de e-mail (inclusive na 404).
 */
export function shouldBeHtml5Invalid(chainable: Cypress.Chainable<JQuery<HTMLElement>>) {
  chainable.should(($el) => {
    const input = $el[0] as HTMLInputElement;
    expect(
      input.checkValidity(),
      `campo "${input.getAttribute("data-qa") ?? input.name}" deve ser inválido para o browser bloquear o submit`
    ).to.be.false;
  });
}

const MONTHS = [
  "January", "February", "March", "April", "May", "June",
  "July", "August", "September", "October", "November", "December",
];

/** Converte o label do mês ("June") para o value submetido pelo <select> da UI ("6"). */
export const monthNumber = (month: string) => String(MONTHS.indexOf(month) + 1);

/** Normaliza espaços em nomes vindos da API para comparação com a UI. */
export const normalizeName = (name: string) => name.trim().replace(/\s+/g, " ");
