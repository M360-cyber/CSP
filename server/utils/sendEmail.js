const nodemailer = require("nodemailer");

/*
========================================
SEND EMAIL
========================================
Uses Gmail via nodemailer. Requires EMAIL_USER and EMAIL_PASS in your
.env file. EMAIL_PASS must be a Gmail "App Password", NOT your normal
Gmail password (Google blocks normal passwords for this) - see the
setup note this function returns if it fails.

If email isn't configured at all, we don't crash the request - we log
the reset link straight to the server console instead, so you can still
test and demo the feature locally without setting up real email.
*/

async function sendEmail({ to, subject, html }) {
  if (!process.env.EMAIL_USER || !process.env.EMAIL_PASS) {
    console.log("=================================");
    console.log("EMAIL NOT CONFIGURED - printing content instead:");
    console.log(`To: ${to}`);
    console.log(`Subject: ${subject}`);
    console.log(html);
    console.log("=================================");
    return { sent: false, reason: "Email not configured (EMAIL_USER/EMAIL_PASS missing in .env)" };
  }

  try {
    const transporter = nodemailer.createTransport({
      service: "gmail",
      auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASS,
      },
    });

    await transporter.sendMail({
      from: `"Secure Campus Network" <${process.env.EMAIL_USER}>`,
      to,
      subject,
      html,
    });

    return { sent: true };
  } catch (error) {
    console.error("Email send failed:", error.message);
    console.log("Falling back to console log of the email content:");
    console.log(html);
    return { sent: false, reason: error.message };
  }
}

module.exports = sendEmail;