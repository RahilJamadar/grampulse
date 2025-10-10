import { useState, useEffect } from "react";
import { auth } from "../services/firebase";
import { toast } from "react-toastify";

function ReportForm() {
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [category, setCategory] = useState("Garbage");
  const [image, setImage] = useState(null);
  const [location, setLocation] = useState(null);
  const [panchayatCode, setPanchayatCode] = useState("");
  const [panchayatOptions, setPanchayatOptions] = useState([]);
  const [loading, setLoading] = useState(false);

  const getBackendURL = () => {
    const host = window.location.hostname;
    return `http://${host}:5000`;
  };

  useEffect(() => {
    const fetchPanchayats = async () => {
      try {
        const res = await fetch(`${getBackendURL()}/api/panchayats`);
        const data = await res.json();
        setPanchayatOptions(data);
      } catch (err) {
        console.error("Failed to fetch panchayat codes", err);
        toast.error("Unable to load Panchayat options");
      }
    };
    fetchPanchayats();
  }, []);

  const handleLocation = () => {
    navigator.geolocation.getCurrentPosition(
      async (pos) => {
        const lat = pos.coords.latitude;
        const lng = pos.coords.longitude;

        try {
          const res = await fetch(
            `https://nominatim.openstreetmap.org/reverse?format=json&lat=${lat}&lon=${lng}`
          );
          const data = await res.json();
          const placeName = data.display_name || `${lat.toFixed(4)}, ${lng.toFixed(4)}`;
          setLocation({ lat, lng, name: placeName });
          toast.success(`📍 Location: ${placeName}`);
        } catch (err) {
          console.error("Reverse geocoding failed:", err);
          toast.error("Failed to get location name");
          setLocation({ lat, lng });
        }
      },
      () => toast.error("Failed to get location")
    );
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      const user = auth.currentUser;
      if (!user) throw new Error("User not authenticated");

      if (!panchayatCode) {
        toast.error("Please select a Panchayat");
        setLoading(false);
        return;
      }

      let imageUrl = "";
      if (image) {
        const formData = new FormData();
        formData.append("image", image);

        const res = await fetch(
          "https://api.imgbb.com/1/upload?key=cdc88b92ca36d6de54249d259d0a789e",
          {
            method: "POST",
            body: formData,
          }
        );

        const data = await res.json();
        if (data.success) {
          imageUrl = data.data.url;
        } else {
          throw new Error("ImgBB upload failed");
        }
      }

      const reportPayload = {
        uid: user.uid,
        email: user.email,
        title,
        description,
        category:
          category === "Other" && description.includes("Category: ")
            ? description.split("Category: ")[1]
            : category,
        imageUrl,
        location: location ? { lat: location.lat, lng: location.lng } : null,
        panchayatCode,
      };

      const response = await fetch(`${getBackendURL()}/api/reports`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(reportPayload),
      });

      if (!response.ok) throw new Error("MongoDB save failed");

      toast.success("✅ Report submitted!");
      setTitle("");
      setDescription("");
      setCategory("Garbage");
      setImage(null);
      setLocation(null);
      setPanchayatCode("");
    } catch (err) {
      console.error("Report error:", err);
      toast.error("Failed to submit report");
    } finally {
      setLoading(false);
    }
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="mx-auto p-4 rounded shadow"
      style={{
        maxWidth: "500px",
        backgroundColor: "#1f1f1f",
        color: "#f0f0f0",
        border: "1px solid #333",
      }}
    >
      <h5 className="mb-4" style={{ color: "#FFB955" }}>
        📝 Submit a Civic Report
      </h5>

      {/* Panchayat Dropdown */}
      <div className="mb-3">
        <label className="form-label text-white">Select Panchayat</label>
        <select
          className="form-select bg-dark text-light border-secondary"
          value={panchayatCode}
          onChange={(e) => setPanchayatCode(e.target.value)}
          required
        >
          <option value="">-- Choose Panchayat --</option>
          {panchayatOptions.map((code) => (
            <option key={code} value={code}>
              {code}
            </option>
          ))}
        </select>
      </div>

      <div className="form-floating mb-3">
        <input
          type="text"
          className="form-control bg-dark text-light border-secondary"
          id="reportTitle"
          placeholder="Title"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          required
        />
        <label htmlFor="reportTitle" className="text-white">
          Title
        </label>
      </div>

      <div className="form-floating mb-3">
        <textarea
          className="form-control bg-dark text-light border-secondary"
          id="reportDescription"
          placeholder="Description"
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          required
        />
        <label htmlFor="reportDescription" className="text-white">
          Description
        </label>
      </div>

      <div className="mb-3">
        <label className="form-label text-white">Category</label>
        <select
          className="form-select bg-dark text-light border-secondary"
          value={category}
          onChange={(e) => setCategory(e.target.value)}
        >
          <option value="Garbage">Garbage</option>
          <option value="Noise">Noise</option>
          <option value="Illegal Parking">Illegal Parking</option>
          <option value="Water Leakage">Water Leakage</option>
          <option value="Street Light">Street Light</option>
          <option value="Road Damage">Road Damage</option>
          <option value="Drainage">Drainage</option>
          <option value="Tree Obstruction">Tree Obstruction</option>
          <option value="Other">Other</option>
        </select>
      </div>

      {category === "Other" && (
        <div className="form-floating mb-3">
          <input
            type="text"
            className="form-control bg-dark text-light border-secondary"
            id="customCategory"
            placeholder="Enter custom category"
            value={
              description.includes("Category: ")
                ? description.split("Category: ")[1]
                : ""
            }
            onChange={(e) => {
              const custom = e.target.value;
              setDescription((prev) => {
                const base = prev.includes("Category: ")
                  ? prev.split("Category: ")[0].trim()
                  : prev;
                return `${base} Category: ${custom}`;
              });
            }}
            required
          />
          <label htmlFor="customCategory" className="text-white">
            Custom Category
          </label>
        </div>
      )}

      <div className="mb-3">
        <label className="form-label text-white">Upload Image (optional)</label>
        <input
          type="file"
          className="form-control bg-dark text-light border-secondary"
          accept="image/*"
          onChange={(e) => setImage(e.target.files[0])}
        />
      </div>

      <div className="mb-3 d-flex align-items-center">
        <button
          type="button"
          className="btn btn-sm"
          style={{ backgroundColor: "#FFB955", color: "#1f1f1f" }}
          onClick={handleLocation}
        >
          📍 Capture Location
        </button>
        {location && (
          <span className="ms-3 text-success">
            {location.name ||
              `${location.lat.toFixed(4)}, ${location.lng.toFixed(4)}`}
          </span>
        )}
      </div>

      <button
        type="submit"
        className="btn w-100"
        style={{ backgroundColor: "#5D743c", color: "#fff" }}
        disabled={loading}
      >
        {loading ? "Submitting..." : "Submit Report"}
      </button>
    </form>
  );
}

export default ReportForm;
