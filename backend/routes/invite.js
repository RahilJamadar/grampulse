const express = require("express");
const router = express.Router();
const nodemailer = require("nodemailer");
const os = require("os");

function getLocalIP() {
  const interfaces = os.networkInterfaces();
  for (const name of Object.keys(interfaces)) {
    for (const iface of interfaces[name]) {
      if (iface.family === "IPv4" && !iface.internal) {
        return iface.address;
      }
    }
  }
  return "localhost"; // fallback
}


router.post("/invite-admin", async (req, res) => {
  const { email, password, panchayatCode } = req.body;
  if (!email || !password || !panchayatCode) {
    return res.status(400).json({ error: "Missing fields" });
  }

  try {
    const ip = getLocalIP(); // ✅ gets your LAN IP
    const loginURL = `http://${ip}:3000/admin/login`; // adjust port if needed

    const transporter = nodemailer.createTransport({
      service: "gmail",
      auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASS,
      },
    });

    const mailOptions = {
      from: `"GramPulse" <${process.env.EMAIL_USER}>`,
      to: email,
      subject: "Your GramPulse Admin Account",
      html: `
        <p>You've been invited to GramPulse as a Panchayat Admin.</p>
        <p><strong>Login:</strong> <a href="${loginURL}">${loginURL}</a></p>
        <p><strong>Email:</strong> ${email}</p>
        <p><strong>Temporary Password:</strong> ${password}</p>
        <p><strong>Panchayat Code:</strong> ${panchayatCode}</p>
        <p>Please log in and update your password immediately.</p>
      `,
    };

    await transporter.sendMail(mailOptions);
    res.json({ success: true });
  } catch (err) {
    console.error("Invite error:", err);
    res.status(500).json({ error: "Failed to send invite email" });
  }
});
module.exports = router;