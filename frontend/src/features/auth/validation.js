const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
export const PASSWORD_MIN = 8;

export const emailError = (email) => {
  if (!email.trim()) return "L'e-mail est obligatoire.";
  if (!EMAIL_REGEX.test(email.trim())) return "Format d'e-mail invalide.";
  return "";
};

export const passwordError = (password) => {
  if (!password) return "Le mot de passe est obligatoire.";
  if (password.length < PASSWORD_MIN) {
    return `Au moins ${PASSWORD_MIN} caractères.`;
  }
  return "";
};

const compact = (errors) => Object.fromEntries(Object.entries(errors).filter(([, v]) => v));

export const validateLogin = ({ email, password }) =>
  compact({ email: emailError(email), password: password ? "" : "Le mot de passe est obligatoire." });

export const validateSignup = ({ nom, email, password, confirm }) =>
  compact({
    nom: nom.trim() ? "" : "Le nom est obligatoire.",
    email: emailError(email),
    password: passwordError(password),
    confirm: confirm === password ? "" : "Les mots de passe ne correspondent pas.",
  });
