const MONTHS = [
  "January", "February", "March", "April", "May", "June",
  "July", "August", "September", "October", "November", "December",
];

/** Converte o label do mês ("June") para o value submetido pelo <select> da UI ("6"). */
export const monthNumber = (month: string) => String(MONTHS.indexOf(month) + 1);
