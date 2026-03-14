import React from "react";
import Navbar from "../components/Navbar";
import ReportForm from "../components/ReportForm";
import { motion } from "framer-motion";
import { FiInfo, FiCamera, FiMapPin, FiCheckCircle } from "react-icons/fi";

function ReportPage() {
  return (
    <div className="min-vh-100" style={{ backgroundColor: "#0F1113", color: "#E2E8F0", fontFamily: "'Inter', sans-serif" }}>
      <Navbar />
      
      <div className="container py-5">
        <div className="row justify-content-center">
          <div className="col-lg-8">
            
            {/* Page Header */}
            <motion.div 
              initial={{ opacity: 0, y: -20 }}
              animate={{ opacity: 1, y: 0 }}
              className="text-center mb-5"
            >
              <h2 className="display-6 fw-bold text-white mb-2">Submit Civic Report</h2>
              <p className="text-secondary small uppercase tracking-widest">Formal grievance submission portal</p>
            </motion.div>

            {/* Guiding Steps (Mini Instruction Bar) */}
            <div className="row g-2 mb-5 d-none d-md-flex text-center">
               {[
                 { icon: <FiInfo />, label: "Categorize" },
                 { icon: <FiCamera />, label: "Evidence" },
                 { icon: <FiMapPin />, label: "Locate" },
                 { icon: <FiCheckCircle />, label: "Submit" }
               ].map((step, i) => (
                 <div key={i} className="col-3">
                    <div className="p-3 rounded-3 border border-secondary border-opacity-10 bg-dark d-flex flex-column align-items-center gap-2">
                       <span className="text-warning">{step.icon}</span>
                       <span className="x-small fw-bold text-secondary uppercase tracking-wider">{step.label}</span>
                    </div>
                 </div>
               ))}
            </div>

            {/* The Actual Form Container */}
            <motion.div 
              initial={{ opacity: 0, scale: 0.98 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: 0.2 }}
              className="p-4 p-md-5 rounded-4 border border-secondary border-opacity-10 shadow-lg"
              style={{ backgroundColor: "#16191C" }}
            >
              <ReportForm />
            </motion.div>

            {/* Privacy Note */}
            <footer className="mt-5 text-center">
              <p className="x-small text-secondary opacity-50">
                Your report will be processed by the local Panchayat authority. <br/>
                Metadata including timestamp and GPS coordinates are secured for verification purposes.
              </p>
            </footer>

          </div>
        </div>
      </div>

      <style>{`
        .x-small { font-size: 0.7rem; }
        .uppercase { text-transform: uppercase; }
        .tracking-widest { letter-spacing: 0.15em; }
        .tracking-wider { letter-spacing: 0.05em; }
      `}</style>
    </div>
  );
}

export default ReportPage;