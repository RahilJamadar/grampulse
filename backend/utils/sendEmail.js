const nodemailer = require("nodemailer");

const transporter = nodemailer.createTransport({
  service: "gmail",
  auth: {
    user: "rahiljamadar87@gmail.com", // replace with your Gmail
    pass: "ppguxuslwggjncrl", // your app password
  },
});

const sendEmail = async ({ to, subject, text, html, attachments }) => {
  const mailOptions = {
    from: `"GramPulse"`,
    to,
    subject,
    text,
    html,
    attachments, // array of attachment objects
  };

  return transporter.sendMail(mailOptions);
};

module.exports = sendEmail;