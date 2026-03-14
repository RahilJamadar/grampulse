const nodemailer = require("nodemailer");

const transporter = nodemailer.createTransport({
  service: "gmail",
  host: "smtp.gmail.com",
  port: 465,
  secure: true, 
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASS, 
  },
});

// Verify connection
transporter.verify((error, success) => {
  if (error) {
    console.error("❌ Mailer Connection Error:", error);
  } else {
    console.log("🚀 Mailer is ready to send messages");
  }
});

const sendStatusUpdateEmail = async (to, title, newStatus) => {
  if (!to || !to.includes("@")) return;
  const mailOptions = {
    from: `"GramPulse Support" <${process.env.EMAIL_USER}>`,
    to,
    subject: `Report Update: ${title}`,
    html: `
      <div style="font-family: sans-serif; padding: 20px; border: 1px solid #eee;">
        <h2 style="color: #F59E0B;">🛡️ Status Update</h2>
        <p>Your report <strong>${title}</strong> is now: <strong>${newStatus}</strong></p>
        <p>Thank you for your patience.</p>
      </div>
    `,
  };
  try { await transporter.sendMail(mailOptions); } catch (err) { console.error(err); }
};

// 2. UPDATED: Comprehensive Work Order Email for Officers
const sendAssignmentEmail = async (officerEmail, officerName, reportData) => {
  if (!officerEmail || !officerEmail.includes("@")) return;

  // Construct Google Maps Link
  const mapLink = reportData.location?.lat 
    ? `https://www.google.com/maps/search/?api=1&query=${reportData.location.lat},${reportData.location.lng}`
    : "#";

  const mailOptions = {
    from: `"GramPulse Dispatch" <${process.env.EMAIL_USER}>`,
    to: officerEmail,
    subject: `[ACTION REQUIRED] New Assignment: ${reportData.title}`,
    html: `
      <div style="font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; max-width: 600px; margin: auto; border: 1px solid #ddd; border-radius: 10px; overflow: hidden; color: #333;">
        <div style="background-color: #1a1a1a; color: #ffffff; padding: 20px; text-align: center;">
          <h1 style="margin: 0; font-size: 24px;">GramPulse Work Order</h1>
          <p style="margin: 5px 0 0; color: #F59E0B; font-weight: bold; text-transform: uppercase;">New Case Assigned</p>
        </div>

        <div style="padding: 25px; background-color: #ffffff;">
          <p>Hello <strong>${officerName}</strong>,</p>
          <p>You have been assigned the following community issue. Please review the details below carefully.</p>
          
          <div style="background-color: #f8f9fa; border-left: 4px solid #F59E0B; padding: 15px; margin: 20px 0;">
            <h3 style="margin-top: 0; color: #1a1a1a;">${reportData.title}</h3>
            <p><strong>Category:</strong> ${reportData.category}</p>
            <p><strong>Urgency Score:</strong> <span style="color: #d9534f; font-weight: bold;">${reportData.urgencyScore || 'N/A'}/10</span></p>
            <p><strong>Deadline:</strong> ${reportData.deadline ? new Date(reportData.deadline).toLocaleString() : "Immediate Action"}</p>
          </div>

          <h4 style="text-transform: uppercase; color: #666; font-size: 12px; margin-bottom: 5px;">Description</h4>
          <p style="line-height: 1.6; background: #fff8ef; padding: 10px; border-radius: 5px;">${reportData.description}</p>

          ${reportData.imageUrl ? `
            <h4 style="text-transform: uppercase; color: #666; font-size: 12px; margin-top: 25px; margin-bottom: 5px;">Visual Evidence</h4>
            <img src="${reportData.imageUrl}" style="width: 100%; border-radius: 8px; margin-bottom: 20px; box-shadow: 0 2px 5px rgba(0,0,0,0.1);" alt="Incident Image" />
          ` : ''}

          <div style="text-align: center; margin: 30px 0;">
            <a href="${mapLink}" style="background-color: #3B82F6; color: white; padding: 12px 25px; text-decoration: none; border-radius: 5px; font-weight: bold; display: inline-block;">📍 View Location on Maps</a>
          </div>

          <div style="background-color: #fff4f4; border: 1px dashed #d9534f; padding: 15px; border-radius: 8px; text-align: center;">
            <h4 style="margin: 0; color: #d9534f;">⚠️ Reporting Instructions</h4>
            <p style="font-size: 14px; margin-bottom: 0;"><strong>Do not delete this email.</strong> Once you have resolved the issue, please <strong>reply directly to this email</strong> with a photo of the completed work or a status report so the Admin can mark it as resolved.</p>
          </div>
        </div>

        <div style="background-color: #f1f1f1; padding: 15px; text-align: center; font-size: 12px; color: #777;">
          GramPulse Digital Governance Platform © 2026
        </div>
      </div>
    `,
  };

  try {
    await transporter.sendMail(mailOptions);
    console.log(`✅ Assignment email sent to ${officerEmail}`);
  } catch (err) {
    console.error("❌ Email Send Error (Assignment):", err);
  }
};

module.exports = { sendStatusUpdateEmail, sendAssignmentEmail };