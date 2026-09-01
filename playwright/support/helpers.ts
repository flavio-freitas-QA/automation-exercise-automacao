const MONTHS = [
  "January", "February", "March", "April", "May", "June",
  "July", "August", "September", "October", "November", "December",
];

/** Converte o label do mês ("June") para o value submetido pelo <select> da UI ("6"). */
export const monthNumber = (month: string) => String(MONTHS.indexOf(month) + 1);

/** Normaliza espaços em nomes vindos da API para comparação com a UI. */
export const normalizeName = (name: string) => name.trim().replace(/\s+/g, " ");
