import nodemailer from "nodemailer";

export async function sendOtpEmail(email, code) {
  const configured = process.env.SMTP_USER && process.env.SMTP_PASS;
  if (!configured) {
    if (process.env.NODE_ENV !== "production") {
      console.log(`\n[DEV ONLY] Eduvia OTP for ${email}: ${code}\n`);
      return;
    }
    throw new Error("Email service is not configured.");
  }
  const transporter = nodemailer.createTransport({
    host: process.env.SMTP_HOST,
    port: Number(process.env.SMTP_PORT || 587),
    secure: process.env.SMTP_SECURE === "true",
    auth: { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS }
  });
  await transporter.sendMail({
    from: process.env.EMAIL_FROM || process.env.SMTP_USER,
    to: email,
    subject: "Your Eduvia verification code",
    html: `<div style="font-family:Arial;padding:24px"><h2>Welcome to Eduvia</h2><p>Your verification code is:</p><h1 style="letter-spacing:8px">${code}</h1><p>This code expires in 10 minutes.</p></div>`
  });
}
