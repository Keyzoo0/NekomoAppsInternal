#!/bin/bash

echo "🔄 Restoring original Firestore rules..."

# Check if backup exists
if [ ! -f "../firestore.rules.backup" ]; then
    echo "❌ Backup file not found: firestore.rules.backup"
    exit 1
fi

# Restore backup
cp ../firestore.rules.backup ../firestore.rules
echo "✅ Rules restored from backup"

# Deploy restored rules
cd ..
firebase deploy --only firestore:rules
echo "🚀 Original rules deployed successfully"

echo "⚠️  Admin panel will no longer work with restored rules"
echo "✅ Production rules restored - system is secure"