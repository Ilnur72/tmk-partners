import React, { useState, useEffect, useRef, useCallback } from "react";
import maplibregl from "maplibre-gl";
import "maplibre-gl/dist/maplibre-gl.css";
import "./ListingForm.css";

interface ListingFormData {
  // General
  title: string;
  tagline: string;
  description: string;

  // Images
  coverImage: File | null;
  galleryImages: File[];

  // Contact Information
  contactEmail: string;
  phoneNumber: string;
  categories: string[];

  // Location
  region: string;
  location: string;
  coordinates: { lat: number; lng: number } | null;
}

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

const ListingForm: React.FC = () => {
  const [activeStep, setActiveStep] = useState<string>("General");
  const [currentStep, setCurrentStep] = useState(1);
  const mapContainer = useRef<HTMLDivElement>(null);
  const map = useRef<maplibregl.Map | null>(null);
  const [selectedLocation, setSelectedLocation] = useState<{
    lat: number;
    lng: number;
  } | null>(null);

  const [formData, setFormData] = useState<ListingFormData>({
    title: "",
    tagline: "",
    description: "",
    coverImage: null,
    galleryImages: [],
    contactEmail: "",
    phoneNumber: "",
    categories: [],
    region: "",
    location: "",
    coordinates: null,
  });

  // Map styles - FactoryMap'dagi kabi
  const vectorStyle =
    "https://api.maptiler.com/maps/019644f4-f546-7d75-81ed-49e8e52c20c7/style.json?key=Ql4Zhf4TMUJJKxx8Xht6";

  const satelliteStyle = React.useMemo(
    () => ({
      version: 8 as const,
      sources: {
        esri: {
          type: "raster" as const,
          tiles: [
            "https://services.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}",
          ],
          tileSize: 256,
        },
      },
      layers: [
        {
          id: "esri-satellite",
          type: "raster" as const,
          source: "esri",
          minzoom: 0,
          maxzoom: 22,
        },
      ],
    }),
    []
  );

  // Layer toggle control - FactoryMap'dagi kabi
  const createLayerToggleControl = useCallback(() => {
    let isSatellite = false;

    return {
      onAdd(mapInstance: maplibregl.Map): HTMLElement {
        const btn = document.createElement("button");
        btn.className = "maplibregl-ctrl-icon";
        btn.type = "button";
        btn.title = "Toggle Satellite";
        btn.innerHTML = "🛰️";
        btn.style.fontSize = "16px";

        btn.onclick = () => {
          mapInstance.setStyle(isSatellite ? vectorStyle : satelliteStyle);
          isSatellite = !isSatellite;
        };

        const container = document.createElement("div");
        container.className = "maplibregl-ctrl maplibregl-ctrl-group";
        container.appendChild(btn);
        return container;
      },

      onRemove(): void {
        // Cleanup if needed
      },
    };
  }, [vectorStyle, satelliteStyle]);

  // MapLibre xaritani ishga tushirish - professional implementation
  useEffect(() => {
    if (currentStep === 4 && mapContainer.current && !map.current) {
      console.log(
        "Professional MapLibre yaratilmoqda...",
        mapContainer.current
      );

      try {
        map.current = new maplibregl.Map({
          container: mapContainer.current,
          style: vectorStyle, // Professional vector style
          center: [69.2401, 41.2995], // Tashkent coordinates
          zoom: 10,
          attributionControl: false, // FactoryMap'dagi kabi
        });

        console.log(
          "Professional xarita muvaffaqiyatli yaratildi:",
          map.current
        );

        // Professional controls - FactoryMap'dagi kabi
        map.current.addControl(new maplibregl.NavigationControl());

        // Layer toggle control qo'shish
        map.current.addControl(
          createLayerToggleControl() as any,
          "bottom-right"
        );

        // Xarita yuklanganda
        map.current.on("load", () => {
          console.log("Professional MapLibre xaritasi to'liq yuklandi");
        });

        // Professional marker implementation - FactoryMap'dagi kabi
        const addLocationMarker = (coordinates: [number, number]) => {
          // Avvalgi markerni o'chirish
          const existingMarkers =
            document.querySelectorAll(".maplibregl-marker");
          existingMarkers.forEach((marker) => marker.remove());

          // Professional marker elementi yaratish
          const el = document.createElement("div");
          el.style.backgroundImage = "url('/image/marker.png')"; // FactoryMap'dagi kabi
          el.style.width = "32px";
          el.style.height = "32px";
          el.style.backgroundSize = "100%";
          el.style.cursor = "pointer";

          // Professional popup yaratish
          const popupContent = `
            <div style="background: white; padding: 15px; border-radius: 8px; min-width: 200px;">
              <h3 style="margin: 0 0 10px 0; color: #2c3e50; font-size: 16px;">📍 Tanlangan joylashuv</h3>
              <p style="margin: 5px 0; font-size: 14px;"><strong>Latitude:</strong> ${coordinates[1].toFixed(
                6
              )}</p>
              <p style="margin: 5px 0; font-size: 14px;"><strong>Longitude:</strong> ${coordinates[0].toFixed(
                6
              )}</p>
              <p style="margin: 10px 0 0 0; font-size: 12px; color: #666;">Bu joylashuv sizning biznes ro'yxatingiz uchun saqlanadi.</p>
            </div>
          `;

          const popup = new maplibregl.Popup({ offset: 25 }).setHTML(
            popupContent
          );

          // Marker yaratish va qo'shish
          new maplibregl.Marker({ element: el })
            .setLngLat(coordinates)
            .setPopup(popup)
            .addTo(map.current!);
        };

        // Click eventini qo'shish
        map.current.on("click", (e) => {
          const { lng, lat } = e.lngLat;
          const coordinates: [number, number] = [lng, lat];

          setSelectedLocation({ lat, lng });
          addLocationMarker(coordinates);

          // Form data yangilash
          setFormData((prev) => ({
            ...prev,
            location: `${lat.toFixed(6)}, ${lng.toFixed(6)}`,
            coordinates: { lat, lng },
          }));
        });
      } catch (error) {
        console.error("MapLibre xarita yaratishda xatolik:", error);
      }
    }

    // Cleanup function
    return () => {
      if (map.current) {
        map.current.remove();
        map.current = null;
      }
    };
  }, [currentStep, createLayerToggleControl, vectorStyle]);

  const steps = ["General", "Images", "Contact Information", "Location"];

  const handleInputChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleCategoryChange = (category: string) => {
    setFormData((prev) => ({
      ...prev,
      categories: prev.categories.includes(category)
        ? prev.categories.filter((c) => c !== category)
        : [...prev.categories, category],
    }));
  };

  const handleFileUpload = (
    e: React.ChangeEvent<HTMLInputElement>,
    type: "cover" | "gallery"
  ) => {
    const files = e.target.files;
    if (!files) return;

    if (type === "cover") {
      setFormData((prev) => ({
        ...prev,
        coverImage: files[0],
      }));
    } else {
      setFormData((prev) => ({
        ...prev,
        galleryImages: [...prev.galleryImages, ...Array.from(files)],
      }));
    }
  };

  const handleSubmit = () => {
    console.log("Listing data:", formData);
    // Backend ga yuborish
  };

  const renderStepContent = () => {
    switch (activeStep) {
      case "General":
        return (
          <div className="step-content">
            <div className="form-group">
              <label htmlFor="title">Title</label>
              <input
                type="text"
                id="title"
                name="title"
                value={formData.title}
                onChange={handleInputChange}
                placeholder="Enter listing title"
              />
            </div>

            <div className="form-group">
              <label htmlFor="tagline">Tagline</label>
              <input
                type="text"
                id="tagline"
                name="tagline"
                value={formData.tagline}
                onChange={handleInputChange}
                placeholder="Enter tagline"
              />
            </div>

            <div className="form-group">
              <label htmlFor="description">Description</label>
              <div className="editor-toolbar">
                <button type="button">B</button>
                <button type="button">I</button>
                <button type="button">•</button>
                <button type="button">1.</button>
                <button type="button">🔗</button>
              </div>
              <textarea
                id="description"
                name="description"
                value={formData.description}
                onChange={handleInputChange}
                placeholder="Enter description"
                rows={8}
              />
            </div>
          </div>
        );

      case "Images":
        return (
          <div className="step-content">
            <div className="form-group">
              <label>
                Cover Image <span className="optional">(optional)</span>
              </label>
              <div className="file-upload-area">
                <input
                  type="file"
                  accept="image/*"
                  onChange={(e) => handleFileUpload(e, "cover")}
                />
                <div className="upload-placeholder">
                  <span>📁</span>
                </div>
              </div>
              <p className="file-info">Maximum file size: 512 MB.</p>
            </div>

            <div className="form-group">
              <label>
                Gallery Images <span className="optional">(optional)</span>
              </label>
              <div className="file-upload-area">
                <input
                  type="file"
                  accept="image/*"
                  multiple
                  onChange={(e) => handleFileUpload(e, "gallery")}
                />
                <div className="upload-placeholder">
                  <span>📁</span>
                </div>
              </div>
              <p className="file-info">Maximum file size: 512 MB.</p>
            </div>
          </div>
        );

      case "Contact Information":
        return (
          <div className="step-content">
            <div className="form-group">
              <label htmlFor="contactEmail">Contact Email</label>
              <input
                type="email"
                id="contactEmail"
                name="contactEmail"
                value={formData.contactEmail}
                onChange={handleInputChange}
                placeholder="Enter contact email"
              />
            </div>

            <div className="form-group">
              <label htmlFor="phoneNumber">
                Phone Number <span className="optional">(optional)</span>
              </label>
              <input
                type="tel"
                id="phoneNumber"
                name="phoneNumber"
                value={formData.phoneNumber}
                onChange={handleInputChange}
                placeholder="Enter phone number"
              />
            </div>

            <div className="form-group">
              <label>Category</label>
              <div className="categories-grid">
                {categories.map((category, index) => (
                  <label key={index} className="category-checkbox">
                    <input
                      type="checkbox"
                      checked={formData.categories.includes(category)}
                      onChange={() => handleCategoryChange(category)}
                    />
                    {category}
                  </label>
                ))}
              </div>
            </div>
          </div>
        );

      case "Location":
        return (
          <div className="step-content">
            <div className="form-group">
              <label htmlFor="region">
                Region <span className="optional">(optional)</span>
              </label>
              <select
                id="region"
                name="region"
                value={formData.region}
                onChange={(e) =>
                  setFormData((prev) => ({ ...prev, region: e.target.value }))
                }
              >
                <option value="">Select an option</option>
                <option value="riyadh">Riyadh</option>
                <option value="mecca">Mecca</option>
                <option value="eastern">Eastern Province</option>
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
                placeholder='e.g. "London"'
              />
            </div>

            <div className="form-group">
              <div className="map-section">
                <button type="button" className="map-pin-btn">
                  📍 Lock Pin Location
                </button>
                <span>Enter coordinates manually</span>
              </div>

              {/* Manual coordinates input */}
              <div
                style={{ display: "flex", gap: "1rem", marginBottom: "1rem" }}
              >
                <div style={{ flex: 1 }}>
                  <label>Latitude</label>
                  <input
                    type="number"
                    step="0.000001"
                    placeholder="41.2995"
                    onChange={(e) => {
                      const lat = parseFloat(e.target.value);
                      if (!isNaN(lat) && selectedLocation) {
                        setSelectedLocation((prev) =>
                          prev ? { ...prev, lat } : { lat, lng: 0 }
                        );
                      }
                    }}
                  />
                </div>
                <div style={{ flex: 1 }}>
                  <label>Longitude</label>
                  <input
                    type="number"
                    step="0.000001"
                    placeholder="69.2401"
                    onChange={(e) => {
                      const lng = parseFloat(e.target.value);
                      if (!isNaN(lng) && selectedLocation) {
                        setSelectedLocation((prev) =>
                          prev ? { ...prev, lng } : { lat: 0, lng }
                        );
                      }
                    }}
                  />
                </div>
              </div>

              <div
                ref={mapContainer}
                className="map-container"
                style={{ width: "100%", height: "300px" }}
              />

              {!mapContainer.current && (
                <div
                  style={{
                    width: "100%",
                    height: "300px",
                    backgroundColor: "#f8f9fa",
                    border: "1px solid #dee2e6",
                    borderRadius: "8px",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    marginBottom: "1rem",
                  }}
                >
                  <p>Xarita yuklanmoqda yoki manual koordinata kiriting</p>
                </div>
              )}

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

  return (
    <div className="listing-form-container">
      <div className="listing-form-header">
        <h1>Your listing details</h1>
      </div>

      <div className="listing-form-content">
        <div className="sidebar">
          <ul className="steps-list">
            {steps.map((step, index) => (
              <li
                key={step}
                className={`step-item ${activeStep === step ? "active" : ""}`}
                onClick={() => setActiveStep(step)}
              >
                <span className="step-icon">
                  {step === "General" && "📝"}
                  {step === "Images" && "📷"}
                  {step === "Contact Information" && "📞"}
                  {step === "Location" && "📍"}
                </span>
                {step}
              </li>
            ))}
          </ul>

          <div className="language-selector">🇬🇧 English ▼</div>
        </div>

        <div className="main-content">
          <div className="step-header">
            <span className="step-icon">
              {activeStep === "General" && "📝"}
              {activeStep === "Images" && "📷"}
              {activeStep === "Contact Information" && "📞"}
              {activeStep === "Location" && "📍"}
            </span>
            <h2>{activeStep}</h2>
          </div>

          {renderStepContent()}

          {activeStep === "Location" && (
            <button type="button" className="submit-btn" onClick={handleSubmit}>
              🚀 Submit listing
            </button>
          )}
        </div>
      </div>
    </div>
  );
};

export default ListingForm;
