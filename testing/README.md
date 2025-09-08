# 🐱 Nekomo Admin Monitor

> **Admin monitoring panel untuk memantau semua user yang terdaftar di Firestore**

## 📖 Deskripsi

HTML standalone untuk monitoring dan management user dalam sistem Nekomo Web. Panel admin ini memungkinkan Anda untuk:

- 👥 **Melihat semua user** yang terdaftar di Firestore
- 📊 **Monitor statistik** user activity dan tracker status  
- 🔍 **Detail user** dengan modal popup interactive
- 📅 **Cek monthly tracker** dan buat jika belum ada
- 📈 **Visual calendar** untuk activity monitoring per user

## 🚀 Cara Penggunaan

### **⚠️ PENTING: Setup Permissions Dulu**

Admin panel memerlukan akses read ke semua users di Firestore. Rules default tidak mengizinkan ini.

#### **Option 1: Deploy Testing Rules (Recommended)**
```bash
# Rules testing sudah di-deploy, admin panel seharusnya bekerja
# Jika tidak bekerja, jalankan:
firebase deploy --only firestore:rules
```

#### **Option 2: Manual Rules Update** 
Jika masih error, update `firestore.rules` dengan:
```javascript
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    match /users/{userId} {
      allow read: if true;  // TESTING ONLY
      allow write: if request.auth != null && request.auth.uid == userId;
    }
    match /userDailyTracker/{document} {
      allow read, write: if true;  // TESTING ONLY  
    }
  }
}
```

#### **🔒 Restore Production Rules Setelah Testing**
```bash
# Jalankan script restore
./testing/restore-rules.sh

# Atau manual:
cp firestore.rules.backup firestore.rules
firebase deploy --only firestore:rules
```

### **1. Buka File HTML**
```bash
# Navigasi ke folder testing
cd testing

# Buka dengan browser (pilih salah satu):
open admin-monitor.html           # macOS
start admin-monitor.html          # Windows  
xdg-open admin-monitor.html       # Linux

# Atau double-click file admin-monitor.html
```

### **2. Fitur Dashboard**

#### **📊 Statistics Panel**
- **Total Users**: Jumlah semua user terdaftar
- **Active Users**: User yang memiliki monthly tracker
- **Trackers Created**: Total tracker yang sudah dibuat
- **Total Logins Today**: Login hari ini dari semua user

#### **👥 User Grid**
- **User Cards**: Menampilkan nickname, email, dan status
- **Status Indicator**: 
  - 🟢 **Hijau**: Monthly tracker sudah ada
  - 🔴 **Merah**: Monthly tracker belum ada
- **Click User**: Buka detail modal popup

### **3. User Detail Modal**

#### **Klik nama user** → Modal popup terbuka dengan:

**📅 Tracker Status Section:**
- ✅ **Jika ada**: Menampilkan info created/updated time
- ❌ **Jika belum ada**: Tombol "Buat Monthly Tracker"

**📈 Calendar View:**
- **Visual calendar** bulan saat ini
- **Activity indicators**:
  - 🟢 **Hijau**: Login saja
  - 🔵 **Biru**: Login + Quiz complete  
  - ⚪ **Abu-abu**: Tidak ada activity
- **Today indicator**: Border kuning untuk hari ini
- **Activity Summary**: Statistics login days, quiz days, completion rate

### **4. Membuat Monthly Tracker**

Jika user belum punya monthly tracker:
1. **Klik tombol** "🛠️ Buat Monthly Tracker"
2. **System otomatis** create struktur monthly data
3. **Calendar muncul** dengan semua hari initialized
4. **Statistics terupdate** otomatis

## 🔧 Technical Details

### **Firebase Integration**
```javascript
// Menggunakan Firebase Web SDK v10.7.1
- firebase-app-compat.js
- firebase-firestore-compat.js  
- firebase-auth-compat.js
```

### **Firestore Collections**
```
users/{userId}           # User profiles
userDailyTracker/{uid}_{YYYY-MM}  # Monthly activity data
```

### **Data Structure**
```javascript
// User document
{
  uid: "user123",
  email: "user@example.com", 
  nickname: "NekoChan",
  condition: "tenang"
}

// Monthly tracker document  
{
  userId: "user123",
  month: "2025-09",
  days: {
    "01": { hasLogin: false, hasQuiz: false },
    "02": { hasLogin: true, hasQuiz: true },
    // ... all days in month
  },
  createdAt: timestamp,
  updatedAt: timestamp
}
```

## 🎨 Features

### **📱 Responsive Design**
- ✅ Desktop optimized
- ✅ Mobile friendly
- ✅ Modern glassmorphism UI

### **🔄 Real-time Updates**
- ✅ Auto-refresh statistics
- ✅ Modal data sync
- ✅ Error handling & recovery

### **⚡ Performance**
- ✅ Optimized Firestore queries
- ✅ Cached data loading
- ✅ Smooth animations

### **🔒 Security**
- ⚠️ **SANGAT PENTING**: File ini hanya untuk testing/development
- ⚠️ **JANGAN deploy** ke production tanpa proper authentication
- ⚠️ **Testing rules** memberikan akses read ke semua data
- 🔒 **WAJIB restore** production rules setelah testing
- 🛡️ **Production rules** sudah di-backup di `firestore.rules.backup`

## 🛠️ Troubleshooting

### **Firebase Connection Error**
```bash
# Pastikan Firebase config benar di line 190-197
const firebaseConfig = {
  apiKey: "your-api-key",
  authDomain: "your-domain",
  projectId: "your-project-id",
  // ...
};
```

### **Firestore Permission Error**
```bash
# Temporary rule untuk testing (JANGAN untuk production):
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    match /{document=**} {
      allow read, write: if true;  // TESTING ONLY!
    }
  }
}
```

### **No Data Showing**
1. ✅ Check browser console untuk errors
2. ✅ Verify Firebase project ID
3. ✅ Ensure users collection exists
4. ✅ Check network connectivity

## 📋 Usage Examples

### **Scenario 1: Monitor New Users**
1. User baru register → Cek di admin panel
2. Klik nama user → Buka modal
3. Jika no tracker → Klik "Buat Monthly Tracker"  
4. Calendar muncul → Monitor activity

### **Scenario 2: Troubleshoot User Issues**
1. User report problem → Find user di grid
2. Check tracker status → Lihat calendar activity
3. Analyze login/quiz patterns → Identify issues
4. Create tracker if needed → Test resolution

### **Scenario 3: Monthly Monitoring**
1. Start of month → Check all users
2. Identify missing trackers → Bulk create if needed  
3. Monitor daily activity → Track engagement
4. Generate reports → Share statistics

## 🔮 Future Enhancements

- 🔄 **Auto-refresh** data setiap X detik
- 📊 **Charts & graphs** untuk analytics
- 💾 **Export data** ke CSV/Excel  
- 🔍 **Search & filter** users
- 📱 **Mobile app** version
- 🔔 **Alert system** untuk inactive users

---

**🐱 Happy Monitoring! Semua user Nekomo Web dapat dipantau dengan mudah!**