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

export const monthNumber = (month: string) => String(MONTHS.indexOf(month) + 1);

export const normalizeName = (name: string) => name.trim().replace(/\s+/g, " ");
