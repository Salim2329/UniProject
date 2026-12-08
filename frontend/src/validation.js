const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export const checkEmail = (email) => {
  if (email.trim() === "") return "L'e-mail est obligatoire.";
  if (!EMAIL_REGEX.test(email.trim())) return "Format d'e-mail invalide.";
  return "";
};

// Chaque fonction renvoie un objet { champ: message } (vide si tout est valide)
export const validateLogin = ({ email, password }) => {
  const errors = {};

  const emailError = checkEmail(email);
  if (emailError !== "") errors.email = emailError;

  if (password === "") errors.password = "Le mot de passe est obligatoire.";

  return errors;
};

export const validateSignup = ({ nom, email, password, confirm }) => {
  const errors = {};

  if (nom.trim() === "") errors.nom = "Le nom est obligatoire.";

  const emailError = checkEmail(email);
  if (emailError !== "") errors.email = emailError;

  if (password === "") {
    errors.password = "Le mot de passe est obligatoire.";
  } else if (password.length < 6) {
    errors.password = "Le mot de passe doit contenir au moins 6 caractères.";
  }

  if (confirm === "") {
    errors.confirm = "Veuillez confirmer le mot de passe.";
  } else if (confirm !== password) {
    errors.confirm = "Les mots de passe ne correspondent pas.";
  }

  return errors;
};
export const validateProject = ({ titre, description, categorie, dateDebut, deadline }) => {
  const errors = {};

  if (titre.trim() === "") errors.titre = "Le titre est obligatoire.";
  if (description.trim() === "") errors.description = "La description est obligatoire.";
  if (categorie.trim() === "") errors.categorie = "La catégorie est obligatoire.";
  if (dateDebut === "") errors.dateDebut = "La date de début est obligatoire.";

  if (deadline === "") {
    errors.deadline = "La date limite est obligatoire.";
  } else if (dateDebut !== "" && deadline < dateDebut) {
    // Les dates "aaaa-mm-jj" se comparent comme du texte
    errors.deadline = "La date limite ne peut pas précéder la date de début.";
  }

  return errors;
};
export const validateTask = ({ titre }) => {
  const errors = {};

  if (titre.trim() === "") errors.titre = "Le titre est obligatoire.";

  return errors;
};