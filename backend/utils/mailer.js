// utils/mailer.js
const nodemailer = require("nodemailer");

const transporter = nodemailer.createTransport({
  service: "gmail", // or your preferred provider
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASS,
  },
});

const sendStatusUpdateEmail = async (to, title, newStatus) => {
  if (!to || typeof to !== "string" || !to.includes("@")) {
    console.warn("❌ Email not sent: Invalid recipient address:", to);
    return;
  }

  const mailOptions = {
    from: `"GramPulse Updates" <${process.env.EMAIL_USER}>`,
    to,
    subject: `Update on your report: ${title}`,
    html: `
      <h2>🛡️ GramPulse Report Update</h2>
      <p>Your report titled <strong>${title}</strong> has been updated to:</p>
      <p style="font-size: 1.2rem; font-weight: bold;">${newStatus}</p>
      <p>Thank you for helping improve your community.</p>
    `,
  };

  await transporter.sendMail(mailOptions);
};

module.exports = { sendStatusUpdateEmail };