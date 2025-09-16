# 🚀 **VERCEL AUTO-DEPLOYMENT SETUP**

## **Cara Setup Auto-Deployment GitHub → Vercel**

### **Metode 1: Vercel Dashboard (Recommended)**

1. **Login ke Vercel**
   - Buka https://vercel.com
   - Login dengan GitHub account

2. **Import Repository**
   ```
   1. Klik "Add New..." → "Project"
   2. Pilih repository: NekomoAppsInternal  
   3. Klik "Import"
   ```

3. **Configure Build Settings**
   ```
   Framework Preset: Vite
   Build Command: npm run build
   Output Directory: dist
   Install Command: npm install
   Root Directory: ./
   ```

4. **Environment Variables**
   Tambahkan di Vercel Dashboard → Settings → Environment Variables:
   ```
   VITE_FIREBASE_API_KEY=your_firebase_api_key
   VITE_FIREBASE_AUTH_DOMAIN=your_project.firebaseapp.com
   VITE_FIREBASE_PROJECT_ID=your_project_id
   VITE_FIREBASE_STORAGE_BUCKET=your_project.appspot.com
   VITE_FIREBASE_MESSAGING_SENDER_ID=your_sender_id
   VITE_FIREBASE_APP_ID=your_app_id
   VITE_GEMINI_API_KEY=your_gemini_api_key
   ```

5. **Deploy**
   - Klik "Deploy"
   - Vercel akan otomatis deploy setiap push ke main branch

---

### **Metode 2: Vercel CLI**

1. **Install & Login**
   ```bash
   npm i -g vercel
   vercel login
   ```

2. **Deploy Pertama Kali**
   ```bash
   vercel --prod
   ```

3. **Setup Auto-Deploy**
   ```bash
   vercel --prod --confirm
   ```

---

## **✅ Hasil Auto-Deployment**

Setelah setup, setiap kali kamu:
- `git push origin main` 
- Vercel otomatis build & deploy
- Dapat URL: `https://nekomo-web-xxx.vercel.app`

## **📱 Production Features**

- ✅ **Auto Build**: Setiap push main branch
- ✅ **Preview URLs**: Untuk setiap PR/branch  
- ✅ **SSL Certificate**: HTTPS otomatis
- ✅ **CDN**: Global fast loading
- ✅ **Analytics**: Built-in analytics
- ✅ **Custom Domain**: Bisa tambah domain sendiri

## **🔧 Build Configuration**

File `vercel.json` sudah dikonfigurasi dengan:
- SPA routing untuk React Router
- Optimized static build  
- Environment variables mapping
- Proper caching headers

## **📊 Monitoring**

Setelah deploy, kamu bisa monitor:
- Build logs di Vercel Dashboard
- Performance metrics
- Error tracking  
- Deployment history

## **🎯 Tips**

1. **Branch Strategy**: 
   - `main` branch → Production deployment
   - Feature branches → Preview deployments

2. **Environment Variables**:
   - Set di Vercel Dashboard, bukan di kode
   - Gunakan prefix `VITE_` untuk client variables

3. **Custom Domain**:
   - Bisa tambah domain sendiri di Settings → Domains
   - DNS otomatis dikonfigurasi

---

**🚀 Happy Deploying! Setiap commit main branch akan otomatis live di production.**