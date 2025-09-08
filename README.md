# 🐱 **NEKOMO WEB - Mental Health Companion**

> **Gamified mental health tracking platform with daily login system and interactive DASS-21 assessment**

[![Firebase](https://img.shields.io/badge/Firebase-FFCA28?style=for-the-badge&logo=firebase&logoColor=black)](https://firebase.google.com/)
[![React](https://img.shields.io/badge/React-20232A?style=for-the-badge&logo=react&logoColor=61DAFB)](https://reactjs.org/)
[![TypeScript](https://img.shields.io/badge/TypeScript-007ACC?style=for-the-badge&logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-38B2AC?style=for-the-badge&logo=tailwind-css&logoColor=white)](https://tailwindcss.com/)

---

## 🎯 **QUICK OVERVIEW**

Nekomo Web adalah aplikasi kesehatan mental yang menggunakan **karakter kucing virtual** untuk memberikan dukungan emosional dan **sistem gamifikasi** untuk mendorong konsistensi self-monitoring. Platform ini menggabungkan:

- 🧠 **DASS-21 Scientific Assessment** untuk evaluasi mental health
- 📅 **Daily Login Tracking** dengan visual calendar feedback  
- 🐱 **Interactive Character** dengan 126+ motivational quotes
- ☁️ **Automated Monthly Reset** via Cloud Functions
- 📊 **Real-time Progress Visualization**

---

## 🚀 **QUICK START**

### **Prerequisites**
- Node.js 18+
- Firebase CLI
- Git

### **Installation**
```bash
# Clone repository
git clone https://github.com/your-repo/nekomo-web.git
cd nekomo-web

# Install dependencies
npm install

# Install Firebase Functions dependencies
cd functions && npm install && cd ..

# Start development server
npm run dev
```

### **Firebase Setup**
```bash
# Login to Firebase
firebase login

# Deploy Cloud Functions
firebase deploy --only functions

# Deploy Firestore Rules
firebase deploy --only firestore:rules

# Deploy to hosting (optional)
firebase deploy --only hosting
```

---

## ✨ **KEY FEATURES**

### 🏠 **Interactive Dashboard**
- **Nekomo Character**: Tap untuk motivational quotes
- **Smart Quiz Button**: Visual status dengan 3 kondisi
- **Responsive Design**: Optimized untuk semua device

### 📅 **Daily Login System** 
- **Automatic Tracking**: Login tercatat otomatis
- **Visual Calendar**: Centang hijau (login) / biru (quiz complete)
- **Monthly Statistics**: Progress tracking per bulan

### 🧠 **DASS-21 Mental Health Quiz**
- **21 Validated Questions**: Depression, Anxiety, Stress
- **Scientific Scoring**: Kategori Normal sampai Sangat Berat
- **Progress Tracking**: Visual hasil dan rekomendasi

### ☁️ **Backend Automation**
- **Monthly Auto-Reset**: Cloud Function reset data tanggal 1
- **Real-time Sync**: Optimistic updates + background sync
- **Error Recovery**: Auto-reload jika ada masalah sync

---

## 📱 **USER FLOW**

```mermaid
graph LR
    A[Login] --> B[Dashboard] 
    B --> C[Tap Nekomo]
    B --> D[Take Quiz]
    B --> E[View Calendar]
    D --> F[See Results]
    F --> G[Quiz Complete]
    G --> B
    E --> H[Monthly Progress]
```

---

## 🏗️ **ARCHITECTURE**

### **Frontend Stack**
- **React 18** + TypeScript
- **Vite** bundler dengan hot reload
- **Tailwind CSS** untuk styling
- **Custom Hooks** untuk state management

### **Backend Stack**  
- **Firebase Authentication**
- **Cloud Firestore** database
- **Cloud Functions** untuk automasi
- **Firebase Hosting**

### **Key Components**
```
src/
├── components/
│   ├── LoginCalendar.tsx      # 📅 Daily calendar
│   └── LoadingScreen.tsx      # Loading states
├── hooks/
│   ├── useDailyTracker.ts     # Login/quiz tracking  
│   └── useQuizStatus.ts       # Quiz status management
├── pages/
│   ├── Dashboard.tsx          # Main dashboard
│   └── Quiz.tsx              # DASS-21 assessment
└── contexts/
    └── AuthContext.tsx        # Authentication
```

---

## 🔧 **CONFIGURATION**

### **Environment Variables**
```env
# Firebase Config (src/lib/firebase.ts)
VITE_FIREBASE_API_KEY=your_api_key
VITE_FIREBASE_AUTH_DOMAIN=your_domain
VITE_FIREBASE_PROJECT_ID=your_project_id
```

### **Firebase Collections**
```javascript
// users/{userId}
{
  uid: string,
  email: string, 
  nickname: string,
  condition: string
}

// userDailyTracker/{userId}_{YYYY-MM}
{
  userId: string,
  month: "2025-01",
  days: {
    "01": { hasLogin: false, hasQuiz: false },
    "02": { hasLogin: false, hasQuiz: false },
    // ... hingga hari terakhir bulan
  }
}
```

---

## 🎨 **UI PREVIEW**

### **Dashboard**
- 🐱 Interactive Nekomo character dengan speech bubble
- 📊 Smart quiz button dengan status indicators  
- 📅 Calendar access dengan monthly statistics

### **Calendar View**
- 🟢 **Green Checkmark**: Login completed
- 🔵 **Blue Checkmark**: Login + Quiz completed
- ⚪ **Gray**: No login
- 🟡 **Yellow Ring**: Today indicator

### **Quiz Interface**
- 📋 21 questions dengan 4-point scale
- 📊 Real-time progress indicator
- 📈 Comprehensive results dengan color coding

---

## 🧪 **TESTING**

### **Development Testing**
```bash
# Run development server
npm run dev

# Build for production
npm run build

# Run linting
npm run lint
```

### **User Flow Testing**
1. ✅ Register new user → Auto-initialize tracker
2. ✅ Login daily → Calendar updates automatically  
3. ✅ Complete quiz → Button changes to checkmark
4. ✅ View calendar → Visual progress indicators
5. ✅ Monthly reset → Data resets tanggal 1

---

## 📊 **MONITORING**

### **Firebase Console**
- **Authentication**: User management
- **Firestore**: Database monitoring  
- **Functions**: Cloud Function logs
- **Analytics**: Usage statistics

### **Key Metrics**
- Daily Active Users (DAU)
- Quiz completion rate
- Login streak consistency
- DASS-21 score trends

---

## 🤝 **CONTRIBUTING**

### **Development Workflow**
1. Fork repository
2. Create feature branch: `git checkout -b feature/amazing-feature`
3. Commit changes: `git commit -m 'Add amazing feature'`
4. Push to branch: `git push origin feature/amazing-feature`
5. Open Pull Request

### **Code Style**
- TypeScript untuk type safety
- ESLint untuk code quality
- Prettier untuk formatting
- Conventional Commits

---

## 📄 **DOCUMENTATION**

- 📖 **[Full Documentation](DOCUMENTATION.md)** - Complete technical documentation
- 🚀 **[Deployment Guide](DEPLOYMENT.md)** - Step-by-step deployment instructions
- 🔧 **[API Reference](functions/src/index.ts)** - Cloud Functions documentation

---

## 📞 **SUPPORT**

- 🐛 **Issues**: Report bugs via GitHub Issues
- 💡 **Feature Requests**: Submit ideas for new features
- 📧 **Contact**: Technical support and questions

---

**Made with 💚 for mental health awareness and support**

*Nekomo Web - Your daily mental health companion* 🐱✨
