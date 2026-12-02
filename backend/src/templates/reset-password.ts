const ORANGE = "#F97316";
const ORANGE_DARK = "#C2410C";
const ORANGE_SOFT = "#FFF7ED";

const escapeHtml = (value: string) =>
  value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");

type ResetPasswordTemplateOptions = {
  fullName: string;
  otp: string;
  expiresInMinutes: number;
};

export const resetPasswordTemplate = ({
  fullName,
  otp,
  expiresInMinutes,
}: ResetPasswordTemplateOptions) => {
  const safeName = escapeHtml(fullName);
  const digits = otp
    .split("")
    .map(
      (digit) =>
        `<td style="width:44px;height:52px;border:1px solid #FDBA74;border-radius:8px;background:${ORANGE_SOFT};text-align:center;font-size:28px;font-weight:700;color:${ORANGE_DARK};font-family:Arial,sans-serif;">${escapeHtml(digit)}</td>`,
    )
    .join('<td style="width:8px;"></td>');

  return {
    subject: "Reset your Dineflow password",
    text: `Hi ${fullName}, your Dineflow password reset code is ${otp}. It expires in ${expiresInMinutes} minutes.`,
    html: `<!DOCTYPE html>
<html lang="en">
  <body style="margin:0;padding:0;background:#FFF7ED;">
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#FFF7ED;padding:32px 12px;">
      <tr>
        <td align="center">
          <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:480px;background:#ffffff;border-radius:16px;overflow:hidden;border:1px solid #FFEDD5;">
            <tr>
              <td style="background:${ORANGE};padding:28px 32px;">
                <p style="margin:0;font-family:Arial,sans-serif;font-size:14px;letter-spacing:1px;color:#FFEDD5;">DINEFLOW</p>
                <h1 style="margin:8px 0 0;font-family:Arial,sans-serif;font-size:24px;line-height:1.3;color:#ffffff;">Reset your password</h1>
              </td>
            </tr>
            <tr>
              <td style="padding:32px;">
                <p style="margin:0 0 12px;font-family:Arial,sans-serif;font-size:16px;color:#431407;">Hi ${safeName},</p>
                <p style="margin:0 0 24px;font-family:Arial,sans-serif;font-size:15px;line-height:1.6;color:#7C2D12;">Use this code to choose a new password. It expires in ${expiresInMinutes} minutes.</p>
                <table role="presentation" cellpadding="0" cellspacing="0" style="margin:0 auto 24px;">
                  <tr>${digits}</tr>
                </table>
                <p style="margin:0;font-family:Arial,sans-serif;font-size:13px;line-height:1.6;color:#9A3412;">If you did not ask to reset your password, you can ignore this email.</p>
              </td>
            </tr>
          </table>
        </td>
      </tr>
    </table>
  </body>
</html>`,
  };
};
