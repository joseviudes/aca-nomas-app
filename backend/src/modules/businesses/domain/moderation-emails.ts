import type { EmailMessage } from '../../../shared/ports/email.service.js';

function escapeHtml(value: string): string {
  return value
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');
}

export interface AdminReviewEmailInput {
  to: string;
  businessName: string;
  categoryName: string;
  localityName: string;
  localityProvince: string;
  description: string | null;
  panelUrl: string;
  resubmitted: boolean;
}

// Aviso al administrador con un enlace seguro al panel de solicitudes (nunca un enlace GET que apruebe).
export function buildAdminReviewEmail(input: AdminReviewEmailInput): EmailMessage {
  const reviewUrl = `${input.panelUrl.replace(/\/+$/, '')}/admin/solicitudes`;
  const subject = input.resubmitted
    ? `Solicitud reenviada para revisión: ${input.businessName}`
    : `Nueva solicitud de comercio: ${input.businessName}`;
  const intro = input.resubmitted
    ? 'Un comercio que había sido rechazado actualizó sus datos y volvió a quedar pendiente de revisión.'
    : 'Se registró un nuevo comercio y está pendiente de aprobación.';

  const textLines = [
    intro,
    '',
    `Comercio: ${input.businessName}`,
    `Rubro: ${input.categoryName}`,
    `Localidad: ${input.localityName}, ${input.localityProvince}`,
  ];
  if (input.description) {
    textLines.push(`Descripción: ${input.description}`);
  }
  textLines.push('', `Revisá la solicitud en el panel: ${reviewUrl}`);

  const escapedDescription = input.description
    ? `<p><strong>Descripción:</strong> ${escapeHtml(input.description)}</p>`
    : '';
  const escapedUrl = escapeHtml(reviewUrl);

  const html = [
    `<p>${escapeHtml(intro)}</p>`,
    `<p><strong>Comercio:</strong> ${escapeHtml(input.businessName)}<br/>`,
    `<strong>Rubro:</strong> ${escapeHtml(input.categoryName)}<br/>`,
    `<strong>Localidad:</strong> ${escapeHtml(input.localityName)}, ${escapeHtml(input.localityProvince)}</p>`,
    escapedDescription,
    `<p><a href="${escapedUrl}">Revisar solicitudes pendientes en el panel</a></p>`,
  ].join('');

  return {
    to: input.to,
    subject,
    text: textLines.join('\n'),
    html,
  };
}

export interface OwnerApprovalEmailInput {
  to: string;
  businessName: string;
  panelUrl: string;
}

export function buildBusinessApprovedEmail(input: OwnerApprovalEmailInput): EmailMessage {
  const panelHomeUrl = input.panelUrl.replace(/\/+$/, '');
  const subject = `Tu comercio "${input.businessName}" fue aprobado en AcáNomás`;
  const text = [
    `¡Buenas noticias! Tu comercio "${input.businessName}" fue aprobado y ya es visible para los vecinos en AcáNomás.`,
    '',
    `Podés administrar tus horarios, foto y datos desde el panel: ${panelHomeUrl}`,
  ].join('\n');

  const html = [
    `<p>¡Buenas noticias! Tu comercio <strong>${escapeHtml(input.businessName)}</strong> fue aprobado y ya es visible para los vecinos en AcáNomás.</p>`,
    `<p>Podés administrar tus horarios, foto y datos desde el <a href="${escapeHtml(panelHomeUrl)}">panel de comercio</a>.</p>`,
  ].join('');

  return { to: input.to, subject, text, html };
}

export interface OwnerRejectionEmailInput {
  to: string;
  businessName: string;
  reason: string | null;
  panelUrl: string;
}

export function buildBusinessRejectedEmail(input: OwnerRejectionEmailInput): EmailMessage {
  const panelHomeUrl = input.panelUrl.replace(/\/+$/, '');
  const subject = `Actualización sobre tu solicitud de "${input.businessName}" en AcáNomás`;

  const textLines = [`Tu comercio "${input.businessName}" no pudo ser aprobado por el momento.`];
  if (input.reason) {
    textLines.push('', `Motivo: ${input.reason}`);
  }
  textLines.push(
    '',
    'Podés editar los datos de tu ficha desde el panel para enviarla nuevamente a revisión.',
    `Ingresá al panel: ${panelHomeUrl}`,
  );

  const reasonHtml = input.reason
    ? `<p><strong>Motivo:</strong> ${escapeHtml(input.reason)}</p>`
    : '';

  const html = [
    `<p>Tu comercio <strong>${escapeHtml(input.businessName)}</strong> no pudo ser aprobado por el momento.</p>`,
    reasonHtml,
    `<p>Podés editar los datos de tu ficha desde el <a href="${escapeHtml(panelHomeUrl)}">panel de comercio</a> para enviarla nuevamente a revisión.</p>`,
  ].join('');

  return {
    to: input.to,
    subject,
    text: textLines.join('\n'),
    html,
  };
}

// Aviso cuando un negocio previamente aprobado es dado de baja del listado público.
export function buildBusinessDeactivatedEmail(input: OwnerRejectionEmailInput): EmailMessage {
  const miFichaUrl = `${input.panelUrl.replace(/\/+$/, '')}/mi-ficha`;
  const subject = `Tu negocio "${input.businessName}" fue dado de baja en AcáNomás`;

  const textLines = [
    `Tu negocio "${input.businessName}" fue dado de baja y dejó de mostrarse en el listado público de AcáNomás.`,
  ];
  if (input.reason) {
    textLines.push('', `Motivo: ${input.reason}`);
  }
  textLines.push(
    '',
    'Podés actualizar los datos de tu ficha desde el panel para enviarla nuevamente a revisión.',
    `Editá tu ficha en el panel: ${miFichaUrl}`,
  );

  const reasonHtml = input.reason
    ? `<p><strong>Motivo:</strong> ${escapeHtml(input.reason)}</p>`
    : '';

  const html = [
    `<p>Tu negocio <strong>${escapeHtml(input.businessName)}</strong> fue dado de baja y dejó de mostrarse en el listado público de AcáNomás.</p>`,
    reasonHtml,
    `<p>Podés actualizar los datos de tu ficha desde el <a href="${escapeHtml(miFichaUrl)}">panel de comercio</a> para enviarla nuevamente a revisión.</p>`,
  ].join('');

  return {
    to: input.to,
    subject,
    text: textLines.join('\n'),
    html,
  };
}
