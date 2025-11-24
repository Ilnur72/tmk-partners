# Partners Management System

Bu loyiha React + Vite + TypeScript bilan yaratilgan partners va haydovchilar boshqaruv tizimi.

## 🚀 Xususiyatlar

### ✅ Authentication

- **Google OAuth 2.0** - Google orqali kirish
- **Session Management** - Cookie-based sessions
- **Auto Redirect** - Unauthorized foydalanuvchilarni auth sahifasiga yo'naltirish

### 👤 Partner Profile

- **Real-time profil** - Backend dan ma'lumotlar olish
- **Status display** - Active/Inactive/Pending
- **Responsive design** - Barcha qurilmalarda ishlaydi

### 🎯 API Integration

- **Axios-based** API service
- **TypeScript interfaces** - Type safety
- **Error handling** - Global error management

## 🛠️ Texnologiyalar

- **Frontend**: React 18, TypeScript, Vite
- **Styling**: CSS3, Responsive Design
- **HTTP Client**: Axios
- **Authentication**: Google OAuth 2.0
- **Routing**: React Router v6

## 🔧 O'rnatish va ishga tushirish

### 1. Dependencies ni o'rnatish

```bash
npm install
```

### 2. Environment o'rnatish

`.env` fayl yarating:

```env
VITE_GOOGLE_CLIENT_ID=sizning-google-client-id.googleusercontent.com
```

### 3. Development serverni ishga tushirish

```bash
npm run dev
```

Loyiha `http://127.0.0.1:5173` da ochiladi.

## 🌐 Backend API Endpoints

### Authentication

```
GET  /partners/auth/google          # Google OAuth redirect
GET  /partners/auth/profile         # Get user profile
POST /partners/auth/logout          # Logout
```

## 📱 Sahifalar

- **`/auth`** - Sign in va Register
- **`/profile`** - Partner profili

**Backend URL**: `http://localhost:3000`

## Expanding the ESLint configuration

If you are developing a production application, we recommend using TypeScript with type-aware lint rules enabled. Check out the [TS template](https://github.com/vitejs/vite/tree/main/packages/create-vite/template-react-ts) for information on how to integrate TypeScript and [`typescript-eslint`](https://typescript-eslint.io) in your project.
# tmk-partners
# tmk-partners
