import { useState, useEffect, useCallback } from "react";
import { auth } from "../services/firebase";
import { toast } from "react-toastify";
import axios from "axios";
import { motion, AnimatePresence } from "framer-motion";
import { FiMapPin,  FiSend,  FiCheck, FiCpu } from "react-icons/fi";

function ReportForm() {
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [category, setCategory] = useState("Garbage");
  const [image, setImage] = useState(null);
  const [imagePreview, setImagePreview] = useState(null);
  const [location, setLocation] = useState(null);
  const [panchayatCode, setPanchayatCode] = useState("");
  const [panchayatOptions, setPanchayatOptions] = useState([]);
  const [loading, setLoading] = useState(false);
  const [isAiProcessing, setIsAiProcessing] = useState(false);

  const getBackendURL = useCallback(() => {
    const host = window.location.hostname;
    return `http://${host}:5000`;
  }, []);

  useEffect(() => {
    const fetchPanchayats = async () => {
      try {
        const res = await fetch(`${getBackendURL()}/api/panchayats`);
        const data = await res.json();
        setPanchayatOptions(data);
      } catch (err) {
        toast.error("Unable to load Panchayat options");
      }
    };
    fetchPanchayats();
  }, [getBackendURL]);

  // AI Image Analysis using OpenRouter
  const analyzeImage = async (base64String) => {
    setIsAiProcessing(true);
    const systemPrompt = `You are a civic officer assistant. Analyze this image of a municipal/village problem. 
    Return ONLY a JSON object with these keys: 
    "title" (a 5-word headline), 
    "category" (must be one of: Garbage, Road Damage, Water Leakage, Harmed Animals, Street Light, or Other), 
    "description" (a 2-sentence formal report),
    "isAnimalHarmed" (boolean).
    Be extremely concise.`;

    try {
      const response = await axios.post(
        "https://openrouter.ai/api/v1/chat/completions",
        {
          model: "google/gemini-2.0-flash-001",
          messages: [
            {
              role: "user",
              content: [
                { type: "text", text: systemPrompt },
                { type: "image_url", image_url: { url: base64String } },
              ],
            },
          ],
          max_tokens: 300,
        },
        {
          headers: {
            Authorization: `Bearersk-or-v1-fe045157d57f38e5973de4dbac9547b231806c17856d5cac9cba94cf35c3b457`,
            "Content-Type": "application/json",
          },
        }
      );

      // Extract JSON from response
      const content = response.data.choices[0].message.content;
      const cleanJson = content.replace(/```json|```/g, "").trim();
      const result = JSON.parse(cleanJson);

      setTitle(result.title);
      setCategory(result.category);
      setDescription(result.description);
      toast.success("✨ AI has pre-filled the details for you!");
    } catch (err) {
      console.error("AI Analysis Error:", err);
      // toast.error("AI failed to analyze image. Please fill manually.");
    } finally {
      setIsAiProcessing(false);
    }
  };

  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setImage(file);
      const reader = new FileReader();
      reader.onloadend = () => {
        setImagePreview(reader.result);
        analyzeImage(reader.result); // Trigger AI immediately after upload
      };
      reader.readAsDataURL(file);
    }
  };

  const handleLocation = () => {
    toast.info("Accessing GPS...");
    navigator.geolocation.getCurrentPosition(
      async (pos) => {
        const lat = pos.coords.latitude;
        const lng = pos.coords.longitude;
        try {
          const res = await fetch(`https://nominatim.openstreetmap.org/reverse?format=json&lat=${lat}&lon=${lng}`);
          const data = await res.json();
          const placeName = data.display_name?.split(",").slice(0, 3).join(",") || `${lat.toFixed(4)}, ${lng.toFixed(4)}`;
          setLocation({ lat, lng, name: placeName });
          toast.success("Location tagged!");
        } catch (err) {
          setLocation({ lat, lng });
          toast.warning("Coordinates captured (Address lookup failed)");
        }
      },
      () => toast.error("Please enable Location permissions")
    );
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!location) return toast.error("Please capture your location first");
    if (!panchayatCode) return toast.error("Select a Panchayat");
    
    setLoading(true);
    try {
      const user = auth.currentUser;
      let imageUrl = "";
      
      if (image) {
        const formData = new FormData();
        formData.append("image", image);
        const res = await fetch("https://api.imgbb.com/1/upload?key=cdc88b92ca36d6de54249d259d0a789e", { 
          method: "POST", body: formData 
        });
        const data = await res.json();
        if (data.success) imageUrl = data.data.url;
      }

      const reportPayload = {
        uid: user.uid,
        email: user.email,
        title,
        description,
        category,
        imageUrl,
        location: { lat: location.lat, lng: location.lng },
        panchayatCode,
        isAnimalEmergency: category === "Harmed Animals"
      };

      const response = await fetch(`${getBackendURL()}/api/reports`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(reportPayload),
      });

      if (!response.ok) throw new Error("Save failed");

      toast.success("✅ Report lodged and AI-categorized!");
      setTitle(""); setDescription(""); setCategory("Garbage");
      setImage(null); setImagePreview(null); setLocation(null); setPanchayatCode("");
    } catch (err) {
      toast.error("Submission failed.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <motion.div 
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="mx-auto p-4 p-md-5 rounded-4 shadow-lg border border-secondary border-opacity-10"
      style={{ maxWidth: "600px", backgroundColor: "#16191C" }}
    >
      <header className="mb-4 text-center">
        <h4 className="fw-bold text-white mb-2">Smart Grievance Portal</h4>
        <p className="text-secondary small">Upload an image.</p>
      </header>

      <form onSubmit={handleSubmit}>
        
        {/* Step 1: Panchayat */}
        <div className="mb-4">
          <label className="x-small fw-bold text-secondary text-uppercase tracking-widest mb-2 d-block">1. Target Jurisdiction</label>
          <select
            className="form-select bg-dark text-white border-secondary border-opacity-25 py-3 shadow-none"
            value={panchayatCode}
            onChange={(e) => setPanchayatCode(e.target.value)}
            required
          >
            <option value="">Select Local Panchayat</option>
            {panchayatOptions.map((code) => <option key={code} value={code}>{code}</option>)}
          </select>
        </div>

        {/* Step 2: Image & AI Analysis */}
        <div className="mb-4">
          <label className="x-small fw-bold text-secondary text-uppercase tracking-widest mb-2 d-block">2. Photographic Evidence</label>
          <div className="position-relative">
            <input type="file" id="imageUpload" className="d-none" accept="image/*" onChange={handleImageChange} />
            <label htmlFor="imageUpload" className={`w-100 p-4 rounded-3 border border-secondary border-dashed text-center cursor-pointer transition ${isAiProcessing ? 'opacity-50' : ''}`} style={{ backgroundColor: 'rgba(255,255,255,0.02)' }}>
              {isAiProcessing ? (
                <div className="py-2">
                  <div className="spinner-border spinner-border-sm text-warning me-2"></div>
                  <span className="text-warning fw-bold">AI Analyzing Image...</span>
                </div>
              ) : imagePreview ? (
                <img src={imagePreview} alt="Preview" className="img-fluid rounded" style={{ maxHeight: '180px' }} />
              ) : (
                <div className="text-secondary small py-2">Click to take/upload a photo</div>
              )}
            </label>
          </div>
        </div>

        <AnimatePresence>
          {imagePreview && (
            <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }}>
              {/* Step 3: AI Output Review */}
              <div className="mb-4">
                <label className="x-small fw-bold text-secondary text-uppercase tracking-widest mb-2 d-block">3. Incident Details (AI Filled)</label>
                <div className="bg-dark p-3 rounded-3 border border-secondary border-opacity-10">
                  <div className="mb-3">
                    <input
                      type="text"
                      className="form-control bg-transparent text-white border-0 border-bottom border-secondary border-opacity-25 p-0 mb-3 shadow-none rounded-0"
                      placeholder="Title"
                      value={title}
                      onChange={(e) => setTitle(e.target.value)}
                      required
                    />
                  </div>
                  <div className="row g-2 mb-3">
                    <div className="col-md-5">
                      <select className="form-select bg-dark text-white border-secondary border-opacity-25 shadow-none" value={category} onChange={(e) => setCategory(e.target.value)}>
                        <option value="Garbage">Garbage</option>
                        <option value="Road Damage">Road Damage</option>
                        <option value="Water Leakage">Water Leakage</option>
                        <option value="Harmed Animals">Harmed Animals</option>
                        <option value="Street Light">Street Light</option>
                        <option value="Other">Other</option>
                      </select>
                    </div>
                    <div className="col-md-7 text-end">
                       <span className="x-small text-warning d-flex align-items-center justify-content-end gap-1"><FiCpu /> AI Assisted Detection</span>
                    </div>
                  </div>
                  <textarea
                    className="form-control bg-transparent text-white border-0 p-0 shadow-none rounded-0"
                    rows="2"
                    placeholder="Description"
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    required
                  />
                </div>
              </div>

              {/* Step 4: Geo-Tag */}
              <div className="mb-5">
                <label className="x-small fw-bold text-secondary text-uppercase tracking-widest mb-2 d-block">4. Location Verification</label>
                <button
                  type="button"
                  className={`btn w-100 py-3 d-flex align-items-center justify-content-center gap-2 transition ${location ? 'btn-success bg-opacity-10 text-black border-success' : 'btn-outline-warning'}`}
                  onClick={handleLocation}
                  style={{ borderRadius: '12px' }}
                >
                  {location ? <><FiCheck /> GPS Location Secured</> : <><FiMapPin /> Authorize GPS Tagging</>}
                </button>
                {location && <p className="x-small text-secondary text-center mt-2 opacity-75">{location.name}</p>}
              </div>

              <button type="submit" className="btn btn-warning w-100 py-3 fw-bold rounded-3 shadow-lg d-flex align-items-center justify-content-center gap-2" disabled={loading || isAiProcessing}>
                {loading ? <span className="spinner-border spinner-border-sm"></span> : <>Finalize & Lodge Report <FiSend /></>}
              </button>
            </motion.div>
          )}
        </AnimatePresence>
      </form>

      <style>{`
        .x-small { font-size: 0.7rem; }
        .tracking-widest { letter-spacing: 0.15em; }
        .border-dashed { border-style: dashed !important; }
        .cursor-pointer { cursor: pointer; }
      `}</style>
    </motion.div>
  );
}

export default ReportForm;