function escapeHtml(text: string): string {
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

export function buildWelcomeEmailHtml({
  name,
  email,
  portalUrl,
}: {
  name: string;
  email: string;
  portalUrl: string;
}): string {
  const logoUrl = `${portalUrl.replace(/\/$/, '')}/aiher-logo.jpg`;
  const safeName = escapeHtml(name || 'Student');
  const safeEmail = escapeHtml(email);

  return `<!doctype html>
<html>
  <body style="margin:0;padding:24px;background:#f9f8fb;font-family:Inter,Arial,sans-serif;color:#16141f;">
    <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="max-width:580px;margin:0 auto;background:#ffffff;border:1px solid #e4e1ea;border-radius:16px;overflow:hidden;">
      <tr>
        <td style="height:5px;background:linear-gradient(90deg,#0077b6 0%,#5e4fa2 50%,#c2185b 100%);"></td>
      </tr>
      <tr>
        <td style="padding:28px 28px 18px 28px;text-align:center;border-bottom:1px solid #e4e1ea;">
          <img src="${logoUrl}" alt="Adani Institute of Higher Education and Research" style="height:64px;width:auto;max-width:240px;object-fit:contain;" />
          <div style="margin-top:10px;font-size:11px;font-weight:700;letter-spacing:0.12em;text-transform:uppercase;color:#6633a8;">
            AIHER StudentConnect Portal
          </div>
        </td>
      </tr>
      <tr>
        <td style="padding:26px 28px;">
          <h1 style="margin:0 0 12px 0;font-size:22px;line-height:1.25;color:#16141f;">
            Welcome to AIHER StudentConnect, ${safeName}!
          </h1>
          <p style="margin:0 0 16px 0;font-size:14px;line-height:1.6;color:#4b475a;">
            Your account (<strong>${safeEmail}</strong>) is now active. You can use the portal to draft formal university letters, fill &amp; print official R&amp;D publication forms, calculate SGPA/CGPA &amp; attendance, and track every request in real time.
          </p>
          <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="margin:18px 0;background:#f6f2fb;border:1px solid #d9c7ef;border-radius:12px;">
            <tr>
              <td style="padding:14px 16px;font-size:13px;line-height:1.6;color:#391e5b;">
                <strong>What you can do right away:</strong><br/>
                • Submit formal Academic, Leave, Document &amp; Permission letters<br/>
                • Fill &amp; print A4 Registration Fee Approval &amp; R&amp;D Processing Forms<br/>
                • Track approvals, official remarks, and On-Air Admin notices
              </td>
            </tr>
          </table>
          <div style="margin-top:22px;text-align:center;">
            <a href="${portalUrl}" style="display:inline-block;padding:12px 26px;background:#6633a8;color:#ffffff;text-decoration:none;font-size:14px;font-weight:600;border-radius:999px;border:1.5px solid #16141f;">
              Open AIHER StudentConnect →
            </a>
          </div>
        </td>
      </tr>
      <tr>
        <td style="padding:16px 28px;background:#f9f8fb;border-top:1px solid #e4e1ea;text-align:center;font-size:11px;color:#706b82;">
          Adani Institute of Higher Education and Research (Deemed to be University) · StudentConnect
        </td>
      </tr>
    </table>
  </body>
</html>`;
}

export function buildApplicationStatusEmailHtml({
  studentName,
  appId,
  subject,
  status,
  remark,
  portalUrl,
}: {
  studentName: string;
  appId: string;
  subject: string;
  status: string;
  remark: string;
  portalUrl: string;
}): string {
  const logoUrl = `${portalUrl.replace(/\/$/, '')}/aiher-logo.jpg`;
  return `<!doctype html>
<html>
  <body style="margin:0;padding:24px;background:#f9f8fb;font-family:Inter,Arial,sans-serif;color:#16141f;">
    <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="max-width:580px;margin:0 auto;background:#ffffff;border:1px solid #e4e1ea;border-radius:16px;overflow:hidden;">
      <tr>
        <td style="height:5px;background:linear-gradient(90deg,#0077b6 0%,#5e4fa2 50%,#c2185b 100%);"></td>
      </tr>
      <tr>
        <td style="padding:22px 28px;border-bottom:1px solid #e4e1ea;">
          <img src="${logoUrl}" alt="AIHER" style="height:48px;width:auto;object-fit:contain;" />
        </td>
      </tr>
      <tr>
        <td style="padding:24px 28px;">
          <div style="font-size:11px;font-weight:700;letter-spacing:0.1em;text-transform:uppercase;color:#6633a8;">
            Application Update · ${escapeHtml(appId)}
          </div>
          <h2 style="margin:8px 0 12px 0;font-size:19px;color:#16141f;">
            ${escapeHtml(subject)}
          </h2>
          <p style="margin:0 0 14px 0;font-size:14px;color:#4b475a;">
            Hello ${escapeHtml(studentName)}, your request status is now:
            <strong style="color:#6633a8;">${escapeHtml(status)}</strong>
          </p>
          <div style="padding:12px 14px;background:#f9f8fb;border:1px solid #e4e1ea;border-radius:10px;font-size:13px;color:#16141f;">
            <strong>Remark:</strong> ${escapeHtml(remark)}
          </div>
          <div style="margin-top:20px;">
            <a href="${portalUrl}" style="display:inline-block;padding:10px 22px;background:#6633a8;color:#ffffff;text-decoration:none;font-size:13px;font-weight:600;border-radius:999px;">
              View in Portal →
            </a>
          </div>
        </td>
      </tr>
    </table>
  </body>
</html>`;
}

export async function sendPortalEmail(payload: {
  to: string | string[];
  subject: string;
  html: string;
}): Promise<boolean> {
  try {
    const res = await fetch('/api/send-email', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    return res.ok;
  } catch {
    return false;
  }
}
