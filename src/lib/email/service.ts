// lib/email/transporter.ts
import nodemailer from "nodemailer";

export const createEmailTransporter = () => {
  return nodemailer.createTransport({
    host: process.env.MAILTRAP_HOST!,
    port: Number(process.env.MAILTRAP_PORT!),
    secure: false,
    auth: {
      user: process.env.MAILTRAP_USER!,
      pass: process.env.MAILTRAP_PASS!,
    },
  });
};

export interface EmailTemplate {
  to: string;
  subject: string;
  text: string;
  html: string;
  from?: string;
}

export class EmailService {
  private transporter = createEmailTransporter();

  async sendEmail(template: EmailTemplate): Promise<void> {
    await this.transporter.sendMail({
      from: template.from || "no-reply@sprixle.com",
      ...template,
    });
  }

  createParentalConsentEmail(
    parentEmail: string,
    consentUrl: string
  ): EmailTemplate {
    return {
      to: parentEmail,
      subject: "Your Sprixle Parental Consent Request",
      text: `A minor has requested to join Sprixle. Please provide consent here: ${consentUrl}`,
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
          <h2 style="color: #223046;">Sprixle Parental Consent Request</h2>
          <p>A minor has requested to join <strong>Sprixle</strong>.</p>
          <p>Please review our terms and provide consent by clicking the button below:</p>
          <div style="text-align: center; margin: 30px 0;">
            <a href="${consentUrl}" 
               style="background-color: #6B8FBF; color: white; padding: 12px 24px; 
                      text-decoration: none; border-radius: 6px; display: inline-block;">
              Provide Consent
            </a>
          </div>
          <p style="color: #666; font-size: 14px;">
            If the button doesn't work, copy and paste this link: <br>
            <a href="${consentUrl}">${consentUrl}</a>
          </p>
          <hr style="margin: 30px 0; border: none; border-top: 1px solid #eee;">
          <p style="color: #666; font-size: 12px;">
            This email was sent by Sprixle. If you believe this was sent in error, please ignore this message.
          </p>
        </div>
      `,
    };
  }

  create2FAEmail(
    email: string,
    code: string,
    name: string = "User",
    role: string = "Admin"
  ): EmailTemplate {
    return {
      to: email,
      subject: "Your Sprixle Account Has Been Approved!",
      text: `Hi ${name}, your Sprixle account has been approved as ${role}! Your verification code is: ${code}`,
      html: `
        <div style="background: #e9eff1; min-height: 100vh; padding: 10px; margin: 0; font-family: Arial, sans-serif;">
          <div style="max-width: 600px; margin: 0 auto; padding: 0 16px;">
            <div style="text-align: center; padding-top: 40px;">
               <img 
                src="https://www.sprixle.com/images/modified_logo.png"
                width="122px"
                height="122px"
                alt="Logo"
                />
              <h1 style="font-size: 2.2rem; font-weight: 400; color: #222; margin: 0 0 8px 0; line-height: 1.2;">
                Hi <span style="font-weight: 700;">${name}</span>,
              </h1>
              <div style="font-size: 1.5rem; color: #222; font-weight: 400; margin-bottom: 40px;">
                your Sprixle account has been approved as ${role}!
              </div>
            </div>
            <div style="background: #fff; border-radius: 18px; box-shadow: 0 4px 24px rgba(39,52,69,0.07); padding: 40px 24px 32px 24px; margin-bottom: 40px; text-align: center;">
              <div style="display: inline-flex; justify-content: center; gap: 10px; margin-bottom: 32px;">
                ${code
                  .split("")
                  .map(
                    (digit) => `
                  <span style="width: 54px; height: 54px; border: 2px solid #cfd8e3; border-radius: 14px; font-size: 2rem; font-family: 'Menlo', 'Consolas', monospace; color: #273445; background: #fff; font-weight: 500; letter-spacing: 2px;">${digit}</span>
                `
                  )
                  .join("")}
              </div>
              <div style="font-size: 1rem; color: #273445; margin-bottom: 16px;">
                Your Sprixle account has been approved and you<br />can now log in on to your Sprixle account.
              </div>
              <hr style="margin: 24px auto; border: none; border-top: 1px solid #e5e7eb; width: 66%;" />
              <div style="font-size: 1rem; color: #273445; margin-bottom: 18px;">
                You can now access Sprixle online or on any device<br />by going to <a href="http://sprixle.com" style="color: #6B8FBF; text-decoration: underline;">www.sprixle.com</a>
              </div>
              <a href="http://sprixle.com/2fa?code=${encodeURIComponent(
                code
              )}" style="display: inline-block; width: 220px; background: #6B8FBF; color: #fff; font-weight: 600; font-size: 1rem; padding: 13px 0; border-radius: 8px; text-align: center; text-decoration: none; margin-top: 8px; letter-spacing: 0.5px;">
                Sign In &#8594;
              </a>
            </div>
            <div style="text-align: center; font-size: 0.85rem; color: #999; margin-bottom: 32px;">
              <span style="
                font-family: 'Plus Jakarta Sans', sans-serif;
                font-weight: 400;
                font-style: normal;
                font-size: 24px;
                line-height: 100%;
                letter-spacing: 0;
                text-align: center;
                display: block;
                color: #000000;
              ">
                Copyright © 2025
              </span>
            <div style="margin-top: 4px;">
              <img src="https://www.sprixle.com/images/Logo.png" width="139" height="42" alt="Sprixle Logo" style="vertical-align: middle;" />
            </div>
            <div style="font-family: Plus Jakarta Sans;
              font-weight: 400;
              font-style: Regular;
              font-size: 22px;
              leading-trim: NONE;
              line-height: 100%;
              letter-spacing: 0%;
              text-align: center;
              color: #5E5E5E;
              margin-top: 4px;
              ">
              Sprixle is your daily safe space for reflection and growth. More than a journal, it’s your smart companion for tracking progress and thriving on your terms.
            </div>
          </div>
          </div>
        </div>
      `,
    };
  }
}
