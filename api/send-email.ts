interface VercelReq {
  method?: string;
  body?: {
    to?: string | string[];
    subject?: string;
    html?: string;
    turnstileToken?: string;
  };
}

interface VercelRes {
  status: (code: number) => VercelRes;
  json: (data: unknown) => void;
}

export default async function handler(req: VercelReq, res: VercelRes) {
  if (req.method !== 'POST') {
    res.status(405).json({ error: 'Method not allowed' });
    return;
  }

  const resendKey = process.env.RESEND_API_KEY;
  const fromEmail =
    process.env.RESEND_FROM_EMAIL || 'AIHER StudentConnect <noreply@aiher.edu.in>';

  if (!resendKey) {
    res.status(500).json({ error: 'RESEND_API_KEY is not configured' });
    return;
  }

  // Optional Cloudflare Turnstile server-side verification
  const turnstileSecret = process.env.TURNSTILE_SECRET_KEY;
  if (turnstileSecret && req.body?.turnstileToken) {
    const verifyRes = await fetch(
      'https://challenges.cloudflare.com/turnstile/v0/siteverify',
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          secret: turnstileSecret,
          response: req.body.turnstileToken,
        }),
      }
    );
    const verifyData = (await verifyRes.json()) as { success?: boolean };
    if (!verifyData.success) {
      res.status(403).json({ error: 'Cloudflare Turnstile verification failed' });
      return;
    }
  }

  const { to, subject, html } = req.body ?? {};
  if (!to || !subject || !html) {
    res.status(400).json({ error: 'Missing required fields: to, subject, html' });
    return;
  }

  const response = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${resendKey}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      from: fromEmail,
      to: Array.isArray(to) ? to : [to],
      subject,
      html,
    }),
  });

  const data = await response.json();
  if (!response.ok) {
    res.status(response.status).json({ error: 'Resend API error', details: data });
    return;
  }

  res.status(200).json({ ok: true, id: data.id });
}
