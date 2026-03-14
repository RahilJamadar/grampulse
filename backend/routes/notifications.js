const express = require("express");
const router = express.Router();
const Officer = require("../models/Officer");
const Report = require("../models/Report");
const sendEmail = require("../utils/sendEmail");

router.post("/notify-officer", async (req, res) => {
    try {
        const { officerId, reportId } = req.body;
        const officer = await Officer.findById(officerId);
        const report = await Report.findById(reportId);

        if (!officer || !report) {
            return res.status(404).json({ error: "Officer or report not found" });
        }

        // Construct Google Maps Link
        const mapLink = report.location 
            ? `https://www.google.com/maps?q=${report.location.lat},${report.location.lng}`
            : "#";

        await sendEmail({
            to: officer.email,
            subject: `⚠️ ACTION REQUIRED: ${report.title} [${report.category}]`,
            text: `Hi ${officer.name},\n\nYou have been assigned a new civic issue.\n\nTitle: ${report.title}\nCategory: ${report.category}\nLocation: ${mapLink}\n\nPlease attend to this issue as soon as possible.`,
            html: `
                <div style="font-family: sans-serif; max-width: 600px; color: #333; line-height: 1.6;">
                    <div style="background-color: #ffb000; padding: 20px; text-align: center;">
                        <h2 style="margin: 0; color: #000;">New Task Assigned</h2>
                    </div>
                    
                    <div style="padding: 20px; border: 1px solid #eee;">
                        <p>Hi <strong>${officer.name}</strong>,</p>
                        <p>A new civic report has been assigned to you. Since you do not have a portal login, please use the details below to handle the task:</p>
                        
                        <div style="background: #f9f9f9; padding: 15px; border-radius: 8px; margin: 20px 0;">
                            <h3 style="margin-top: 0; color: #ffb000;">${report.title}</h3>
                            <p><strong>Category:</strong> ${report.category}</p>
                            <p><strong>Description:</strong> ${report.description}</p>
                            <p><strong>Location:</strong> <a href="${mapLink}" style="color: #007bff;">View on Google Maps</a></p>
                        </div>

                        ${report.imageUrl ? `
                        <div style="margin-bottom: 20px;">
                            <p><strong>Evidence Photo:</strong></p>
                            <img src="cid:reportImage" style="width: 100%; max-width: 400px; border-radius: 8px;" />
                        </div>` : ''}

                        <p style="margin-top: 30px;"><strong>Next Steps:</strong></p>
                        <ul style="padding-left: 20px;">
                            <li>Visit the location mentioned above.</li>
                            <li>Take necessary action to resolve the issue.</li>
                            <li>Reply to this email or contact the Panchayat Admin once resolved.</li>
                        </ul>

                        <hr style="border: 0; border-top: 1px solid #eee; margin: 30px 0;" />
                        <p style="font-size: 12px; color: #999; text-align: center;">
                            Automated notification from <strong>GramPulse Goa</strong>.
                        </p>
                    </div>
                </div>
            `,
            attachments: report.imageUrl
                ? [
                    {
                        filename: "evidence.jpg",
                        path: report.imageUrl,
                        cid: "reportImage", 
                    },
                ]
                : [],
        });

        res.json({ success: true });
    } catch (err) {
        console.error("Email send error:", err);
        res.status(500).json({ error: "Failed to send email" });
    }
});

module.exports = router;