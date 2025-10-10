import { useState } from "react";
import { createUserWithEmailAndPassword } from "firebase/auth";
import { auth } from "../services/firebase";
import { toast } from "react-toastify";
import AdminNavbar from "./AdminNavbar";

function InviteAdmin() {
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [panchayatCode, setPanchayatCode] = useState("");
    const [created, setCreated] = useState(false);

    const getBackendURL = () => {
        const host = window.location.hostname;
        return `http://${host}:5000`;
    };

    const generatePassword = () => {
        const charset = "abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789!@#$%^&*";
        let pass = "";
        for (let i = 0; i < 12; i++) {
            pass += charset[Math.floor(Math.random() * charset.length)];
        }
        return pass;
    };

    const handleInvite = async (e) => {
        e.preventDefault();
        if (!email || !panchayatCode) {
            toast.error("⚠️ Please fill all required fields");
            return;
        }

        const finalPassword = password || generatePassword();

        try {
            // Create Firebase Auth user
            const userCredential = await createUserWithEmailAndPassword(auth, email, finalPassword);
            const uid = userCredential.user.uid;

            // Send metadata to backend
            await fetch(`${getBackendURL()}/api/admin-meta`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ uid, email, panchayatCode }),
            });

            // ✅ Send email after successful creation
            await fetch(`${getBackendURL()}/api/invite-admin`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ email, password: finalPassword, panchayatCode }),
            });

            toast.success("✅ Admin created and email sent");
            setCreated(true);
        } catch (err) {
            console.error("Invite error:", err);
            toast.error("❌ Failed to create admin");
        }
    };

    return (
        <div style={{ backgroundColor: "#1f1f1f", color: "#f0f0f0", minHeight: "100vh" }}>
            <AdminNavbar />
            <div className="container py-5" style={{ backgroundColor: "#1f1f1f", color: "#f0f0f0", minHeight: "100vh" }}>
                <h2 className="mb-4 fw-bold" style={{ color: "#FFB955" }}>📨 Invite Panchayat Admin</h2>
                <form onSubmit={handleInvite} className="p-4 rounded shadow" style={{ backgroundColor: "#2a2a2a", maxWidth: "400px" }}>
                    <div className="mb-3">
                        <label className="form-label">Admin Email</label>
                        <input
                            type="email"
                            className="form-control bg-dark text-light border-secondary"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            disabled={created}
                            required
                        />
                    </div>
                    <div className="mb-3">
                        <label className="form-label">Temporary Password</label>
                        <div className="input-group">
                            <input
                                type="text"
                                className="form-control bg-dark text-light border-secondary"
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                                disabled={created}
                                placeholder="Leave blank to auto-generate"
                            />
                            <button
                                type="button"
                                className="btn btn-outline-warning"
                                onClick={() => setPassword(generatePassword())}
                                disabled={created}
                            >
                                Generate
                            </button>
                        </div>
                    </div>
                    <div className="mb-3">
                        <label className="form-label">Panchayat Code</label>
                        <input
                            type="text"
                            className="form-control bg-dark text-light border-secondary"
                            value={panchayatCode}
                            onChange={(e) => setPanchayatCode(e.target.value)}
                            disabled={created}
                            required
                        />
                    </div>
                    <button type="submit" className="btn btn-warning w-100" disabled={created}>
                        {created ? "✅ Admin Created" : "Send Invite"}
                    </button>
                </form>
            </div>
        </div>
    );
}

export default InviteAdmin;