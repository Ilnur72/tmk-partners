# Google OAuth Setup (O'zbek tilida)

## Google OAuth sozlash

1. **Google Cloud Console**ga kiring: https://console.cloud.google.com/
2. **Yangi loyiha yarating** yoki mavjud loyihani tanlang
3. **APIs & Services** > **Credentials**ga o'ting
4. **Create Credentials** > **OAuth 2.0 Client IDs**ni tanlang
5. **Application type** sifatida **Web application**ni tanlang
6. **Authorized JavaScript origins**ga qo'shing:
   - `http://localhost:5173`
   - `http://127.0.0.1:5173`
7. **Authorized redirect URIs**ga qo'shing:
   - `http://localhost:5173`
8. **Create** tugmasini bosing
9. Yaratilgan **Client ID**ni nusxa oling

## Client ID ni loyihaga qo'shish

`src/App.jsx` faylida quyidagi qatorni toping:

```javascript
const GOOGLE_CLIENT_ID = "your-google-client-id.googleusercontent.com";
```

Va uni o'zingizning Client ID bilan almashtiring:

```javascript
const GOOGLE_CLIENT_ID = "1234567890-abcdefg.apps.googleusercontent.com";
```

## Xususiyatlar

✅ Sign In va Register formalar
✅ Google OAuth integratsiyasi
✅ Responsive dizayn  
✅ Form validation
✅ Parol ko'rsatish/yashirish
✅ "Remember me" checkbox
✅ "Forgot password" linki
✅ Til tanlash
✅ Rasmda ko'rsatilgandek dizayn

## Foydalanish

1. Loyihani ishga tushiring: `npm run dev`
2. Brauzerda `http://localhost:5173` manzilini oching
3. Sign in va Register orasida o'tishingiz mumkin
4. Google orqali kirishni sinab ko'ring (Client ID sozlangandan keyin)
