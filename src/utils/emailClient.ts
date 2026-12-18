import { safeApiFetchJson } from './apiClient';
import { appendLocalAudit } from './localPersistence';
import { createUniqueId } from './uniqueId';

export interface DarEmailDispatchRequest {
  recipients: string[];
  recipientNames?: string[];
  subject: string;
  message: string;
  customNote?: string;
  darNo: string;
  systemUrl: string;
  approvalUrl: string;
  portalUrl: string;
  darDetails: {
    darNo: string;
    docNo: string;
    docName: string;
    department: string;
    section: string;
    deptLabel: string;
    status: string;
    statusTh: string;
    statusEn: string;
    statusCombined: string;
    badgeBg: string;
    badgeText: string;
    badgeBorder: string;
    details: string;
    createdDate: string;
    requestedByName: string;
  };
  sender: {
    id?: string;
    username?: string;
    role?: string;
    name?: string;
    email?: string;
    department?: string;
    position?: string;
    signatureText?: string;
  };
}

export interface DarEmailDispatchResponse {
  success: boolean;
  mode: 'smtp' | 'recorded' | 'mailto';
  smtpConfigured?: boolean;
  recipientCount: number;
  recipients: string[];
  recipientNames: string[];
  timestamp: string;
  mailtoUrl: string;
  isStaticFallback?: boolean;
}

export function buildMailtoUrl(recipients: string[], subject: string, body: string): string {
  const unique = Array.from(new Set(recipients.map((e) => e.trim()).filter(Boolean)));
  // Keep mailto body under typical OS/browser URL length limits while preserving all key links
  const maxBodyLen = 1750;
  const safeBody = body.length > maxBodyLen ? `${body.slice(0, maxBodyLen)}\n...` : body;
  return `mailto:${unique.join(',')}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(safeBody)}`;
}

/**
 * Dispatches DAR notification emails through:
 * 1) Configured Express backend (`/api/send-email`)
 * 2) Netlify Serverless Function (`/.netlify/functions/send-email`)
 * 3) Client-side static fallback (`mailto:` + local audit record) when no SMTP server is attached
 */
export async function dispatchDarEmail(
  payload: DarEmailDispatchRequest
): Promise<DarEmailDispatchResponse> {
  const uniqueEmails = Array.from(
    new Set((payload.recipients || []).map((e) => String(e).trim()).filter(Boolean))
  );

  if (uniqueEmails.length === 0) {
    throw new Error('At least one recipient email is required.');
  }

  const requestBody = JSON.stringify({
    ...payload,
    recipients: uniqueEmails
  });

  // 1. Try standard /api/send-email (works on Express server and Netlify redirect)
  const primary = await safeApiFetchJson<any>('/api/send-email', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: requestBody
  });

  if (primary.ok && primary.data?.success) {
    const isSmtpSent = primary.data.mode === 'smtp';
    return {
      success: true,
      mode: isSmtpSent ? 'smtp' : 'mailto',
      smtpConfigured: Boolean(primary.data.smtpConfigured ?? isSmtpSent),
      recipientCount: primary.data.recipientCount || uniqueEmails.length,
      recipients: primary.data.recipients || uniqueEmails,
      recipientNames: primary.data.recipientNames || payload.recipientNames || [],
      timestamp: primary.data.timestamp || new Date().toISOString(),
      mailtoUrl:
        primary.data.mailtoUrl ||
        buildMailtoUrl(uniqueEmails, payload.subject, payload.message)
    };
  }

  // 2. If running on Netlify and /api/ redirect wasn't active, try /.netlify/functions/send-email directly
  if (primary.isStaticHosting) {
    const netlifyFn = await safeApiFetchJson<any>('/.netlify/functions/send-email', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: requestBody
    });

    if (netlifyFn.ok && netlifyFn.data?.success) {
      const isSmtpSent = netlifyFn.data.mode === 'smtp';
      return {
        success: true,
        mode: isSmtpSent ? 'smtp' : 'mailto',
        smtpConfigured: Boolean(netlifyFn.data.smtpConfigured ?? isSmtpSent),
        recipientCount: netlifyFn.data.recipientCount || uniqueEmails.length,
        recipients: netlifyFn.data.recipients || uniqueEmails,
        recipientNames: netlifyFn.data.recipientNames || payload.recipientNames || [],
        timestamp: netlifyFn.data.timestamp || new Date().toISOString(),
        mailtoUrl:
          netlifyFn.data.mailtoUrl ||
          buildMailtoUrl(uniqueEmails, payload.subject, payload.message)
      };
    }
  } else if (primary.error && !primary.isStaticHosting) {
    // Real server-side SMTP failure (e.g. bad credentials) — surface error
    throw new Error(primary.error);
  }

  // 3. Static CDN fallback (e.g. Netlify static publish without functions/SMTP):
  // Record audit locally and provide instant mailto: dispatch so sending never fails
  const timestamp = new Date().toISOString();
  const mailtoUrl = buildMailtoUrl(uniqueEmails, payload.subject, payload.message);

  appendLocalAudit({
    id: createUniqueId('log'),
    timestamp,
    userId: payload.sender?.id || 'system',
    username: payload.sender?.username || 'SYSTEM',
    role: (payload.sender?.role as any) || 'User',
    action: 'Send Stakeholder Email',
    details: `[${payload.darNo}] เตรียมส่งอีเมลแจ้งเตือนจาก ${payload.sender?.email || '-'} ถึง ${uniqueEmails.length} อีเมล (${uniqueEmails.join(', ')})`,
    ipAddress: 'client-web'
  });

  return {
    success: true,
    mode: 'mailto',
    smtpConfigured: false,
    recipientCount: uniqueEmails.length,
    recipients: uniqueEmails,
    recipientNames: payload.recipientNames || [],
    timestamp,
    mailtoUrl,
    isStaticFallback: true
  };
}
