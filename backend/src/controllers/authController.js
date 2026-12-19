// backend/src/controllers/authController.js
import crypto from 'crypto';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import prisma from '../lib/prisma.js';
import { sendMail, resetPasswordEmail } from '../utils/mailer.js';
import { saveImage, removeImage, imageUrl } from '../utils/images.js';
import {
  isEmail,
  isStrongPassword,
  normalizeEmail,
  PASSWORD_MESSAGE,
} from '../utils/validators.js';

const RESET_TTL_MS = 30 * 60 * 1000; // 30 minutes
const sha256 = (value) => crypto.createHash('sha256').update(value).digest('hex');

/** Renvoie une erreur structurée : `field` indique le champ à surligner côté interface. */
const fail = (res, status, message, field) => res.status(status).json({ message, ...(field && { field }) });

const serializeUser = (user) => ({
  id: user.id,
  nom: user.nom,
  prenom: user.prenom,
  email: user.email,
  role: user.role,
  telephone: user.telephone || '',
  photo: imageUrl(user.photo),
  createdAt: user.createdAt,
  lastLoginAt: user.lastLoginAt,
  passwordChangedAt: user.passwordChangedAt,
});

const clientUrl = () =>
  (process.env.CLIENT_URL || 'http://localhost:5173').split(',')[0].trim().replace(/\/$/, '');

// ───────────────────────────── Inscription ─────────────────────────────
export const register = async (req, res) => {
  try {
    const nom = String(req.body.nom || '').trim();
    const prenom = String(req.body.prenom || '').trim();
    const email = normalizeEmail(req.body.email);
    const { password } = req.body;

    if (!nom) return fail(res, 400, 'Le nom est obligatoire', 'nom');
    if (!prenom) return fail(res, 400, 'Le prénom est obligatoire', 'prenom');
    if (!email) return fail(res, 400, "L'adresse e-mail est obligatoire", 'email');
    if (!isEmail(email)) return fail(res, 400, "Format d'adresse e-mail invalide", 'email');
    if (!password) return fail(res, 400, 'Le mot de passe est obligatoire', 'password');
    if (!isStrongPassword(password)) return fail(res, 400, PASSWORD_MESSAGE, 'password');

    const existing = await prisma.user.findUnique({ where: { email } });
    if (existing) return fail(res, 409, 'Un compte existe déjà avec cette adresse e-mail', 'email');

    const user = await prisma.user.create({
      data: { nom, prenom, email, password: await bcrypt.hash(password, 10), passwordChangedAt: new Date() },
    });

    res.status(201).json({ message: 'Compte créé avec succès', user: serializeUser(user) });
  } catch (error) {
    console.error("Erreur lors de l'inscription :", error);
    fail(res, 500, "Erreur lors de l'inscription");
  }
};

// ───────────────────────────── Connexion ─────────────────────────────
export const login = async (req, res) => {
  try {
    const email = normalizeEmail(req.body.email);
    const { password, remember } = req.body;

    if (!email) return fail(res, 400, "L'adresse e-mail est obligatoire", 'email');
    if (!isEmail(email)) return fail(res, 400, "Format d'adresse e-mail invalide", 'email');
    if (!password) return fail(res, 400, 'Le mot de passe est obligatoire', 'password');

    const user = await prisma.user.findUnique({ where: { email } });
    if (!user) return fail(res, 401, "Aucun compte n'est associé à cette adresse e-mail", 'email');

    const valid = await bcrypt.compare(password, user.password);
    if (!valid) return fail(res, 401, 'Mot de passe incorrect', 'password');

    const updated = await prisma.user.update({ where: { id: user.id }, data: { lastLoginAt: new Date() } });

    const token = jwt.sign({ userId: user.id, role: user.role }, process.env.JWT_SECRET, {
      expiresIn: remember ? '30d' : '1d',
    });
    res.json({ token, user: serializeUser(updated) });
  } catch (error) {
    console.error('Erreur de connexion :', error);
    fail(res, 500, 'Erreur interne du serveur');
  }
};

// ───────────────────────────── Mot de passe oublié ─────────────────────────────
export const forgotPassword = async (req, res) => {
  const genericAnswer = {
    message: 'Si un compte correspond à cette adresse, un e-mail de réinitialisation vient de lui être envoyé.',
  };
  try {
    const email = normalizeEmail(req.body.email);
    if (!email) return fail(res, 400, "L'adresse e-mail est obligatoire", 'email');
    if (!isEmail(email)) return fail(res, 400, "Format d'adresse e-mail invalide", 'email');

    const user = await prisma.user.findUnique({ where: { email } });
    // Réponse identique que le compte existe ou non (pas d'énumération des comptes).
    if (!user) return res.json(genericAnswer);

    // Anti-spam : un seul e-mail par minute et par compte.
    const recentlySent = user.resetTokenExpires && user.resetTokenExpires.getTime() - Date.now() > RESET_TTL_MS - 60_000;
    if (recentlySent) return res.json(genericAnswer);

    const token = crypto.randomBytes(32).toString('hex');
    await prisma.user.update({
      where: { id: user.id },
      data: { resetTokenHash: sha256(token), resetTokenExpires: new Date(Date.now() + RESET_TTL_MS) },
    });

    const link = `${clientUrl()}/reset-password?token=${token}`;
    try {
      await sendMail({ to: user.email, ...resetPasswordEmail(link) });
    } catch (mailError) {
      console.error("Échec de l'envoi de l'e-mail de réinitialisation :", mailError.message);
      // Jeton effacé : sinon l'anti-spam (1 mail/min) bloquerait le nouvel essai.
      await prisma.user
        .update({ where: { id: user.id }, data: { resetTokenHash: null, resetTokenExpires: null } })
        .catch(() => {});
      const body = { message: "L'e-mail n'a pas pu être envoyé. Réessayez dans quelques instants." };
      if (process.env.NODE_ENV !== 'production') body.debug = mailError.message;
      return res.status(502).json(body);
    }
    res.json(genericAnswer);
  } catch (error) {
    console.error('Erreur forgotPassword :', error);
    fail(res, 500, 'Erreur interne du serveur');
  }
};

const findUserByResetToken = (token) =>
  typeof token === 'string' && token.length >= 32
    ? prisma.user.findFirst({ where: { resetTokenHash: sha256(token), resetTokenExpires: { gt: new Date() } } })
    : null;

/** Permet à l'interface de signaler tout de suite un lien expiré. */
export const verifyResetToken = async (req, res) => {
  const user = await findUserByResetToken(req.params.token);
  res.json({ valid: Boolean(user) });
};

export const resetPassword = async (req, res) => {
  try {
    const { token, password } = req.body;
    if (!password) return fail(res, 400, 'Le mot de passe est obligatoire', 'password');
    if (!isStrongPassword(password)) return fail(res, 400, PASSWORD_MESSAGE, 'password');

    const user = await findUserByResetToken(token);
    if (!user) return fail(res, 400, 'Ce lien est invalide ou a expiré. Faites une nouvelle demande.', 'token');

    await prisma.user.update({
      where: { id: user.id },
      data: {
        password: await bcrypt.hash(password, 10),
        passwordChangedAt: new Date(),
        resetTokenHash: null,
        resetTokenExpires: null,
      },
    });
    res.json({ message: 'Mot de passe réinitialisé avec succès' });
  } catch (error) {
    console.error('Erreur resetPassword :', error);
    fail(res, 500, 'Erreur interne du serveur');
  }
};

// ───────────────────────────── Profil (utilisateur connecté) ─────────────────────────────
export const me = async (req, res) => {
  const user = await prisma.user.findUnique({ where: { id: req.user.id } });
  if (!user) return fail(res, 401, 'Compte introuvable');
  res.json({ user: serializeUser(user) });
};

export const updateProfile = async (req, res) => {
  try {
    const nom = String(req.body.nom || '').trim();
    const prenom = String(req.body.prenom || '').trim();
    const email = normalizeEmail(req.body.email);
    const telephone = String(req.body.telephone || '').trim();

    if (!nom) return fail(res, 400, 'Le nom est obligatoire', 'nom');
    if (!prenom) return fail(res, 400, 'Le prénom est obligatoire', 'prenom');
    if (!isEmail(email)) return fail(res, 400, "Format d'adresse e-mail invalide", 'email');
    if (telephone && !/^[+\d][\d\s.-]{5,19}$/.test(telephone)) {
      return fail(res, 400, 'Numéro de téléphone invalide', 'telephone');
    }

    const taken = await prisma.user.findUnique({ where: { email } });
    if (taken && taken.id !== req.user.id) {
      return fail(res, 409, 'Cette adresse e-mail est déjà utilisée', 'email');
    }

    const user = await prisma.user.update({
      where: { id: req.user.id },
      data: { nom, prenom, email, telephone: telephone || null },
    });
    res.json({ message: 'Profil mis à jour', user: serializeUser(user) });
  } catch (error) {
    console.error('Erreur updateProfile :', error);
    fail(res, 500, 'Erreur interne du serveur');
  }
};

export const changePassword = async (req, res) => {
  try {
    const { currentPassword, newPassword } = req.body;
    if (!currentPassword) return fail(res, 400, 'Saisissez votre mot de passe actuel', 'currentPassword');
    if (!isStrongPassword(newPassword)) return fail(res, 400, PASSWORD_MESSAGE, 'newPassword');

    const user = await prisma.user.findUnique({ where: { id: req.user.id } });
    if (!user) return fail(res, 401, 'Compte introuvable');

    if (!(await bcrypt.compare(currentPassword, user.password))) {
      return fail(res, 400, 'Le mot de passe actuel est incorrect', 'currentPassword');
    }
    if (await bcrypt.compare(newPassword, user.password)) {
      return fail(res, 400, "Le nouveau mot de passe doit être différent de l'actuel", 'newPassword');
    }

    const updated = await prisma.user.update({
      where: { id: user.id },
      data: { password: await bcrypt.hash(newPassword, 10), passwordChangedAt: new Date() },
    });
    res.json({ message: 'Mot de passe modifié avec succès', user: serializeUser(updated) });
  } catch (error) {
    console.error('Erreur changePassword :', error);
    fail(res, 500, 'Erreur interne du serveur');
  }
};

export const updateAvatar = async (req, res) => {
  try {
    if (!req.file) return fail(res, 400, 'Aucune image reçue', 'photo');
    const user = await prisma.user.findUnique({ where: { id: req.user.id } });
    if (!user) return fail(res, 401, 'Compte introuvable');

    const photoId = await saveImage(req.file);
    const updated = await prisma.user.update({ where: { id: user.id }, data: { photo: photoId } });
    await removeImage(user.photo);
    res.json({ message: 'Photo mise à jour', user: serializeUser(updated) });
  } catch (error) {
    console.error('Erreur updateAvatar :', error);
    fail(res, 500, 'Erreur interne du serveur');
  }
};

export const deleteAvatar = async (req, res) => {
  try {
    const user = await prisma.user.findUnique({ where: { id: req.user.id } });
    if (!user) return fail(res, 401, 'Compte introuvable');
    const updated = await prisma.user.update({ where: { id: user.id }, data: { photo: null } });
    await removeImage(user.photo);
    res.json({ message: 'Photo supprimée', user: serializeUser(updated) });
  } catch (error) {
    console.error('Erreur deleteAvatar :', error);
    fail(res, 500, 'Erreur interne du serveur');
  }
};
