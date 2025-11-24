# Google OAuth Haqiqiy Integratsiya

## Muammo nima edi?

Siz rasmda ko'rgan xatolik Google Client ID noto'g'ri sozlanganligi sababli edi. Men vaqtincha demo tugma qo'ydim.

## Haqiqiy Google OAuth qo'shish uchun:

### 1. Google Cloud Console sozlash

1. https://console.cloud.google.com ga kiring
2. Yangi loyiha yarating yoki mavjudini tanlang
3. **APIs & Services** > **Credentials** bo'limiga o'ting
4. **Create Credentials** > **OAuth 2.0 Client IDs**
5. **Web application** turini tanlang
6. **Authorized JavaScript origins**:
   - `http://localhost:5173`
   - `https://yourdomain.com` (produksiya uchun)
7. **Create** va Client ID ni nusxalang

### 2. Loyihada sozlash

`.env` fayl yarating:

```
VITE_GOOGLE_CLIENT_ID=sizning-client-id.googleusercontent.com
```

### 3. App.jsx ni yangilash

```javascript
import { GoogleOAuthProvider } from "@react-oauth/google";

function App() {
  const GOOGLE_CLIENT_ID = import.meta.env.VITE_GOOGLE_CLIENT_ID;

  if (!GOOGLE_CLIENT_ID) {
    console.warn("Google Client ID topilmadi");
    return <Auth />; // GoogleOAuthProvider siz
  }

  return (
    <GoogleOAuthProvider clientId={GOOGLE_CLIENT_ID}>
      <Auth />
    </GoogleOAuthProvider>
  );
}
```

### 4. Auth.jsx ni yangilash

```javascript
import { GoogleLogin } from "@react-oauth/google";

// Google tugmasini qaytarish
<GoogleLogin onSuccess={handleGoogleSuccess} onError={handleGoogleError} />;
```

## Hozirgi holat

✅ **Ishlaydi**: Sign in va Register formalar
✅ **Ishlaydi**: Dizayn va responsive layout  
✅ **Demo**: Google tugmasi (alert bilan)
⏳ **Kerak**: Haqiqiy Google Client ID

Google Client ID olganingizdan keyin, yuqoridagi yo'riqnomani bajaring va haqiqiy OAuth ishlaydi!
