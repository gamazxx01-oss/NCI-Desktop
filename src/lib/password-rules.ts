/** Password rule shown and enforced before an account is created or a password changed. */
export const MIN_PASSWORD_CHARS = 10;
export const PASSWORD_HINT = `Use pelo menos ${MIN_PASSWORD_CHARS} caracteres, com letras e números.`;

/** Returns what is wrong with a password, in the person's words, or null when it is acceptable. */
export function passwordProblem(password: string): string | null {
  if (password.length < MIN_PASSWORD_CHARS) return `A senha precisa ter pelo menos ${MIN_PASSWORD_CHARS} caracteres.`;
  if (!/\p{L}/u.test(password)) return "A senha precisa ter pelo menos uma letra.";
  if (!/\d/.test(password)) return "A senha precisa ter pelo menos um número.";
  return null;
}
