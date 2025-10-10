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

        await sendEmail({
            to: officer.email,
            subject: `New Report Assigned: ${report.title}`,
            text: `Hi ${officer.name},\n\nYou have been assigned a new report titled "${report.title}".\n\nPlease review it in your dashboard.\n\n- GramPulse`,
            html: `<p>Hi <strong>${officer.name}</strong>,</p><p>You have been assigned a new report titled "<strong>${report.title}</strong>".</p><p>Please review it in your dashboard.</p><p>– <em>GramPulse</em></p><img src="cid:reportImage"/>`,
            attachments: report.imageUrl
                ? [
                    {
                        filename: "report.jpg",
                        path: report.imageUrl, // must be a public URL or local path
                        cid: "reportImage", // same as used in HTML img src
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