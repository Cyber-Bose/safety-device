// firebase.config.ts

import { initializeApp } from "firebase/app"
import { getDatabase, ref, onValue, DatabaseReference } from "firebase/database"

export interface FirebaseConfig {
  apiKey: string
  authDomain: string
  databaseURL: string
  projectId: string
  storageBucket: string
  messagingSenderId: string
  appId: string
  measurementId?: string
}

// ✅ Your Firebase configuration
const firebaseConfig: FirebaseConfig = {
  apiKey: "AIzaSyA-ivHZoKBDdvFdTNkJQRiVDAEFP3_iUck",
  authDomain: "safety-wearable-device.firebaseapp.com",
  databaseURL: "https://safety-wearable-device-default-rtdb.firebaseio.com",
  projectId: "safety-wearable-device",
  storageBucket: "safety-wearable-device.appspot.com", // fixed typo
  messagingSenderId: "273247893223",
  appId: "1:273247893223:web:779e90ea29b024c3ff1442",
  measurementId: "G-ZHSNGMQ2ME",
}

// ✅ Initialize Firebase app
const app = initializeApp(firebaseConfig)
const database = getDatabase(app)

// ✅ Utility: Listen for GPS Data
export const listenToGPSData = (deviceId: string, callback: (data: any) => void) => {
  // 🔥 Adjusted path to match your Firebase structure
  const gpsRef: DatabaseReference = ref(database, `${deviceId}/location`)
  
  const unsubscribe = onValue(gpsRef, (snapshot) => {
    const data = snapshot.val()
    callback(data)
  })
  
  return unsubscribe // Cleanup function
}

// ✅ Utility: Listen for Device Status
export const listenToDeviceStatus = (deviceId: string, callback: (data: any) => void) => {
  // Optional: Check if your DB has /device1/status
  const statusRef: DatabaseReference = ref(database, `${deviceId}/status`)
  
  const unsubscribe = onValue(statusRef, (snapshot) => {
    const data = snapshot.val()
    callback(data)
  })
  
  return unsubscribe
}

export { database }
