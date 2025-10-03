import { Resend } from 'resend';

let connectionSettings: any;

async function getCredentials() {
  const hostname = process.env.REPLIT_CONNECTORS_HOSTNAME;
  const xReplitToken = process.env.REPL_IDENTITY 
    ? 'repl ' + process.env.REPL_IDENTITY 
    : process.env.WEB_REPL_RENEWAL 
    ? 'depl ' + process.env.WEB_REPL_RENEWAL 
    : null;

  if (!xReplitToken) {
    throw new Error('X_REPLIT_TOKEN not found for repl/depl');
  }

  connectionSettings = await fetch(
    'https://' + hostname + '/api/v2/connection?include_secrets=true&connector_names=resend',
    {
      headers: {
        'Accept': 'application/json',
        'X_REPLIT_TOKEN': xReplitToken
      }
    }
  ).then(res => res.json()).then(data => data.items?.[0]);

  if (!connectionSettings || (!connectionSettings.settings.api_key)) {
    throw new Error('Resend not connected');
  }
  return {
    apiKey: connectionSettings.settings.api_key, 
    fromEmail: connectionSettings.settings.from_email
  };
}

async function getUncachableResendClient() {
  const { apiKey, fromEmail } = await getCredentials();
  return {
    client: new Resend(apiKey),
    fromEmail: fromEmail
  };
}

export async function sendPasswordResetEmail(
  toEmail: string, 
  resetToken: string, 
  userName?: string
): Promise<void> {
  try {
    const { client, fromEmail } = await getUncachableResendClient();
    
    const baseUrl = process.env.REPLIT_DOMAINS 
      ? `https://${process.env.REPLIT_DOMAINS.split(',')[0]}`
      : 'http://localhost:5000';
    
    const resetLink = `${baseUrl}/reset-password?token=${resetToken}`;
    
    const htmlContent = `
<!DOCTYPE html>
<html lang="pt-BR">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Redefinir Senha - FinanceIA</title>
</head>
<body style="margin: 0; padding: 0; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif; background-color: #f5f5f5;">
  <table role="presentation" style="width: 100%; border-collapse: collapse; background-color: #f5f5f5;">
    <tr>
      <td align="center" style="padding: 40px 0;">
        <table role="presentation" style="width: 600px; max-width: 100%; border-collapse: collapse; background-color: #ffffff; border-radius: 8px; box-shadow: 0 2px 8px rgba(0,0,0,0.05);">
          
          <!-- Header -->
          <tr>
            <td style="padding: 40px 40px 30px; text-align: center; border-bottom: 1px solid #e5e5e5;">
              <div style="display: inline-flex; align-items: center; justify-content: center; gap: 8px;">
                <div style="width: 48px; height: 48px; background: linear-gradient(135deg, #1e3a8a 0%, #3b82f6 100%); border-radius: 12px; display: inline-flex; align-items: center; justify-content: center;">
                  <svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                    <path d="M22 12L18 8V11H3V13H18V16L22 12Z" fill="white"/>
                    <path d="M16 17V19C16 19.5304 15.7893 20.0391 15.4142 20.4142C15.0391 20.7893 14.5304 21 14 21H5C4.46957 21 3.96086 20.7893 3.58579 20.4142C3.21071 20.0391 3 19.5304 3 19V5C3 4.46957 3.21071 3.96086 3.58579 3.58579C3.96086 3.21071 4.46957 3 5 3H14C14.5304 3 15.0391 3.21071 15.4142 3.58579C15.7893 3.96086 16 4.46957 16 5V7" stroke="white" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
                  </svg>
                </div>
                <span style="font-size: 28px; font-weight: 700; color: #0f172a; letter-spacing: -0.5px;">FinanceIA</span>
              </div>
            </td>
          </tr>
          
          <!-- Content -->
          <tr>
            <td style="padding: 40px;">
              <h1 style="margin: 0 0 16px; font-size: 24px; font-weight: 600; color: #0f172a; line-height: 1.4;">
                Redefinir sua senha
              </h1>
              
              ${userName ? `<p style="margin: 0 0 24px; font-size: 16px; color: #64748b; line-height: 1.6;">Olá, ${userName}!</p>` : ''}
              
              <p style="margin: 0 0 24px; font-size: 16px; color: #64748b; line-height: 1.6;">
                Recebemos uma solicitação para redefinir a senha da sua conta FinanceIA. 
                Clique no botão abaixo para criar uma nova senha:
              </p>
              
              <!-- Button -->
              <table role="presentation" style="width: 100%; border-collapse: collapse; margin: 32px 0;">
                <tr>
                  <td align="center">
                    <a href="${resetLink}" 
                       style="display: inline-block; padding: 14px 32px; background: linear-gradient(135deg, #1e3a8a 0%, #3b82f6 100%); color: #ffffff; text-decoration: none; border-radius: 6px; font-weight: 600; font-size: 16px; letter-spacing: 0.3px; box-shadow: 0 4px 12px rgba(30, 58, 138, 0.2);">
                      Redefinir Senha
                    </a>
                  </td>
                </tr>
              </table>
              
              <p style="margin: 24px 0 0; font-size: 14px; color: #64748b; line-height: 1.6;">
                Ou copie e cole este link no seu navegador:
              </p>
              <p style="margin: 8px 0 0; font-size: 13px; color: #94a3b8; word-break: break-all; background-color: #f8fafc; padding: 12px; border-radius: 4px; border: 1px solid #e2e8f0;">
                ${resetLink}
              </p>
              
              <!-- Info Box -->
              <div style="margin-top: 32px; padding: 16px; background-color: #fef3c7; border-left: 4px solid #f59e0b; border-radius: 4px;">
                <p style="margin: 0; font-size: 14px; color: #92400e; line-height: 1.6;">
                  <strong>Importante:</strong> Este link expira em 1 hora por segurança.
                </p>
              </div>
              
              <p style="margin: 24px 0 0; font-size: 14px; color: #94a3b8; line-height: 1.6;">
                Se você não solicitou a redefinição de senha, ignore este email. 
                Sua senha permanecerá inalterada.
              </p>
            </td>
          </tr>
          
          <!-- Footer -->
          <tr>
            <td style="padding: 30px 40px; background-color: #f8fafc; border-top: 1px solid #e5e5e5; border-radius: 0 0 8px 8px;">
              <p style="margin: 0 0 8px; font-size: 13px; color: #94a3b8; text-align: center;">
                Este é um email automático, por favor não responda.
              </p>
              <p style="margin: 0; font-size: 13px; color: #cbd5e1; text-align: center;">
                © ${new Date().getFullYear()} FinanceIA. Análise Financeira com Inteligência Artificial.
              </p>
            </td>
          </tr>
          
        </table>
      </td>
    </tr>
  </table>
</body>
</html>
    `;

    const textContent = `
Redefinir sua senha - FinanceIA

${userName ? `Olá, ${userName}!` : 'Olá!'}

Recebemos uma solicitação para redefinir a senha da sua conta FinanceIA.

Clique no link abaixo para criar uma nova senha:
${resetLink}

IMPORTANTE: Este link expira em 1 hora por segurança.

Se você não solicitou a redefinição de senha, ignore este email. Sua senha permanecerá inalterada.

---
Este é um email automático, por favor não responda.
© ${new Date().getFullYear()} FinanceIA. Análise Financeira com Inteligência Artificial.
    `;

    await client.emails.send({
      from: 'onboarding@resend.dev',
      to: toEmail,
      subject: 'Redefinir sua senha - FinanceIA',
      html: htmlContent,
      text: textContent,
    });

    console.log(`Email de reset enviado com sucesso para: ${toEmail}`);
    
  } catch (error) {
    console.error('Erro ao enviar email de reset:', error);
    throw new Error('Falha ao enviar email de redefinição de senha');
  }
}
