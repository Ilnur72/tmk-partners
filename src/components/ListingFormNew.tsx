import React, { useState, useEffect, useRef } from "react";
import maplibregl from "maplibre-gl";
import "maplibre-gl/dist/maplibre-gl.css";
import "./ListingForm.css";
import { applicationAPI, authAPI } from "../services/api";
import countries from "world-countries";

interface ListingFormData {
  name: string;
  company: string;
  description: string;
  phone: string;
  email: string;
  documents: File[];
  region: string;
  location: string;
  coordinates: { lat: number; lng: number } | null;
}

const ListingForm: React.FC = () => {
  const [activeStep, setActiveStep] = useState<string>("General");
  const [currentStep, setCurrentStep] = useState(1);
  const [isAuthenticated, setIsAuthenticated] = useState<boolean>(false);
  const mapContainer = useRef<HTMLDivElement>(null);
  const map = useRef<maplibregl.Map | null>(null);
  const currentMarker = useRef<maplibregl.Marker | null>(null);
  const [selectedLocation, setSelectedLocation] = useState<{
    lat: number;
    lng: number;
  } | null>(null);

  const [formData, setFormData] = useState<ListingFormData>({
    name: "",
    company: "",
    description: "",
    phone: "",
    email: "",
    documents: [],
    region: "",
    location: "",
    coordinates: null,
  });

  // Auth check useEffect
  useEffect(() => {
    const checkAuth = () => {
      const token =
        localStorage.getItem("auth_token") ||
        localStorage.getItem("access_token");
      console.log("Auth check - Token found:", !!token);

      if (!token) {
        console.log("No token found, redirecting to auth...");
        // Auth sahifasiga redirect
        window.location.href = `${
          import.meta.env.VITE_FRONTEND_URL || "http://127.0.0.1:5173"
        }/`;
        return;
      }

      setIsAuthenticated(true);
      console.log("User authenticated, token available");
    };

    checkAuth();
  }, []);

  // Simple MapLibre implementation
  useEffect(() => {
    if (currentStep === 4 && mapContainer.current && !map.current) {
      console.log("MapLibre xarita yaratilmoqda...");

      try {
        map.current = new maplibregl.Map({
          container: mapContainer.current,
          style:
            "https://api.maptiler.com/maps/019644f4-f546-7d75-81ed-49e8e52c20c7/style.json?key=Ql4Zhf4TMUJJKxx8Xht6",
          center: [69.2401, 41.2995],
          zoom: 10,
        });

        // Controls qo'shish
        map.current.addControl(new maplibregl.NavigationControl());

        // Click event
        map.current.on("click", (e) => {
          const { lng, lat } = e.lngLat;
          setSelectedLocation({ lat, lng });

          // Avvalgi markerni o'chirish
          if (currentMarker.current) {
            currentMarker.current.remove();
          }

          // Yangi marker qo'shish
          currentMarker.current = new maplibregl.Marker({ color: "#dc3545" })
            .setLngLat([lng, lat])
            .addTo(map.current!);

          // Form yangilash
          setFormData((prev) => ({
            ...prev,
            location: `${lat.toFixed(6)}, ${lng.toFixed(6)}`,
            coordinates: { lat, lng },
          }));
        });

        console.log("Xarita tayyor");
      } catch (error) {
        console.error("Xarita yaratishda xatolik:", error);
      }
    }

    return () => {
      if (currentMarker.current) {
        currentMarker.current.remove();
        currentMarker.current = null;
      }
      if (map.current) {
        map.current.remove();
        map.current = null;
      }
    };
  }, [currentStep]);

  const steps = [
    "General Info",
    "Contact & Documents",
    "Description",
    "Location",
  ];

  const handleInputChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handlePhoneChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;

    // Faqat raqamlar, +, -, (, ), space belgisini qabul qilish
    const formattedValue = value.replace(/[^\d+\-\(\)\s]/g, "");

    setFormData((prev) => ({
      ...prev,
      phoneNumber: formattedValue,
    }));
  };

  const handleDocumentChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    setFormData((prev) => ({
      ...prev,
      documents: files,
    }));
  };

  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (isSubmitting) return;

    setIsSubmitting(true);

    try {
      // Form validatsiya
      if (!formData.name.trim()) {
        alert("Partner name majburiy!");
        return;
      }

      if (!formData.email.trim()) {
        alert("Email majburiy!");
        return;
      }

      if (!formData.phone.trim()) {
        alert("Phone number majburiy!");
        return;
      }

      if (!formData.region) {
        alert("Country/Region tanlash majburiy!");
        return;
      }

      if (!formData.location.trim()) {
        alert("Location majburiy!");
        return;
      }

      console.log("Ariza yuborilmoqda...", formData);
      console.log("Ariza title:", formData.name);
      console.log("Ariza description:", formData.description);

      const applicationData = {
        title: formData.name, // Partner nomi ariza title sifatida
        tagline: formData.company || undefined, // Company tagline sifatida
        description: formData.description,
        contactEmail: formData.email,
        phoneNumber: formData.phone,
        region: formData.region,
        location: formData.location,
        coordinates: formData.coordinates || undefined,
      };

      console.log("Ariza ma'lumotlari yuborilmoqda:", applicationData);

      const result = await applicationAPI.submitApplicationJSON({
        title: applicationData.title,
        tagline: applicationData.tagline,
        description: applicationData.description,
        contactEmail: applicationData.contactEmail,
        phoneNumber: applicationData.phoneNumber,
        region: applicationData.region,
        location: applicationData.location,
        coordinates: applicationData.coordinates,
      });

      console.log("Ariza muvaffaqiyatli yuborildi:", result);
      alert("Ariza muvaffaqiyatli yuborildi! ✅");

      // Form reset qilish
      setFormData({
        name: "",
        company: "",
        description: "",
        phone: "",
        email: "",
        documents: [],
        region: "",
        location: "",
        coordinates: null,
      });

      setSelectedLocation(null);
      setCurrentStep(1);
    } catch (error: any) {
      console.error("Ariza yuborishda xatolik:", error);

      if (error.response?.data?.message) {
        alert(`Xatolik: ${error.response.data.message}`);
      } else {
        alert("Ariza yuborishda xatolik yuz berdi. Qaytadan urinib ko'ring.");
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  const categories = [
    "Automation & Control",
    "Control Systems",
    "Sensors & Instrumentation",
    "Catering & Camp Services",
    "Accommodation & Food",
    "Facilities Management",
    "Construction & Civil Works",
    "Fabrication",
    "Structural & Earthworks",
    "Environmental Services",
    "Monitoring & Compliance",
    "Rehabilitation",
    "Explosives & Blasting",
    "Explosives & Accessories",
    "Finance & Insurance",
    "Capital Equipment Financing",
    "Insurance",
    "Geology & Exploration",
  ];

  const renderStepContent = () => {
    switch (currentStep) {
      case 1:
        return (
          <div>
            <div className="form-group">
              <label htmlFor="name">Application Title</label>
              <input
                type="text"
                id="name"
                name="name"
                value={formData.name}
                onChange={handleInputChange}
                placeholder="Enter application title"
                required
              />
            </div>

            <div className="form-group">
              <label htmlFor="company">
                Tagline <span className="optional">(optional)</span>
              </label>
              <input
                type="text"
                id="company"
                name="company"
                value={formData.company}
                onChange={handleInputChange}
                placeholder="Enter brief tagline"
              />
            </div>

            <div className="form-group">
              <label htmlFor="description">Description</label>
              <div className="editor-toolbar">
                <button type="button">B</button>
                <button type="button">I</button>
                <button type="button">U</button>
              </div>
              <textarea
                id="description"
                name="description"
                value={formData.description}
                onChange={handleInputChange}
                placeholder="Describe your business listing..."
              />
            </div>
          </div>
        );

      case 2:
        return (
          <div>
            <div className="form-group">
              <label htmlFor="email">Email Address</label>
              <input
                type="email"
                id="email"
                name="email"
                value={formData.email}
                onChange={handleInputChange}
                placeholder="Enter your email address"
                required
              />
            </div>

            <div className="form-group">
              <label htmlFor="phone">Phone Number</label>
              <input
                type="tel"
                id="phone"
                name="phone"
                value={formData.phone}
                onChange={handleInputChange}
                placeholder="Enter your phone number"
              />
            </div>

            <div className="form-group">
              <label>
                Documents <span className="optional">(optional)</span>
              </label>
              <div className="file-upload-area">
                <input
                  type="file"
                  accept=".pdf,.doc,.docx,.jpg,.jpeg,.png"
                  multiple
                  onChange={handleDocumentChange}
                />
                <div className="upload-placeholder">�</div>
                <p className="file-info">
                  {formData.documents.length > 0
                    ? `${formData.documents.length} files selected`
                    : "Upload documents (PDF, DOC, Images)"}
                </p>
              </div>
            </div>
          </div>
        );

      case 3:
        return (
          <div>
            <div className="form-group">
              <label htmlFor="description">Application Description</label>
              <div className="editor-toolbar">
                <button type="button">B</button>
                <button type="button">I</button>
                <button type="button">U</button>
              </div>
              <textarea
                id="description"
                name="description"
                value={formData.description}
                onChange={handleInputChange}
                placeholder="Describe your application..."
                rows={6}
              />
            </div>
          </div>
        );

      case 4:
        return (
          <div>
            <div className="form-group">
              <label htmlFor="region">Country/Region</label>
              <select
                id="region"
                name="region"
                value={formData.region}
                onChange={(e) =>
                  setFormData((prev) => ({ ...prev, region: e.target.value }))
                }
              >
                <option value="">Select a country/region</option>
                {countries
                  .sort((a, b) => a.name.common.localeCompare(b.name.common))
                  .map((country) => (
                    <option
                      key={country.cca2}
                      value={country.name.common
                        .toLowerCase()
                        .replace(/\s+/g, "-")}
                    >
                      {country.flag} {country.name.common}
                    </option>
                  ))}
              </select>
            </div>

            <div className="form-group">
              <label htmlFor="location">Location</label>
              <input
                type="text"
                id="location"
                name="location"
                value={formData.location}
                onChange={handleInputChange}
                placeholder='e.g. "Tashkent"'
              />
            </div>

            <div className="form-group">
              <label>Map Location</label>

              <div
                ref={mapContainer}
                className="map-container"
                style={{ width: "100%", height: "300px", marginBottom: "1rem" }}
              />

              {selectedLocation && (
                <div className="selected-location">
                  <p>
                    <strong>Tanlangan joylashuv:</strong>
                  </p>
                  <p>Lat: {selectedLocation.lat.toFixed(6)}</p>
                  <p>Lng: {selectedLocation.lng.toFixed(6)}</p>
                </div>
              )}
            </div>
          </div>
        );

      default:
        return null;
    }
  };

  // Auth check loading screen
  if (!isAuthenticated) {
    return (
      <div className="listing-form-container">
        <div className="listing-form-header">
          <h1>Authentication Required</h1>
        </div>
        <div
          style={{
            display: "flex",
            justifyContent: "center",
            alignItems: "center",
            height: "400px",
            flexDirection: "column",
            gap: "20px",
          }}
        >
          <p>🔒 You need to be logged in to create an application.</p>
          <button
            onClick={() =>
              (window.location.href = `${
                import.meta.env.VITE_FRONTEND_URL || "http://127.0.0.1:5173"
              }/`)
            }
            style={{
              padding: "10px 20px",
              backgroundColor: "#6c5ce7",
              color: "white",
              border: "none",
              borderRadius: "8px",
              cursor: "pointer",
            }}
          >
            Go to Login
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="listing-form-container">
      <div className="listing-form-header">
        <div className="header-top">
          <button
            className="back-to-dashboard-btn"
            onClick={() => (window.location.href = "/dashboard")}
            title="Dashboard ga qaytish"
          >
            ← Dashboard
          </button>
          <h1>Create Application</h1>
        </div>
        <div style={{ fontSize: "12px", color: "#666", marginTop: "10px" }}>
          Token Status:{" "}
          {localStorage.getItem("auth_token") ||
          localStorage.getItem("access_token")
            ? "✅ Available"
            : "❌ Missing"}
        </div>
      </div>{" "}
      <div className="listing-form-content">
        <div className="sidebar">
          <ul className="steps-list">
            {steps.map((step, index) => (
              <li
                key={step}
                className={`step-item ${
                  currentStep === index + 1 ? "active" : ""
                }`}
                onClick={() => setCurrentStep(index + 1)}
              >
                <span className="step-icon">{index + 1}</span>
                {step}
              </li>
            ))}
          </ul>

          <div className="language-selector">🌐 English (US)</div>
        </div>

        <div className="main-content">
          <div className="step-header">
            <div className="step-icon">{currentStep}</div>
            <h2>{steps[currentStep - 1]}</h2>
          </div>

          <form onSubmit={handleSubmit}>
            <div className="step-content">{renderStepContent()}</div>

            {currentStep === 4 && (
              <button
                type="submit"
                className="submit-btn"
                disabled={isSubmitting}
              >
                {isSubmitting ? <>⏳ Yuborilmoqda...</> : <>� Update Profile</>}
              </button>
            )}
          </form>
        </div>
      </div>
    </div>
  );
};

export default ListingForm;
