// Regras de senha — devem ser idênticas às do backend (PasswordPolicy): 8 a 72 caracteres,
// com maiúscula, minúscula, número e um caractere que não seja letra nem número.
export const PASSWORD_RULES = [
  { id: "min", label: "Pelo menos 8 caracteres", test: (pwd) => pwd.length >= 8 },
  { id: "max", label: "No máximo 72 caracteres", test: (pwd) => pwd.length <= 72 },
  { id: "upper", label: "Uma letra maiúscula", test: (pwd) => /[A-Z]/.test(pwd) },
  { id: "lower", label: "Uma letra minúscula", test: (pwd) => /[a-z]/.test(pwd) },
  { id: "digit", label: "Um número", test: (pwd) => /\d/.test(pwd) },
  { id: "special", label: "Um caractere especial (ex.: ! @ # $ %)", test: (pwd) => /[^A-Za-z0-9]/.test(pwd) },
];

// Retorna os textos das regras que a senha ainda não cumpre (lista vazia = senha válida).
export function passwordErrors(pwd = "") {
  return PASSWORD_RULES.filter((rule) => !rule.test(pwd)).map((rule) => rule.label);
}
