import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import DecryptedText from "../components/ui/DecryptedText";

function LandingPage() {
    return (
        <div
            style={{
                backgroundColor: "#0d0d0d",
                color: "#f0f0f0",
                fontFamily: "Segoe UI, sans-serif",
                position: "relative",
                overflow: "hidden",
            }}
        >
            {/* Spider-Man Web Overlay */}
            <div
                style={{
                    position: "absolute",
                    top: 0,
                    left: 0,
                    width: "100%",
                    height: "100%",
                    backgroundImage:
                        "repeating-linear-gradient(45deg, rgba(255,255,255,0.05) 0px, rgba(255,255,255,0.05) 1px, transparent 1px, transparent 20px)",
                    pointerEvents: "none",
                    zIndex: 1,
                }}
            ></div>

            {/* Hero Section with Video Background */}
            <section
                style={{
                    position: "relative",
                    padding: "100px 20px",
                    textAlign: "center",
                    zIndex: 2,
                }}
            >
                {/* Background Video */}
                <video
                    autoPlay
                    muted
                    loop
                    playsInline
                    style={{
                        position: "absolute",
                        top: 0,
                        left: 0,
                        width: "100%",
                        height: "100%",
                        objectFit: "cover",
                        zIndex: 0,
                    }}
                >
                    <source src="/assets/marvel.mp4" type="video/mp4" />
                </video>

                {/* Hero Card */}
                <div
                    style={{
                        backgroundColor: "rgba(0, 0, 0, 0.7)",
                        padding: "60px 20px",
                        borderRadius: "12px",
                        maxWidth: "800px",
                        margin: "0 auto",
                        boxShadow: "0 0 20px rgba(255, 185, 85, 0.3)",
                        position: "relative",
                        zIndex: 2,
                    }}
                >
                    <DecryptedText
                        text="GramPuls: Powering Civic Action"
                        animateOn="view"
                        revealDirection="center"
                        speed={50}
                        maxIterations={30}
                        characters="ABCDEFGHIJKLMNOPQRSTUVWXYZ1234567890!@#$%^&*"
                        className="text-warning fw-bold"
                        style={{ fontSize: "2.5rem", marginBottom: "1rem" }}
                    />

                    
                    <div className="d-flex justify-content-center gap-4 mt-4 flex-wrap">
                        <motion.div whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}>
                            <Link
                                to="/login"
                                className="btn px-4 py-2 fw-bold"
                                style={{
                                    backgroundColor: "#FFB955",
                                    color: "#1f1f1f",
                                    border: "none",
                                    boxShadow: "0 0 10px #FFB955",
                                }}
                            >
                                🙋 Citizen Login
                            </Link>
                        </motion.div>
                        <motion.div whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}>
                            <Link
                                to="/admin/login"
                                className="btn px-4 py-2 fw-bold"
                                style={{
                                    backgroundColor: "transparent",
                                    color: "#f0f0f0",
                                    border: "2px solid #FFB955",
                                    boxShadow: "0 0 10px #FFB955 inset",
                                }}
                            >
                                🧑‍💼 Panchayat Admin Login
                            </Link>
                        </motion.div>
                    </div>
                </div>
            </section>

            {/* About Section */}
            <section className="container py-5">
                <h2 className="text-warning mb-4">🧬 What is GramPuls?</h2>
                <p style={{ fontSize: "1.1rem", color: "#ccc" }}>
                    GramPuls is your civic intelligence system—tracking complaints, assigning officers, and resolving issues with superhero precision. Whether you're a citizen or a Panchayat official, you get the tools to act, respond, and transform your community.
                </p>
                <p style={{ fontSize: "1rem", color: "#999" }}>
                    Think of it as your local S.H.I.E.L.D. console—every report is a mission, every resolution a victory.
                </p>
            </section>

            {/* Features Section */}
            <section className="container py-5">
                <h2 className="text-warning mb-4">🛠️ Features</h2>
                <div className="row g-4">
                    {[
                        { icon: "🗺️", title: "Geo-tagged Reports", desc: "Capture issues with GPS precision—like Hawkeye’s targeting." },
                        { icon: "📊", title: "Admin Analytics", desc: "Dashboards with trend charts and status breakdowns." },
                        { icon: "📨", title: "Officer Assignment", desc: "Assign tasks like Nick Fury assembling a team." },
                        { icon: "🧠", title: "Smart Filtering", desc: "Filter by category, status, and time—like Doctor Strange navigating timelines." },
                        { icon: "🖼️", title: "Image Uploads", desc: "Visual evidence for every report—like Peter Parker’s snapshots." },
                        { icon: "🛡️", title: "Secure Access", desc: "Role-based login and data protection—like Wakandan shields." },
                    ].map((f, i) => (
                        <motion.div
                            className="col-md-4"
                            key={i}
                            initial={{ opacity: 0, y: 30 }}
                            whileInView={{ opacity: 1, y: 0 }}
                            transition={{ duration: 0.5, delay: i * 0.1 }}
                            viewport={{ once: true }}
                        >
                            <div
                                className="card bg-dark text-light h-100 border-secondary p-3"
                                style={{ boxShadow: "0 0 10px rgba(255, 185, 85, 0.2)" }}
                            >
                                <h5 className="text-warning">{f.icon} {f.title}</h5>
                                <p>{f.desc}</p>
                            </div>
                        </motion.div>
                    ))}
                </div>
            </section>

            {/* Role Cards */}
            <section className="container py-5">
                <h2 className="text-warning mb-4">🧑‍💻 Who Can Use It?</h2>
                <div className="row g-4">
                    <motion.div
                        className="col-md-6"
                        initial={{ opacity: 0, x: -50 }}
                        whileInView={{ opacity: 1, x: 0 }}
                        transition={{ duration: 0.6 }}
                        viewport={{ once: true }}
                    >
                        <div className="card bg-dark text-light border-secondary p-4" style={{ boxShadow: "0 0 10px rgba(0,255,255,0.2)" }}>
                            <h4 className="text-warning">🙋 Citizens</h4>
                            <p>Submit civic issues in seconds. Track progress. Feel empowered.</p>
                            <Link to="/login" className="btn btn-warning">Login as Citizen</Link>
                        </div>
                    </motion.div>
                    <motion.div
                        className="col-md-6"
                        initial={{ opacity: 0, x: 50 }}
                        whileInView={{ opacity: 1, x: 0 }}
                        transition={{ duration: 0.6 }}
                        viewport={{ once: true }}
                    >
                        <div className="card bg-dark text-light border-secondary p-4" style={{ boxShadow: "0 0 10px rgba(255,0,0,0.2)" }}>
                            <h4 className="text-warning">🧑‍💼 Panchayat Admins</h4>
                            <p>Manage reports, assign officers, and monitor analytics all in one place.</p>
                            <Link to="/admin/login" className="btn btn-outline-light">Login as Admin</Link>
                        </div>
                    </motion.div>
                </div>
            </section>

            {/* Tech Stack */}
            <section className="container py-5">
                <h2 className="text-warning mb-4">🧬 Tech Stack</h2>
                <ul style={{ listStyle: "none", paddingLeft: 0, color: "#ccc" }}>
                    <li>⚛️ React + Firebase + MongoDB</li>
                    <li>📈 Recharts + OpenStreetMap</li>
                    <li>🦸 Marvel-inspired UI components</li>
                    <li>🔐 Secure authentication and role-based access</li>
                </ul>
            </section>

            {/* Footer */}
            <footer
                className="text-center py-4"
                style={{
                    borderTop: "1px solid #333",
                    backgroundColor: "#1a1a1a",
                    position: "relative",
                    zIndex: 2,
                }}
            >
                <p className="mb-1">GramPuls © 2025. Built for India. Inspired by Marvel.</p>
                <div className="d-flex justify-content-center gap-3">
                    <motion.span
                        whileHover={{ scale: 1.2, rotate: 5 }}
                        transition={{ type: "spring", stiffness: 300 }}
                        className="text-warning"
                    >
                        🕸️ Instagram
                    </motion.span>
                    <motion.span
                        whileHover={{ scale: 1.2, rotate: -5 }}
                        transition={{ type: "spring", stiffness: 300 }}
                        className="text-warning"
                    >
                        🦸‍♂️ Twitter
                    </motion.span>
                    <motion.span
                        whileHover={{ scale: 1.2 }}
                        transition={{ type: "spring", stiffness: 300 }}
                        className="text-warning"
                    >
                        🛡️ LinkedIn
                    </motion.span>
                </div>
            </footer>
        </div>
    );
}

export default LandingPage;