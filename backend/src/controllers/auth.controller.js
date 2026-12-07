import * as authService from "../services/auth.service.js";

export const signup = async (req, res) => {
  res.status(201).json(await authService.signup(req.body));
};

export const login = async (req, res) => {
  res.json(await authService.login(req.body));
};

export const me = async (req, res) => {
  res.json({ user: await authService.getUser(req.user.id) });
};

export const updateMe = async (req, res) => {
  res.json({ user: await authService.updateProfile(req.user.id, req.body) });
};

export const changePassword = async (req, res) => {
  await authService.changePassword(req.user.id, req.body);
  res.json({ message: "Mot de passe modifié." });
};
