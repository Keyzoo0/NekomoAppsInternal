const functions = require("firebase-functions");
const admin = require("firebase-admin");

admin.initializeApp();
const db = admin.firestore();

// Helper function to get days in a month
function getDaysInMonth(year: number, month: number): number {
  return new Date(year, month, 0).getDate();
}

// Helper function to create monthly tracker structure
function createMonthlyTracker(userId: string, year: number, month: number) {
  const monthStr = `${year}-${month.toString().padStart(2, "0")}`;
  const daysInMonth = getDaysInMonth(year, month);
  
  const days: { [key: string]: { hasLogin: boolean; hasQuiz: boolean; hasGame: boolean; finalScore: { depression: number; anxiety: number; stress: number } } } = {};
  
  for (let day = 1; day <= daysInMonth; day++) {
    const dayStr = day.toString().padStart(2, "0");
    days[dayStr] = {
      hasLogin: false,
      hasQuiz: false,
      hasGame: false,
      finalScore: {
        depression: 0,
        anxiety: 0,
        stress: 0
      }
    };
  }
  
  return {
    userId,
    month: monthStr,
    days,
    createdAt: admin.firestore.FieldValue.serverTimestamp(),
    updatedAt: admin.firestore.FieldValue.serverTimestamp(),
  };
}

// Cloud Function: Reset monthly tracker on the 1st of every month
exports.resetMonthlyTracker = functions.pubsub
  .schedule("0 0 1 * *") // At 00:00 on day-of-month 1
  .timeZone("Asia/Jakarta") // Indonesian time zone
  .onRun(async (context: any) => {
    console.log("🚀 Starting monthly reset...");
    
    try {
      const now = new Date();
      const currentYear = now.getFullYear();
      const currentMonth = now.getMonth() + 1; // JavaScript months are 0-indexed
      
      console.log(`📅 Resetting for ${currentYear}-${currentMonth.toString().padStart(2, "0")}`);
      
      // Get all users
      const usersSnapshot = await db.collection("users").get();
      console.log(`👥 Found ${usersSnapshot.size} users to process`);
      
      const batch = db.batch();
      let processedCount = 0;
      
      // Process each user
      for (const userDoc of usersSnapshot.docs) {
        const userId = userDoc.id;
        const monthlyData = createMonthlyTracker(userId, currentYear, currentMonth);
        
        // Create document for this month
        const docRef = db.collection('userDailyTracker').doc(`${userId}_${monthlyData.month}`);
        batch.set(docRef, monthlyData);
        
        processedCount++;
      }
      
      // Commit the batch
      await batch.commit();
      
      console.log(`✅ Successfully reset monthly tracker for ${processedCount} users`);
      
      return {
        success: true,
        processedUsers: processedCount,
        month: `${currentYear}-${currentMonth.toString().padStart(2, "0")}`,
      };
    } catch (error) {
      console.error("❌ Error in resetMonthlyTracker:", error);
      throw error;
    }
  });

// Cloud Function: Manually trigger monthly reset (for testing)
exports.manualResetMonthlyTracker = functions.https.onCall(async (data: any, context: any) => {
  // Only allow authenticated users (optional: add admin check)
  if (!context.auth) {
    throw new functions.https.HttpsError("unauthenticated", "User must be authenticated");
  }
  
  console.log("🔧 Manual reset triggered by:", context.auth.uid);
  
  try {
    const now = new Date();
    const currentYear = now.getFullYear();
    const currentMonth = now.getMonth() + 1;
    
    // Get all users
    const usersSnapshot = await db.collection("users").get();
    console.log(`👥 Found ${usersSnapshot.size} users to process`);
    
    const batch = db.batch();
    let processedCount = 0;
    
    // Process each user
    for (const userDoc of usersSnapshot.docs) {
      const userId = userDoc.id;
      const monthlyData = createMonthlyTracker(userId, currentYear, currentMonth);
      
      // Create document for this month
      const docRef = db.collection("userDailyTracker").doc(`${userId}_${monthlyData.month}`);
      batch.set(docRef, monthlyData);
      
      processedCount++;
    }
    
    // Commit the batch
    await batch.commit();
    
    console.log(`✅ Manual reset completed for ${processedCount} users`);
    
    return {
      success: true,
      processedUsers: processedCount,
      month: `${currentYear}-${currentMonth.toString().padStart(2, "0")}`,
    };
  } catch (error) {
    console.error("❌ Error in manual reset:", error);
    throw new functions.https.HttpsError("internal", "Reset failed");
  }
});

// Cloud Function: Initialize user daily tracker (called when user registers)
exports.initializeUserTracker = functions.firestore
  .document("users/{userId}")
  .onCreate(async (snap: any, context: any) => {
    const userId = context.params.userId;
    console.log(`🆕 Initializing tracker for new user: ${userId}`);
    
    try {
      const now = new Date();
      const currentYear = now.getFullYear();
      const currentMonth = now.getMonth() + 1;
      
      const monthlyData = createMonthlyTracker(userId, currentYear, currentMonth);
      
      // Create document for this month
      const docRef = db.collection("userDailyTracker").doc(`${userId}_${monthlyData.month}`);
      
      // Check if document already exists to avoid conflicts
      const existingDoc = await docRef.get();
      if (!existingDoc.exists) {
        await docRef.set(monthlyData);
        console.log(`✅ Tracker initialized for user: ${userId}`);
      } else {
        console.log(`ℹ️ Tracker already exists for user: ${userId}`);
      }
      
      return { success: true };
    } catch (error) {
      console.error(`❌ Error initializing tracker for user ${userId}:`, error);
      // Don't throw error to prevent function retry loops
      return { success: false, error: error.message };
    }
  });