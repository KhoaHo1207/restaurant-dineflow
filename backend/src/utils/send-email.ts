import { env } from "@/config/env.js";
import { AppError } from "@/utils/app-error.js";
import { createTransport } from "nodemailer";

const transporter = createTransport({
  host: env.SMTP_HOST,
  port: env.SMTP_PORT,
  secure: env.SMTP_PORT === 465,
  auth: {
    user: env.SMTP_USER,
    pass: env.SMTP_SECRET,
  },
});

type SendEmailOptions = {
  to: string;
  subject: string;
  text: string;
  html?: string;
};

export const sendEmail = async ({
  to,
  subject,
  text,
  html,
}: SendEmailOptions) => {
  try {
    return await transporter.sendMail({
      from: `Dineflow <${env.SMTP_FROM_EMAIL}>`,
      to,
      subject,
      text,
      ...(html !== undefined ? { html } : {}),
    });
  } catch (error) {
    console.error(error);
    throw new AppError("Failed to send email", 500);
  }
};
