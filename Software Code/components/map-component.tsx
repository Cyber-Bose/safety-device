"use client"

import { useEffect, useRef } from "react"
import dynamic from 'next/dynamic'

interface GPSData {
  latitude: number
  longitude: number
  timestamp: number
  accuracy?: number
  altitude?: number
  speed?: number
}

interface MapComponentProps {
  gpsData: GPSData | null
}

// Dynamic import to avoid SSR issues
const MapComponent = ({ gpsData }: MapComponentProps) => {
  const mapRef = useRef<HTMLDivElement>(null)
  const mapInstanceRef = useRef<any>(null)
  const markerRef = useRef<any>(null)

  useEffect(() => {
    const initMap = async () => {
      if (typeof window !== "undefined" && mapRef.current && !mapInstanceRef.current) {
        try {
          const L = (await import("leaflet")).default

          // Fix default marker icons
          delete (L.Icon.Default.prototype as any)._getIconUrl
          L.Icon.Default.mergeOptions({
            iconRetinaUrl: "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon-2x.png",
            iconUrl: "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon.png",
            shadowUrl: "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png",
          })

          // Initialize map
          const map = L.map(mapRef.current).setView([40.7128, -74.006], 13)

          L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
            attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
          }).addTo(map)

          mapInstanceRef.current = map
        } catch (error) {
          console.error("Error initializing map:", error)
        }
      }
    }

    // Small delay to ensure DOM is ready
    const timer = setTimeout(initMap, 100)
    return () => clearTimeout(timer)
  }, [])

  useEffect(() => {
    if (gpsData && mapInstanceRef.current) {
      const updateMap = async () => {
        try {
          const L = (await import("leaflet")).default
          const map = mapInstanceRef.current

          // Remove existing marker
          if (markerRef.current) {
            map.removeLayer(markerRef.current)
          }

          // Add new marker
          const marker = L.marker([gpsData.latitude, gpsData.longitude])
            .addTo(map)
            .bindPopup(`
              <div>
                <strong>Current Location</strong><br/>
                Lat: ${gpsData.latitude.toFixed(6)}<br/>
                Lng: ${gpsData.longitude.toFixed(6)}<br/>
                Time: ${new Date(gpsData.timestamp).toLocaleTimeString()}
                ${gpsData.accuracy ? `<br/>Accuracy: ${gpsData.accuracy.toFixed(1)}m` : ""}
              </div>
            `)

          markerRef.current = marker

          // Center map on new location
          map.setView([gpsData.latitude, gpsData.longitude], map.getZoom())
        } catch (error) {
          console.error("Error updating map:", error)
        }
      }

      updateMap()
    }
  }, [gpsData])

  useEffect(() => {
    return () => {
      // Cleanup map on unmount
      if (mapInstanceRef.current) {
        mapInstanceRef.current.remove()
        mapInstanceRef.current = null
      }
    }
  }, [])

  return (
    <div 
      ref={mapRef} 
      className="w-full h-full min-h-[400px]" 
      style={{ minHeight: '400px' }}
    />
  )
}

// Export with dynamic import to prevent SSR issues
export default dynamic(() => Promise.resolve(MapComponent), {
  ssr: false,
  loading: () => <div className="w-full h-full min-h-[400px] bg-gray-100 flex items-center justify-center">Loading map...</div>
})