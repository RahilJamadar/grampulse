import Navbar from "../components/Navbar";
import ReportForm from "../components/ReportForm";

function ReportPage() {
  return (
    <>
      <Navbar />
      <div
        className="container py-5"
        style={{ backgroundColor: "#1f1f1f", color: "#f0f0f0", minHeight: "100vh" }}
      >
        <ReportForm />
      </div>
    </>
  );
}

export default ReportPage;