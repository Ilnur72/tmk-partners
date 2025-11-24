import axios from "axios";

// API base configuration
const API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL || "http://localhost:8085"; // Backend server manzili

const api = axios.create({
  baseURL: API_BASE_URL,
  withCredentials: true, // Session cookie uchun
  headers: {
    "Content-Type": "application/json",
  },
});

// Request interceptor - har bir so'rovga Authorization header qo'shish
api.interceptors.request.use(
  (config) => {
    const token =
      localStorage.getItem("auth_token") ||
      localStorage.getItem("access_token");

    console.log("🔍 API Request Interceptor:");
    console.log("- URL:", (config.baseURL || "") + (config.url || ""));
    console.log("- Method:", config.method?.toUpperCase());
    console.log("- Token found:", !!token);

    if (token) {
      console.log("- Token preview:", `${token.substring(0, 30)}...`);
      config.headers.Authorization = `Bearer ${token}`;
      console.log("✅ Authorization header set:", config.headers.Authorization);
    } else {
      console.log("❌ No token found, no Authorization header");
      console.log(
        "- localStorage auth_token:",
        localStorage.getItem("auth_token")
      );
      console.log(
        "- localStorage access_token:",
        localStorage.getItem("access_token")
      );
    }

    return config;
  },
  (error) => {
    console.error("❌ Request interceptor error:", error);
    return Promise.reject(error);
  }
);

// Response interceptor - javoblarni debug qilish uchun
api.interceptors.response.use(
  (response) => {
    console.log("✅ API Response Success:");
    console.log("- Status:", response.status);
    console.log(
      "- URL:",
      (response.config.baseURL || "") + (response.config.url || "")
    );
    console.log("- Data keys:", Object.keys(response.data || {}));
    return response;
  },
  (error) => {
    console.error("❌ API Response Error:");
    console.error("- Status:", error.response?.status);
    console.error("- URL:", error.config?.url);
    console.error("- Error data:", error.response?.data);
    console.error("- Error message:", error.message);
    return Promise.reject(error);
  }
);

// Types
export interface Partner {
  id: string;
  name: string;
  firstName?: string;
  lastName?: string;
  email: string;
  avatar?: string;
  status: "active" | "inactive" | "pending";
  phone?: string;
  company?: string;
  description?: string;
  documents?: File[];
  region?: string;
  location?: string;
  coordinates?: { lat: number; lng: number };
  createdAt: Date;
}

// Auth API
export const authAPI = {
  // Login
  login: async (credentials: { email: string; password: string }) => {
    const response = await api.post("/partners/auth/login", credentials);
    return response.data;
  },

  // Register
  register: async (userData: {
    firstName: string;
    lastName: string;
    email: string;
    password: string;
  }) => {
    const response = await api.post("/partners/auth/register", userData);
    return response.data;
  },

  // Google OAuth redirect
  googleAuth: () => {
    window.location.href = `${API_BASE_URL}/partners/auth/google`;
  },

  // Get current user profile
  getProfile: async (): Promise<Partner> => {
    const response = await api.get("/partners/auth/profile");
    return response.data;
  },

  // Update partner profile
  updatePartnerProfile: async (
    partnerData: Partial<Partner>
  ): Promise<Partner> => {
    const response = await api.put("/partners/auth/profile", partnerData);
    return response.data;
  },

  // Logout
  logout: async (): Promise<void> => {
    await api.post("/partners/auth/logout");
  },
};

// Application API
export const applicationAPI = {
  // Submit new application
  submitApplication: async (applicationData: {
    title: string;
    tagline?: string;
    description: string;
    coverImage?: File;
    galleryImages?: File[];
    contactEmail: string;
    phoneNumber: string;
    categories: string[];
    region: string;
    location: string;
    coordinates?: { lat: number; lng: number };
  }) => {
    // Debug logging
    console.log("API submitApplication called with:", applicationData);

    // Validation
    if (!applicationData.title || applicationData.title.trim() === "") {
      throw new Error("Title is required");
    }

    if (
      !applicationData.description ||
      applicationData.description.trim() === ""
    ) {
      throw new Error("Description is required");
    }

    // FormData yaratish (file upload uchun)
    const formData = new FormData();

    // Text ma'lumotlarni qo'shish (trim qilib)
    formData.append("title", applicationData.title.trim());
    if (applicationData.tagline && applicationData.tagline.trim()) {
      formData.append("tagline", applicationData.tagline.trim());
    }
    formData.append("description", applicationData.description.trim());
    formData.append("contactEmail", applicationData.contactEmail);
    formData.append("phoneNumber", applicationData.phoneNumber);
    formData.append("categories", JSON.stringify(applicationData.categories));
    formData.append("region", applicationData.region);
    formData.append("location", applicationData.location);

    if (applicationData.coordinates) {
      formData.append(
        "coordinates",
        JSON.stringify(applicationData.coordinates)
      );
    }

    // Cover image qo'shish
    if (applicationData.coverImage) {
      formData.append("coverImage", applicationData.coverImage);
    }

    // Gallery images qo'shish
    if (
      applicationData.galleryImages &&
      applicationData.galleryImages.length > 0
    ) {
      applicationData.galleryImages.forEach((file, index) => {
        formData.append(`galleryImages`, file);
      });
    }

    // Debug FormData contents
    console.log("FormData entries:");
    for (let [key, value] of formData.entries()) {
      console.log(key, value);
    }

    const response = await api.post("/applications", formData, {
      headers: {
        "Content-Type": "multipart/form-data",
      },
    });
    return response.data;
  },

  // JSON version (agar backend FormData qabul qilmasa)
  submitApplicationJSON: async (applicationData: {
    title: string;
    tagline?: string;
    description: string;
    contactEmail: string;
    phoneNumber: string;
    categories?: string[];
    region: string;
    location: string;
    coordinates?: { lat: number; lng: number };
  }) => {
    console.log("JSON submitApplication called with:", applicationData);

    // LocalStorage tokenlarini tekshirish
    console.log("LocalStorage tokens check:");
    console.log("- auth_token:", localStorage.getItem("auth_token"));
    console.log("- access_token:", localStorage.getItem("access_token"));
    console.log("- partner_data:", localStorage.getItem("partner_data"));
    console.log("- user_data:", localStorage.getItem("user_data"));

    const response = await api.post("/applications", {
      title: applicationData.title.trim(),
      tagline: applicationData.tagline?.trim() || null,
      description: applicationData.description.trim(),
      contactEmail: applicationData.contactEmail.trim(),
      phoneNumber: applicationData.phoneNumber.trim(),
      // categories: applicationData.categories, // Backend bu fieldni qabul qilmaydi
      region: applicationData.region,
      location: applicationData.location.trim(),
      coordinates: applicationData.coordinates || null,
    });
    return response.data;
  },

  // Get user's applications
  getApplications: async () => {
    const response = await api.get("/applications");
    return response.data;
  },

  // Get single application
  getApplication: async (id: string) => {
    const response = await api.get(`/applications/${id}`);
    return response.data;
  },

  // Update application
  updateApplication: async (id: string, applicationData: any) => {
    const response = await api.put(`/applications/${id}`, applicationData);
    return response.data;
  },

  // Delete application
  deleteApplication: async (id: string) => {
    const response = await api.delete(`/applications/${id}`);
    return response.data;
  },
};

// Response interceptor for error handling
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      // Unauthorized - redirect to login
      window.location.href = `${
        import.meta.env.VITE_FRONTEND_URL || "http://127.0.0.1:5173"
      }/auth`;
    }
    return Promise.reject(error);
  }
);

export default api;
