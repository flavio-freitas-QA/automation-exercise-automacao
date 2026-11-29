const MONTHS = [
  "January", "February", "March", "April", "May", "June",
  "July", "August", "September", "October", "November", "December",
];

export const monthNumber = (month: string) => String(MONTHS.indexOf(month) + 1);

export const normalizeName = (name: string) => name.trim().replace(/\s+/g, " ");
