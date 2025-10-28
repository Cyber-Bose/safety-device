"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { MapPin, Wifi, WifiOff, Satellite, Clock, Activity, RefreshCw } from "lucide-react"
import dynamic from "next/dynamic"
import { listenToGPSData, listenToDeviceStatus } from "@/lib/firebase"

// Dynamically import the map component
const MapComponent = dynamic(() => import("@/components/map-component"), {
  ssr: false,
  loading: () => (
    <div className="w-full h-96 flex items-center justify-center animate-pulse bg-gradient-to-br from-slate-100 to-slate-200 rounded-lg">
      <p className="text-muted-foreground">Loading interactive map…</p>
    </div>
  )
})

interface GPSData {
  latitude: number
  longitude: number
  timestamp: number
  accuracy?: number
  altitude?: number
  speed?: number
}

interface DeviceStatus {
  isOnline: boolean
  lastSeen: number
  deviceName: string
  batteryLevel: number
}

export default function GPSTracker() {
  const [gpsData, setGpsData] = useState<GPSData | null>(null)
  const [deviceStatus, setDeviceStatus] = useState<DeviceStatus | null>(null)
  const [isConnected, setIsConnected] = useState(false)
  const [lastUpdate, setLastUpdate] = useState<Date | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [connectionQuality, setConnectionQuality] = useState<'excellent' | 'good' | 'poor'>('good')

  // ✅ This is your actual device ID from Firebase
  const DEVICE_ID = "device1"

  useEffect(() => {
    let unsubscribeGPS: (() => void) | null = null
    let unsubscribeStatus: (() => void) | null = null

    const setupFirebaseListeners = () => {
      setIsLoading(true)
      setError(null)

      // ✅ Listen to GPS Data
      unsubscribeGPS = listenToGPSData(DEVICE_ID, (data) => {
        if (data) {
          setGpsData({
            latitude: data.latitude,
            longitude: data.longitude,
            timestamp: data.timestamp,
            accuracy: data.accuracy,
            altitude: data.altitude,
            speed: data.speed,
          })
          setLastUpdate(new Date())
          setIsConnected(true)
          setIsLoading(false)

          const dataAge = Date.now() - data.timestamp
          setConnectionQuality(
            dataAge < 30000 ? "excellent" :
            dataAge < 120000 ? "good" : "poor"
          )
        } else {
          setError("No GPS data found")
          setIsConnected(false)
          setIsLoading(false)
        }
      })

      // ✅ Listen to Device Status
      unsubscribeStatus = listenToDeviceStatus(DEVICE_ID, (status) => {
        if (status) {
          setDeviceStatus(status)
        }
      })
    }

    setupFirebaseListeners()

    return () => {
      if (unsubscribeGPS) unsubscribeGPS()
      if (unsubscribeStatus) unsubscribeStatus()
    }
  }, [DEVICE_ID])

  const formatTimestamp = (timestamp: any) => {
    // Handle null, undefined, or empty values
    if (!timestamp || timestamp === 0) {
      return "No timestamp"
    }

    try {
      let date;
      
      // Handle Firebase Timestamp objects
      if (timestamp && typeof timestamp === 'object' && timestamp.seconds) {
        date = new Date(timestamp.seconds * 1000)
      }
      // Handle Firebase Timestamp with toDate method
      else if (timestamp && typeof timestamp.toDate === 'function') {
        date = timestamp.toDate()
      }
      // Handle regular numbers (milliseconds)
      else if (typeof timestamp === 'number') {
        // If timestamp seems to be in seconds (less than year 2001), convert to milliseconds
        if (timestamp < 1000000000000) {
          date = new Date(timestamp * 1000)
        } else {
          date = new Date(timestamp)
        }
      }
      // Handle string timestamps
      else if (typeof timestamp === 'string') {
        date = new Date(timestamp)
      }
      // Default case
      else {
        date = new Date(timestamp)
      }

      // Check if date is valid
      if (!date || isNaN(date.getTime())) {
        return `Invalid: ${timestamp}`
      }

      // Simple, reliable formatting
      const day = String(date.getDate()).padStart(2, '0')
      const month = String(date.getMonth() + 1).padStart(2, '0')
      const year = date.getFullYear()
      const hours = String(date.getHours()).padStart(2, '0')
      const minutes = String(date.getMinutes()).padStart(2, '0')
      const seconds = String(date.getSeconds()).padStart(2, '0')

      return `${day}/${month}/${year} ${hours}:${minutes}:${seconds}`

    } catch (error) {
      return `Error: ${timestamp}`
    }
  }

  const formatCoordinate = (coord: number, decimals = 6) =>
    coord.toFixed(decimals)

  const refreshData = () => {
    setIsLoading(true)
    setTimeout(() => setIsLoading(false), 1000)
  }

  return (
    <div className="min-h-screen p-4 bg-gradient-to-br from-slate-50 via-blue-50 to-slate-100">
      <div className="max-w-4xl mx-auto space-y-6">
        {/* Header */}
        <div className="text-center">
          <h1 className="text-3xl font-bold"> ResQ</h1>
          <h2 className="text-3xl font-bold">GPS Tracker Pro</h2>
          <p className="text-muted-foreground">Real-time location tracking</p>
          <Button onClick={refreshData} className="mt-2">
            <RefreshCw className={`h-4 w-4 ${isLoading ? "animate-spin" : ""}`} />
            Refresh
          </Button>
        </div>

        {/* GPS Info */}
        <Card>
          <CardHeader>
            <CardTitle>
              {isConnected ? <Wifi className="text-green-500" /> : <WifiOff className="text-red-500" />}
              {isConnected ? " Connected" : " Disconnected"}
            </CardTitle>
          </CardHeader>
          <CardContent>
            {gpsData ? (
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <p>Latitude: <span className="font-mono">{formatCoordinate(gpsData.latitude)}</span></p>
                  <p>Longitude: <span className="font-mono">{formatCoordinate(gpsData.longitude)}</span></p>
                </div>
                <div>
                  <p>Timestamp: {formatTimestamp(gpsData.timestamp)}</p>
                  <p>Accuracy: {gpsData.accuracy ?? "N/A"} m</p>
                </div>
              </div>
            ) : (
              <p>No GPS data available</p>
            )}
          </CardContent>
        </Card>

        {/* Map */}
        <Card>
          <CardHeader>
            <CardTitle><MapPin className="text-primary" /> Live Map</CardTitle>
          </CardHeader>
          <CardContent>
            <MapComponent gpsData={gpsData} />
          </CardContent>
        </Card>

        {/* Device Status */}
        {deviceStatus && (
          <Card>
            <CardHeader>
              <CardTitle>Device Info</CardTitle>
            </CardHeader>
            <CardContent>
              <p>Name: {deviceStatus.deviceName}</p>
              <p>Battery: {deviceStatus.batteryLevel}%</p>
              <p>Last Seen: {formatTimestamp(deviceStatus.lastSeen)}</p>
            </CardContent>
          </Card>
        )}

        {/* Error */}
        {error && (
          <div className="text-red-600 font-semibold text-center">{error}</div>
        )}
      </div>
    </div>
  )
}