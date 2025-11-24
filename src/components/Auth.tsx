import React, { useState, ChangeEvent, FormEvent, useEffect } from "react";
import api, { authAPI } from "../services/api.ts";
import "./Auth.css";

interface FormData {
  firstName: string;
  lastName: string;
  email: string;
  password: string;
  rememberMe: boolean;
}

const Auth: React.FC = () => {
  const [isLogin, setIsLogin] = useState<boolean>(true);
  const [formData, setFormData] = useState<FormData>({
    firstName: "",
    lastName: "",
    email: "",
    password: "",
    rememberMe: false,
  });

  // Debug localStorage token function
  const debugTokens = () => {
    console.log("=== TOKEN DEBUG ===");
    console.log("auth_token:", localStorage.getItem("auth_token"));
    console.log("access_token:", localStorage.getItem("access_token"));
    console.log("partner_data:", localStorage.getItem("partner_data"));
    console.log("user_data:", localStorage.getItem("user_data"));
    console.log("=== ENV DEBUG ===");
    console.log("VITE_FRONTEND_URL:", import.meta.env.VITE_FRONTEND_URL);
    console.log("VITE_API_BASE_URL:", import.meta.env.VITE_API_BASE_URL);
    console.log("==================");
  };

  // Google OAuth callback code ni handle qilish
  useEffect(() => {
    const urlParams = new URLSearchParams(window.location.search);
    const code = urlParams.get("code");
    const token = urlParams.get("token");
    const partnerId = urlParams.get("partnerId");

    // Backend dan direct token bilan kelgan bo'lsa (/partners/auth/success route)
    if (token && partnerId) {
      console.log("Backend dan token keldi:", token);
      console.log("Partner ID:", partnerId);

      // Token va partner ID ni localStorage ga saqlash
      localStorage.setItem("auth_token", token);
      localStorage.setItem("partner_id", partnerId);

      console.log("Token localStorage ga saqlandi");

      // Dashboard sahifasiga redirect
      const redirectUrl = `${
        import.meta.env.VITE_FRONTEND_URL || "http://127.0.0.1:5173"
      }/dashboard`;
      console.log("Redirect URL:", redirectUrl);
      console.log("VITE_FRONTEND_URL:", import.meta.env.VITE_FRONTEND_URL);
      window.location.href = redirectUrl;
      return;
    }

    // Eski flow - Google code bilan kelgan bo'lsa
    if (code) {
      console.log("Google OAuth code topildi:", code);

      // Backend ga code yuborish
      api
        .post("/partners/auth/google/callback", { code })
        .then((response) => {
          console.log("Backend javob (to'liq):", response);
          console.log("Backend response.data:", response.data);
          console.log(
            "Backend response keys:",
            Object.keys(response.data || {})
          );

          // Backend dan kelgan ma'lumotlarni localStorage ga saqlash
          if (response.data) {
            // Token mavjud bo'lsa saqlash
            if (response.data.token) {
              console.log("Token topildi:", response.data.token);
              localStorage.setItem("auth_token", response.data.token);
            } else {
              console.log("Token topilmadi (response.data.token)");
            }

            // Access token mavjud bo'lsa saqlash
            if (response.data.access_token) {
              console.log("Access token topildi:", response.data.access_token);
              localStorage.setItem("access_token", response.data.access_token);
            } else {
              console.log(
                "Access token topilmadi (response.data.access_token)"
              );
            }

            // Partner ma'lumotlari mavjud bo'lsa saqlash
            if (response.data.partner) {
              localStorage.setItem(
                "partner_data",
                JSON.stringify(response.data.partner)
              );
            }

            // User ma'lumotlari mavjud bo'lsa saqlash
            if (response.data.user) {
              localStorage.setItem(
                "user_data",
                JSON.stringify(response.data.user)
              );
            }

            console.log("Ma'lumotlar localStorage ga saqlandi");

            // localStorage da nima saqlangan ekanligini ko'rsatish
            console.log(
              "localStorage auth_token:",
              localStorage.getItem("auth_token")
            );
            console.log(
              "localStorage access_token:",
              localStorage.getItem("access_token")
            );
            console.log(
              "localStorage partner_data:",
              localStorage.getItem("partner_data")
            );
            console.log(
              "localStorage user_data:",
              localStorage.getItem("user_data")
            );
          } else {
            console.log("Backend dan response.data bo'sh keldi");
          }

          // URL dan code ni olib tashlash
          window.history.replaceState(
            {},
            document.title,
            window.location.pathname
          );

          // Dashboard sahifasiga o'tish
          window.location.href = `${
            import.meta.env.VITE_FRONTEND_URL || "http://127.0.0.1:5173"
          }/dashboard`;
        })
        .catch((error) => {
          console.error("Google callback xatoligi:", error);
          console.error("Error response:", error.response?.data);
          console.error("Error status:", error.response?.status);
          alert(
            "Google authentication xatolik yuz berdi: " +
              (error.response?.data?.message || error.message)
          );
          // URL dan code ni olib tashlash
          window.history.replaceState(
            {},
            document.title,
            window.location.pathname
          );
        });
    }

    // Component mount bo'lganda tokenni debug qilish
    debugTokens();
  }, []);

  const handleInputChange = (e: ChangeEvent<HTMLInputElement>) => {
    const { name, value, type, checked } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: type === "checkbox" ? checked : value,
    }));
  };

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    try {
      if (isLogin) {
        // Login
        console.log("Login qilinmoqda:", {
          email: formData.email,
          password: "***",
        });

        const response = await authAPI.login({
          email: formData.email,
          password: formData.password,
        });

        console.log("Login muvaffaqiyatli:", response);

        // Token va ma'lumotlarni localStorage ga saqlash
        if (response.token) {
          localStorage.setItem("auth_token", response.token);
          console.log("Login token saqlandi:", response.token);
        }
        if (response.partner) {
          localStorage.setItem(
            "partner_data",
            JSON.stringify(response.partner)
          );
        }
        if (response.partnerId) {
          localStorage.setItem("partner_id", response.partnerId);
        }

        // Debug tokenni ko'rsatish
        debugTokens();

        // Dashboard sahifasiga o'tish
        window.location.href = `${
          import.meta.env.VITE_FRONTEND_URL || "http://127.0.0.1:5173"
        }/dashboard`;
      } else {
        // Register
        console.log("Register qilinmoqda:", {
          firstName: formData.firstName,
          lastName: formData.lastName,
          email: formData.email,
          password: "***",
        });

        const response = await authAPI.register({
          firstName: formData.firstName,
          lastName: formData.lastName,
          email: formData.email,
          password: formData.password,
        });

        console.log("Register muvaffaqiyatli:", response);

        // Token va ma'lumotlarni localStorage ga saqlash
        if (response.token) {
          localStorage.setItem("auth_token", response.token);
          console.log("Register token saqlandi:", response.token);
        }
        if (response.partner) {
          localStorage.setItem(
            "partner_data",
            JSON.stringify(response.partner)
          );
        }
        if (response.partnerId) {
          localStorage.setItem("partner_id", response.partnerId);
        }

        // Debug tokenni ko'rsatish
        debugTokens();

        // Dashboard sahifasiga o'tish
        window.location.href = `${
          import.meta.env.VITE_FRONTEND_URL || "http://127.0.0.1:5173"
        }/dashboard`;
      }
    } catch (error: any) {
      console.error("Auth xatoligi:", error);
      console.error("Error response:", error.response?.data);
      console.error("Error status:", error.response?.status);

      // Xatolik xabarini ko'rsatish
      if (error.response?.data?.message) {
        alert(error.response.data.message);
      } else if (isLogin) {
        alert("Login xatoligi yuz berdi. Username va parolni tekshiring.");
      } else {
        alert("Register xatoligi yuz berdi. Ma'lumotlarni tekshiring.");
      }
    }
  };

  return (
    <div className="auth-container">
      <div className="auth-left">
        <div className="auth-form-container">
          <h1>Your listing details</h1>

          {/* Debug button */}
          <button
            type="button"
            onClick={debugTokens}
            style={{
              padding: "5px 10px",
              background: "#f0f0f0",
              border: "1px solid #ccc",
              borderRadius: "4px",
              fontSize: "12px",
              marginBottom: "20px",
              cursor: "pointer",
            }}
          >
            🔍 Debug Tokens
          </button>

          <div className="account-section">
            <div className="account-icon">
              <span>👤</span>
            </div>
            <div className="account-info">
              <h3>Account</h3>
              <p>You must be logged in to post new listings.</p>
            </div>
          </div>

          <div className="auth-tabs">
            <button
              className={isLogin ? "tab active" : "tab"}
              onClick={() => setIsLogin(true)}
              type="button"
            >
              👤 Sign in
            </button>
            <span>or</span>
            <button
              className={!isLogin ? "tab active" : "tab"}
              onClick={() => setIsLogin(false)}
              type="button"
            >
              👤 Register
            </button>
          </div>

          <form onSubmit={handleSubmit} className="auth-form">
            <div className="form-header">
              <h2>{isLogin ? "Sign in" : "Register"}</h2>
            </div>

            {!isLogin && (
              <>
                <div className="form-group">
                  <input
                    type="text"
                    name="firstName"
                    placeholder="First Name"
                    value={formData.firstName}
                    onChange={handleInputChange}
                    required
                  />
                </div>
                <div className="form-group">
                  <input
                    type="text"
                    name="lastName"
                    placeholder="Last Name"
                    value={formData.lastName}
                    onChange={handleInputChange}
                    required
                  />
                </div>
                <div className="form-group">
                  <input
                    type="email"
                    name="email"
                    placeholder="Email"
                    value={formData.email}
                    onChange={handleInputChange}
                    required
                  />
                </div>
              </>
            )}

            {isLogin && (
              <div className="form-group">
                <input
                  type="email"
                  name="email"
                  placeholder="Email"
                  value={formData.email}
                  onChange={handleInputChange}
                  required
                />
              </div>
            )}

            <div className="form-group password-group">
              <input
                type="password"
                name="password"
                placeholder="Password"
                value={formData.password}
                onChange={handleInputChange}
                required
              />
              <span className="password-toggle">👁</span>
            </div>

            {isLogin && (
              <div className="form-options">
                <label className="remember-me">
                  <input
                    type="checkbox"
                    name="rememberMe"
                    checked={formData.rememberMe}
                    onChange={handleInputChange}
                  />
                  Remember me
                </label>
              </div>
            )}

            {!isLogin && (
              <div className="privacy-notice">
                <p>
                  Your personal data will be used to support your experience
                  throughout this website, to manage access to your account, and
                  for other purposes described in our{" "}
                  <a href="#" className="privacy-link">
                    privacy policy
                  </a>
                  .
                </p>
              </div>
            )}

            <button type="submit" className="auth-submit-btn">
              👤 {isLogin ? "Sign in" : "Sign Up"}
            </button>

            {isLogin && (
              <div className="forgot-password">
                <a href="#" className="forgot-link">
                  🔒 Forgot password?
                </a>
              </div>
            )}

            <div className="divider">
              <span>Or connect with</span>
            </div>

            <div className="google-auth">
              <button
                type="button"
                className="google-signin-btn"
                onClick={() => {
                  const url = `${
                    import.meta.env.VITE_API_BASE_URL || "http://localhost:8085"
                  }/partners/auth/google`;
                  console.log("Google auth URL:", url);
                  console.log("Redirecting to Google auth...");
                  window.location.href = url;
                }}
              >
                <img
                  src="https://developers.google.com/identity/images/g-logo.png"
                  alt="Google"
                />
                Вход через аккаунт Google
              </button>
            </div>
          </form>

          <div className="language-selector">
            <img src="https://flagcdn.com/w20/gb.png" alt="English" />
            <span>English ▼</span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Auth;
