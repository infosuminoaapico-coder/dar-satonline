import nodemailer from 'nodemailer';

function escapeHtml(value: string): string {
  return String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function safeHttpUrl(url: string | undefined, fallback: string): string {
  if (!url) return fallback;
  try {
    const parsed = new URL(String(url));
    if (parsed.protocol === 'https:' || parsed.protocol === 'http:') {
      return parsed.toString();
    }
  } catch {
    // ignore malformed URL
  }
  return fallback;
}

const CORS_HEADERS = {
  'Content-Type': 'application/json',
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type, Authorization'
};

export async function handler(event: { httpMethod?: string; body?: string | null }) {
  if (event.httpMethod === 'OPTIONS') {
    return { statusCode: 204, headers: CORS_HEADERS, body: '' };
  }

  if (event.httpMethod !== 'POST') {
    return {
      statusCode: 405,
      headers: CORS_HEADERS,
      body: JSON.stringify({ error: 'Method not allowed' })
    };
  }

  let payload: any = {};
  try {
    payload = event.body ? JSON.parse(event.body) : {};
  } catch {
    return {
      statusCode: 400,
      headers: CORS_HEADERS,
      body: JSON.stringify({ error: 'Invalid JSON request body' })
    };
  }

  const {
    recipients,
    recipientNames,
    subject,
    message,
    customNote,
    darNo,
    sender,
    systemUrl,
    approvalUrl,
    portalUrl,
    darDetails
  } = payload;

  if (!Array.isArray(recipients) || recipients.length === 0) {
    return {
      statusCode: 400,
      headers: CORS_HEADERS,
      body: JSON.stringify({ error: 'At least one recipient email is required.' })
    };
  }

  const uniqueEmails = Array.from(
    new Set(recipients.map((e: any) => String(e).trim()).filter((e) => e.includes('@')))
  );

  if (uniqueEmails.length === 0) {
    return {
      statusCode: 400,
      headers: CORS_HEADERS,
      body: JSON.stringify({ error: 'No valid email addresses provided.' })
    };
  }

  const senderEmail = sender?.email?.trim() || process.env.SMTP_FROM || process.env.SMTP_USER || '';
  const senderDisplayName = sender?.name?.trim() || sender?.username || 'SUMINO AAPICO QMS Portal';
  const finalSubject = subject || `[QMS DAR] Notification - ${darNo || 'DAR Request'}`;
  const finalMessage = message || '';

  const smtpHost = (process.env.SMTP_HOST || '').trim();
  const smtpPort = Number((process.env.SMTP_PORT || '587').trim());
  const smtpUser = (process.env.SMTP_USER || '').trim();
  const smtpPass = (process.env.SMTP_PASS || '').trim();
  const smtpFromAddress =
    (process.env.SMTP_FROM || '').trim() || smtpUser || senderEmail || 'no-reply@suminoaapico.com';
  const formattedFrom = `${senderDisplayName.replace(/["<>]/g, '')} <${smtpFromAddress}>`;
  const effectiveReplyTo = senderEmail || smtpFromAddress;

  const defaultPortal = 'https://dar-sat-online.netlify.app/';
  const resolvedPortalUrl = safeHttpUrl(portalUrl, defaultPortal);
  const resolvedSystemUrl = safeHttpUrl(systemUrl, resolvedPortalUrl);
  const resolvedApprovalUrl = safeHttpUrl(approvalUrl, `${resolvedPortalUrl}?tab=approval`);

  const cardDarNo = darDetails?.darNo || darNo || 'DAR-PENDING';
  const cardDocNo = darDetails?.docNo || '-';
  const cardDocName = darDetails?.docName || '-';
  const cardDept = darDetails?.deptLabel || darDetails?.department || '-';
  const cardStatus = darDetails?.statusCombined || darDetails?.statusTh || darDetails?.status || 'รอดำเนินการ';
  const cardBadgeBg = darDetails?.badgeBg || '#fef3c7';
  const cardBadgeText = darDetails?.badgeText || '#b45309';
  const cardBadgeBorder = darDetails?.badgeBorder || '#fcd34d';
  const cardDetailsText = darDetails?.details || '-';
  const cardSignature =
    sender?.signatureText ||
    `Best Regards.\n${senderDisplayName}\n${senderEmail ? `Email : ${senderEmail}` : ''}`;

  const flexHtmlEmail = `<!DOCTYPE html>
<html lang="th">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>${escapeHtml(finalSubject)}</title>
</head>
<body style="margin:0;padding:0;background-color:#eef6fc;font-family:'Segoe UI','Noto Sans Thai',Tahoma,Arial,sans-serif;color:#1e293b;">
  <table role="presentation" cellpadding="0" cellspacing="0" border="0" width="100%" style="background-color:#eef6fc;padding:24px 12px;">
    <tr>
      <td align="center">
        <table role="presentation" cellpadding="0" cellspacing="0" border="0" width="600" style="max-width:600px;width:100%;background-color:#ffffff;border-radius:16px;border:1px solid #bae6fd;overflow:hidden;box-shadow:0 4px 14px rgba(14,116,144,0.08);">
          <tr>
            <td style="background:linear-gradient(135deg,#0284c7 0%,#0ea5e9 100%);background-color:#0284c7;padding:20px 24px;color:#ffffff;">
              <table role="presentation" cellpadding="0" cellspacing="0" border="0" width="100%">
                <tr>
                  <td style="font-size:11px;font-weight:700;letter-spacing:0.06em;text-transform:uppercase;color:#e0f2fe;">
                    SUMINO AAPICO · QMS DAR ONLINE
                  </td>
                  <td align="right">
                    <span style="display:inline-block;background-color:rgba(255,255,255,0.22);border:1px solid rgba(255,255,255,0.35);color:#ffffff;font-family:Consolas,monospace;font-size:11px;font-weight:700;padding:4px 10px;border-radius:999px;">
                      ${escapeHtml(String(cardDarNo))}
                    </span>
                  </td>
                </tr>
              </table>
              <h1 style="margin:8px 0 0 0;font-size:18px;line-height:1.35;font-weight:800;color:#ffffff;">
                แจ้งเตือนคำร้องขอดำเนินการด้านเอกสาร (DAR)
              </h1>
              <div style="margin-top:3px;font-size:12px;color:#e0f2fe;">
                Document Action Request Notification
              </div>
            </td>
          </tr>
          <tr>
            <td style="padding:20px 24px 12px 24px;">
              <p style="margin:0 0 14px 0;font-size:13px;line-height:1.6;color:#334155;">
                เรียน ผู้ที่เกี่ยวข้องทุกท่าน / Dear All Stakeholders,<br />
                ระบบควบคุมเอกสารคุณภาพ QMS ขอแจ้งรายละเอียดคำร้องด้านเอกสารเพื่อโปรดตรวจสอบและดำเนินการ:
              </p>
              <table role="presentation" cellpadding="0" cellspacing="0" border="0" width="100%" style="background-color:#f8fafc;border:1px solid #e2e8f0;border-radius:12px;padding:4px 16px;">
                <tr>
                  <td style="padding:10px 0;border-bottom:1px solid #e2e8f0;font-size:12px;color:#64748b;font-weight:600;width:42%;">สถานะปัจจุบัน / Status</td>
                  <td align="right" style="padding:10px 0;border-bottom:1px solid #e2e8f0;">
                    <span style="display:inline-block;background-color:${cardBadgeBg};color:${cardBadgeText};border:1px solid ${cardBadgeBorder};font-size:11px;font-weight:700;padding:4px 10px;border-radius:999px;">
                      ${escapeHtml(String(cardStatus))}
                    </span>
                  </td>
                </tr>
                <tr>
                  <td style="padding:9px 0;border-bottom:1px solid #e2e8f0;font-size:12px;color:#64748b;font-weight:600;">เลขที่คำร้อง (DAR No.)</td>
                  <td align="right" style="padding:9px 0;border-bottom:1px solid #e2e8f0;font-family:Consolas,monospace;font-size:12.5px;font-weight:700;color:#0f172a;">${escapeHtml(String(cardDarNo))}</td>
                </tr>
                <tr>
                  <td style="padding:9px 0;border-bottom:1px solid #e2e8f0;font-size:12px;color:#64748b;font-weight:600;">หมายเลขเอกสาร (Doc No.)</td>
                  <td align="right" style="padding:9px 0;border-bottom:1px solid #e2e8f0;font-family:Consolas,monospace;font-size:12.5px;font-weight:700;color:#0369a1;">${escapeHtml(String(cardDocNo))}</td>
                </tr>
                <tr>
                  <td style="padding:9px 0;border-bottom:1px solid #e2e8f0;font-size:12px;color:#64748b;font-weight:600;">ชื่อเอกสาร (Doc Name)</td>
                  <td align="right" style="padding:9px 0;border-bottom:1px solid #e2e8f0;font-size:12.5px;font-weight:700;color:#0f172a;">${escapeHtml(String(cardDocName))}</td>
                </tr>
                <tr>
                  <td style="padding:9px 0;font-size:12px;color:#64748b;font-weight:600;">ฝ่าย / แผนก (Department)</td>
                  <td align="right" style="padding:9px 0;font-size:12.5px;font-weight:600;color:#334155;">${escapeHtml(String(cardDept))}</td>
                </tr>
              </table>
              <div style="margin-top:14px;background-color:#f0f9ff;border:1px solid #bae6fd;border-radius:10px;padding:12px 14px;">
                <div style="font-size:11px;font-weight:700;color:#0369a1;text-transform:uppercase;margin-bottom:4px;">รายละเอียด / Details</div>
                <div style="font-size:12.5px;line-height:1.55;color:#1e293b;white-space:pre-line;">${escapeHtml(String(cardDetailsText))}</div>
              </div>
              ${customNote ? `<div style="margin-top:12px;background-color:#fffbeb;border:1px solid #fde68a;border-radius:10px;padding:10px 14px;font-size:12px;color:#78350f;"><strong>หมายเหตุเพิ่มเติม / Note:</strong> ${escapeHtml(String(customNote))}</div>` : ''}
            </td>
          </tr>
          <tr>
            <td style="padding:8px 24px 20px 24px;">
              <table role="presentation" cellpadding="0" cellspacing="0" border="0" width="100%">
                <tr>
                  <td align="center" style="padding-bottom:10px;">
                    <a href="${escapeHtml(resolvedApprovalUrl)}" target="_blank" rel="noreferrer" style="display:block;width:100%;box-sizing:border-box;background-color:#059669;color:#ffffff;text-decoration:none;font-weight:700;font-size:13px;padding:12px 18px;border-radius:10px;text-align:center;">
                      ✓ กดเข้าหน้าอนุมัติเอกสาร / Approve Document
                    </a>
                  </td>
                </tr>
                <tr>
                  <td>
                    <table role="presentation" cellpadding="0" cellspacing="0" border="0" width="100%">
                      <tr>
                        <td width="49%" style="padding-right:5px;">
                          <a href="${escapeHtml(resolvedSystemUrl)}" target="_blank" rel="noreferrer" style="display:block;box-sizing:border-box;background-color:#0284c7;color:#ffffff;text-decoration:none;font-weight:700;font-size:12px;padding:10px 12px;border-radius:10px;text-align:center;">
                            เปิดดูคำร้องเอกสาร / View Request
                          </a>
                        </td>
                        <td width="49%" style="padding-left:5px;">
                          <a href="${escapeHtml(resolvedPortalUrl)}" target="_blank" rel="noreferrer" style="display:block;box-sizing:border-box;background-color:#ffffff;color:#0369a1;border:1px solid #7dd3fc;text-decoration:none;font-weight:700;font-size:12px;padding:9px 12px;border-radius:10px;text-align:center;">
                            เข้าสู่ระบบ / Portal Login
                          </a>
                        </td>
                      </tr>
                    </table>
                  </td>
                </tr>
              </table>
            </td>
          </tr>
          <tr>
            <td style="background-color:#f8fafc;border-top:1px solid #e2e8f0;padding:16px 24px;">
              <div style="font-size:11.5px;line-height:1.6;color:#475569;white-space:pre-line;">${escapeHtml(cardSignature)}</div>
            </td>
          </tr>
        </table>
      </td>
    </tr>
  </table>
</body>
</html>`;

  const smtpConfigured = Boolean(smtpHost && smtpUser && smtpPass);
  let deliveryMode: 'smtp' | 'mailto' = 'mailto';
  if (smtpConfigured) {
    try {
      const transporter = nodemailer.createTransport({
        host: smtpHost,
        port: smtpPort,
        secure: smtpPort === 465,
        auth: { user: smtpUser, pass: smtpPass },
        connectionTimeout: 8000,
        greetingTimeout: 8000,
        socketTimeout: 10000
      });

      await transporter.sendMail({
        from: formattedFrom,
        replyTo: effectiveReplyTo,
        to: uniqueEmails.join(', '),
        subject: finalSubject,
        text: finalMessage,
        html: flexHtmlEmail
      });
      deliveryMode = 'smtp';
    } catch (smtpErr: any) {
      return {
        statusCode: 500,
        headers: CORS_HEADERS,
        body: JSON.stringify({ error: 'SMTP dispatch failed: ' + smtpErr.message })
      };
    }
  }

  const timestamp = new Date().toISOString();
  const safeBody = finalMessage.length > 1750 ? `${finalMessage.slice(0, 1750)}\n...` : finalMessage;
  const mailtoUrl = `mailto:${uniqueEmails.join(',')}?subject=${encodeURIComponent(finalSubject)}&body=${encodeURIComponent(safeBody)}`;

  return {
    statusCode: 200,
    headers: CORS_HEADERS,
    body: JSON.stringify({
      success: true,
      mode: deliveryMode,
      smtpConfigured,
      recipientCount: uniqueEmails.length,
      recipients: uniqueEmails,
      recipientNames: recipientNames || [],
      timestamp,
      mailtoUrl,
      hasAttachment: false
    })
  };
}
