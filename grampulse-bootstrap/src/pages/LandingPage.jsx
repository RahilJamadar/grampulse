import React from "react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { FiUser, FiShield, FiActivity, FiArrowRight } from "react-icons/fi";
import DecryptedText from "../components/ui/DecryptedText";

const LandingPage = () => {
  return (
    <div className="min-vh-100 d-flex flex-column bg-dark text-white" style={{ fontFamily: "'Inter', sans-serif", backgroundColor: "#0a0a0a" }}>
      
      {/* Subtle Professional Background */}
      <div className="position-fixed top-0 start-0 w-100 h-100" style={{ 
        zIndex: 0,
        background: "radial-gradient(circle at 50% -20%, rgba(255, 176, 0, 0.08) 0%, transparent 70%)"
      }}></div>

      {/* Header / Logo */}
      <nav className="container py-4 position-relative" style={{ zIndex: 10 }}>
        <Link className="d-flex align-items-center gap-2 text-decoration-none" to="/">
          <div className="bg-warning rounded-2 d-flex align-items-center justify-content-center" style={{ width: '32px', height: '32px' }}>
            <FiActivity size={20} color="#000" />
          </div>
          <span className="fw-bold fs-4 text-white letter-spacing-tight">GramPulse</span>
        </Link>
      </nav>

      {/* Main Hero Section */}
      <main className="container flex-grow-1 d-flex align-items-center position-relative" style={{ zIndex: 2 }}>
        <div className="row w-100 g-5">
          <div className="col-lg-7">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6 }}
            >
              <h1 className="display-3 fw-bold mb-3" style={{ letterSpacing: "-2px" }}>
                <DecryptedText text="Civic Intelligence." speed={80} />
                <span className="text-secondary d-block">Simplified for Goa.</span>
              </h1>
              <p className="lead text-secondary mb-5 opacity-75" style={{ maxWidth: "500px", fontSize: "1.25rem" }}>
                The official bridge for citizen reporting and 
                Panchayat administration. Fast, transparent, and digital.
              </p>

              {/* Action Cards - The core functionality */}
              <div className="row g-3">
                <div className="col-sm-6">
                  <motion.div whileHover={{ y: -5 }} className="h-100">
                    <Link to="/login" className="text-decoration-none h-100">
                      <div className="card h-100 bg-white border-0 p-4 shadow-sm group">
                        <div className="text-warning mb-3"><FiUser size={32} /></div>
                        <h4 className="text-dark fw-bold">Citizen Portal</h4>
                        <p className="text-muted small mb-3">Report issues and track resolution status in real-time.</p>
                        <div className="text-warning fw-bold small d-flex align-items-center gap-2">
                          Get Started <FiArrowRight />
                        </div>
                      </div>
                    </Link>
                  </motion.div>
                </div>

                <div className="col-sm-6">
                  <motion.div whileHover={{ y: -5 }} className="h-100">
                    <Link to="/admin/login" className="text-decoration-none h-100">
                      <div className="card h-100 bg-dark border border-secondary p-4">
                        <div className="text-warning mb-3"><FiShield size={32} /></div>
                        <h4 className="text-white fw-bold">Admin Portal</h4>
                        <p className="text-secondary small mb-3">Panchayat login for officer assignment and analytics.</p>
                        <div className="text-warning fw-bold small d-flex align-items-center gap-2">
                          Secure Login <FiArrowRight />
                        </div>
                      </div>
                    </Link>
                  </motion.div>
                </div>
              </div>
            </motion.div>
          </div>
          
          {/* Minimalist Visual (Right Side) */}
          <div className="col-lg-5 d-none d-lg-flex align-items-center justify-content-center">
            <div className="position-relative">
               <div className="rounded-circle border border-secondary border-opacity-25" style={{ width: '400px', height: '400px' }}></div>
               <div className="position-absolute top-50 start-50 translate-middle rounded-circle border border-warning border-opacity-10" style={{ width: '300px', height: '300px' }}></div>
               <FiActivity className="position-absolute top-50 start-50 translate-middle text-warning opacity-25" size={120} />
            </div>
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="container py-4 mt-auto border-top border-secondary border-opacity-25 position-relative" style={{ zIndex: 10 }}>
        <div className="d-flex flex-column flex-sm-row justify-content-between align-items-center gap-3">
          <p className="text-secondary small mb-0">© 2026 GramPulse Initiative</p>
          <div className="d-flex gap-4">
             <span className="text-secondary small fw-medium">Smart Governance</span>
             <span className="text-secondary small fw-medium">Public Service</span>
          </div>
        </div>
      </footer>

      <style>{`
        .letter-spacing-tight { letter-spacing: -1px; }
        .card { transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1); border-radius: 16px; }
        .group:hover { background-color: #ffb000 !important; }
        .group:hover h4, .group:hover p, .group:hover .text-warning { color: #000 !important; }
      `}</style>
    </div>
  );
};

export default LandingPage;