// Envoi d'e-mails : Brevo (API HTTP) → Resend (API HTTP) → SMTP → console.
// Railway bloque fréquemment le SMTP sortant : l'API HTTP est donc la voie recommandée en production.
import nodemailer from 'nodemailer';

const env = (...names) => names.map((n) => (process.env[n] || '').trim()).find(Boolean) || '';

// MAIL_FROM / MAIL_FROM_NAME, avec les alias EMAIL_FROM / EMAIL_FROM_NAME.
const fromName = () => env('MAIL_FROM_NAME', 'EMAIL_FROM_NAME') || 'Contrôle présence';
const fromAddress = () => env('MAIL_FROM', 'EMAIL_FROM', 'SMTP_USER') || 'no-reply@example.com';

/** Fournisseur actif : brevo | resend | smtp | console. */
export function activeProvider() {
  if (env('BREVO_API_KEY')) return 'brevo';
  if (env('RESEND_API_KEY')) return 'resend';
  if (env('SMTP_USER') && env('SMTP_PASS')) return 'smtp';
  return 'console';
}

/** Journalise (sans secret) le fournisseur actif et les erreurs de configuration probables. */
export function logMailConfig() {
  const provider = activeProvider();
  const from = fromAddress();
  console.log(`[mail] Fournisseur actif : ${provider} — expéditeur : "${fromName()}" <${from}>`);
  if (provider === 'console') {
    console.warn('[mail] Aucun service configuré : les liens seront seulement affichés dans la console.');
  }
  if (provider === 'brevo') {
    if (/@resend\.dev$/i.test(from)) {
      console.warn('[mail] ATTENTION : onboarding@resend.dev ne fonctionne pas avec Brevo. Utilisez une adresse validée dans Brevo > Senders.');
    }
    if (env('RESEND_API_KEY')) console.warn('[mail] RESEND_API_KEY est ignorée car BREVO_API_KEY est définie.');
  }
  if (/@example\.(com|org)$/i.test(from)) {
    console.warn(`[mail] ATTENTION : l'expéditeur ${from} est une valeur par défaut. Définissez MAIL_FROM (adresse réellement validée chez votre fournisseur).`);
  }
  if (provider === 'resend' && /^onboarding@resend\.dev$/i.test(from)) {
    console.warn('[mail] Resend + onboarding@resend.dev : envoi possible uniquement vers l\'e-mail de votre compte Resend.');
  }
}

const hint = (provider, status, body) => {
  const b = String(body).toLowerCase();
  if (provider === 'brevo') {
    if (status === 401 && /ip|unrecognised|unrecognized/.test(b)) {
      return "IP non reconnue : désactivez la restriction IP sur https://app.brevo.com/security/authorised_ips (Railway change d'IP).";
    }
    if (status === 401) return 'Clé API Brevo invalide ou révoquée : créez une clé API v3 (SMTP & API > API Keys).';
    if (/sender|expéditeur|not valid|invalid/.test(b) && status >= 400) {
      return `Expéditeur non validé : ajoutez et validez ${fromAddress()} dans Brevo > Senders, domains & dedicated IPs > Senders.`;
    }
  }
  if (provider === 'resend') {
    if (status === 403) {
      return "Resend refuse l'envoi : avec onboarding@resend.dev seul l'e-mail de votre compte Resend est autorisé ; sinon vérifiez un domaine (resend.com/domains) et utilisez une adresse de ce domaine.";
    }
    if (status === 401) return 'Clé API Resend invalide.';
  }
  return '';
};

class MailError extends Error {
  constructor(provider, status, body, extra) {
    const advice = hint(provider, status, body);
    super(`${provider} ${status}: ${String(body).slice(0, 300)}${advice ? ` — Conseil : ${advice}` : ''}`);
    this.name = 'MailError';
    this.provider = provider;
    this.status = status;
    this.advice = advice;
    Object.assign(this, extra);
  }
}

async function postJson(provider, url, headers, payload) {
  let res;
  try {
    res = await fetch(url, { method: 'POST', headers: { 'content-type': 'application/json', ...headers }, body: JSON.stringify(payload) });
  } catch (error) {
    throw new MailError(provider, 0, `réseau injoignable (${error.message})`);
  }
  const body = await res.text();
  if (!res.ok) throw new MailError(provider, res.status, body);
  return body;
}

async function sendWithBrevo({ to, subject, html, text }) {
  await postJson(
    'brevo',
    'https://api.brevo.com/v3/smtp/email',
    { 'api-key': env('BREVO_API_KEY'), accept: 'application/json' },
    { sender: { name: fromName(), email: fromAddress() }, to: [{ email: to }], subject, htmlContent: html, textContent: text }
  );
}

async function sendWithResend({ to, subject, html, text }) {
  await postJson(
    'resend',
    'https://api.resend.com/emails',
    { Authorization: `Bearer ${env('RESEND_API_KEY')}` },
    { from: `${fromName()} <${fromAddress()}>`, to: [to], subject, html, text }
  );
}

async function sendWithSmtp({ to, subject, html, text }) {
  const port = Number(env('SMTP_PORT') || 587);
  const transporter = nodemailer.createTransport({
    host: env('SMTP_HOST') || 'smtp.gmail.com',
    port,
    secure: port === 465,
    auth: { user: env('SMTP_USER'), pass: env('SMTP_PASS') },
    connectionTimeout: 10_000,
    socketTimeout: 15_000,
  });
  try {
    await transporter.sendMail({ from: `"${fromName()}" <${fromAddress()}>`, to, subject, text, html });
  } catch (error) {
    throw new MailError('smtp', error.responseCode || 0, error.message, {
      advice: 'Sur Railway le SMTP sortant est souvent bloqué : utilisez Brevo (API HTTP).',
    });
  }
}

/** Envoie un e-mail via le fournisseur actif. Renvoie { provider, ... } ou lève une MailError explicite. */
export async function sendMail(message) {
  const provider = activeProvider();
  try {
    if (provider === 'brevo') await sendWithBrevo(message);
    else if (provider === 'resend') await sendWithResend(message);
    else if (provider === 'smtp') await sendWithSmtp(message);
    else {
      console.warn('[mail] Aucun service e-mail configuré — message affiché ici seulement :');
      console.warn(`[mail] À : ${message.to}\n[mail] Objet : ${message.subject}\n${message.text}`);
      return { provider, skipped: true };
    }
    console.log(`[mail] Envoyé via ${provider} à ${message.to}`);
    return { provider };
  } catch (error) {
    console.error(`[mail] ÉCHEC via ${provider} : ${error.message}`);
    throw error;
  }
}

export const resetPasswordEmail = (link) => {
  const subject = 'Réinitialisation de votre mot de passe';
  const text = `Bonjour,\n\nVous avez demandé la réinitialisation de votre mot de passe.\nOuvrez ce lien (valable 30 minutes) :\n${link}\n\nSi vous n'êtes pas à l'origine de cette demande, ignorez simplement ce message.`;
  const html = `<!doctype html><html><body style="margin:0;padding:24px;background:#f1f5f9;font-family:Arial,Helvetica,sans-serif;">
  <table role="presentation" width="100%" style="max-width:520px;margin:auto;background:#ffffff;border-radius:16px;padding:32px;">
    <tr><td>
      <h1 style="margin:0 0 8px;font-size:22px;color:#0f172a;">Réinitialisation du mot de passe</h1>
      <p style="color:#475569;line-height:1.6;">Bonjour,<br>vous avez demandé à réinitialiser votre mot de passe <strong>Contrôle présence</strong>. Ce lien est valable <strong>30 minutes</strong>.</p>
      <p style="text-align:center;margin:28px 0;"><a href="${link}" style="background:#2563eb;color:#ffffff;text-decoration:none;padding:12px 28px;border-radius:10px;font-weight:bold;display:inline-block;">Choisir un nouveau mot de passe</a></p>
      <p style="color:#64748b;font-size:13px;line-height:1.5;">Le bouton ne fonctionne pas ? Copiez ce lien dans votre navigateur :<br><span style="word-break:break-all;color:#2563eb;">${link}</span></p>
      <p style="color:#94a3b8;font-size:12px;">Si vous n'êtes pas à l'origine de cette demande, ignorez ce message : votre mot de passe reste inchangé.</p>
    </td></tr>
  </table></body></html>`;
  return { subject, text, html };
};
