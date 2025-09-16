# 🚀 **QUICK DEPLOY TO VERCEL**

## **Step-by-Step Setup (5 menit)**

### **1. Login ke Vercel**
- Buka https://vercel.com
- Login dengan GitHub account yang sama dengan repo ini

### **2. Import Project**
```
1. Klik "Add New..." → "Project"  
2. Cari "NekomoAppsInternal"
3. Klik "Import"
```

### **3. Configure Settings**
```
Framework Preset: Vite
Build Command: npm run build
Output Directory: dist  
Install Command: npm install
```

### **4. Environment Variables**
Tambah di Vercel → Settings → Environment Variables:

```env
VITE_FIREBASE_API_KEY=AIzaSy...
VITE_FIREBASE_AUTH_DOMAIN=your-project.firebaseapp.com
VITE_FIREBASE_PROJECT_ID=your-project-id
VITE_FIREBASE_STORAGE_BUCKET=your-project.appspot.com
VITE_FIREBASE_MESSAGING_SENDER_ID=123456789
VITE_FIREBASE_APP_ID=1:123:web:abc123
VITE_GEMINI_API_KEY=AIzaSy...
```

### **5. Deploy**
- Klik "Deploy"
- Tunggu ~2-3 menit
- Dapat URL: `https://nekomo-web-xxx.vercel.app`

---

## **✅ Setelah Setup**

**Auto-Deploy Aktif:**
- Setiap `git push origin main` → otomatis deploy
- Preview URLs untuk branch lain
- Build logs tersedia di dashboard

**Quick Commands:**
```bash
npm run deploy         # Deploy to production
npm run deploy:preview # Deploy preview
```

---

## **🎯 Environment Variables yang Dibutuhkan**

Pastikan semua ENV vars di Vercel Dashboard sesuai dengan `.env.local`:

```env
# Firebase Config
VITE_FIREBASE_API_KEY=
VITE_FIREBASE_AUTH_DOMAIN=  
VITE_FIREBASE_PROJECT_ID=
VITE_FIREBASE_STORAGE_BUCKET=
VITE_FIREBASE_MESSAGING_SENDER_ID=
VITE_FIREBASE_APP_ID=

# Gemini AI
VITE_GEMINI_API_KEY=
```

---

## **🔄 Workflow**

```mermaid
flowchart LR
    A[Code Changes] --> B[git push main]
    B --> C[Vercel Auto Build]
    C --> D[Deploy to Production]  
    D --> E[Live URL Updated]
```

**🚀 Setup selesai! Setiap commit otomatis deploy ke production.**