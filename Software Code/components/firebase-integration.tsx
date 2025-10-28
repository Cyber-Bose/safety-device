"use client"

import { useState } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Code, Database, Settings } from "lucide-react"

export default function FirebaseIntegration() {
  const [config, setConfig] = useState({
    apiKey: "",
    authDomain: "",
    databaseURL: "",
    projectId: "",
    storageBucket: "",
    messagingSenderId: "",
    appId: "",
  })

  return (
    <div className="max-w-4xl mx-auto p-6 space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Settings className="h-5 w-5" />
            Firebase Integration Setup
          </CardTitle>
          <CardDescription>Configure your Firebase project to connect your wearable device data</CardDescription>
        </CardHeader>
        <CardContent>
          <Tabs defaultValue="config" className="w-full">
            <TabsList className="grid w-full grid-cols-3">
              <TabsTrigger value="config">Configuration</TabsTrigger>
              <TabsTrigger value="database">Database Structure</TabsTrigger>
              <TabsTrigger value="code">Implementation</TabsTrigger>
            </TabsList>

            <TabsContent value="config" className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="apiKey">API Key</Label>
                  <Input
                    id="apiKey"
                    placeholder="Your Firebase API Key"
                    value={config.apiKey}
                    onChange={(e) => setConfig({ ...config, apiKey: e.target.value })}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="authDomain">Auth Domain</Label>
                  <Input
                    id="authDomain"
                    placeholder="your-project.firebaseapp.com"
                    value={config.authDomain}
                    onChange={(e) => setConfig({ ...config, authDomain: e.target.value })}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="databaseURL">Database URL</Label>
                  <Input
                    id="databaseURL"
                    placeholder="https://your-project-default-rtdb.firebaseio.com/"
                    value={config.databaseURL}
                    onChange={(e) => setConfig({ ...config, databaseURL: e.target.value })}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="projectId">Project ID</Label>
                  <Input
                    id="projectId"
                    placeholder="your-project-id"
                    value={config.projectId}
                    onChange={(e) => setConfig({ ...config, projectId: e.target.value })}
                  />
                </div>
              </div>
              <Button className="w-full">Save Configuration</Button>
            </TabsContent>

            <TabsContent value="database" className="space-y-4">
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Database className="h-5 w-5" />
                    Recommended Database Structure
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <pre className="bg-muted p-4 rounded-lg text-sm overflow-x-auto">
                    {`{
  "gps-data": {
    "device-id": {
      "latitude": 40.7128,
      "longitude": -74.0060,
      "timestamp": 1640995200000,
      "accuracy": 5.2,
      "altitude": 45.6,
      "speed": 12.3
    }
  },
  "devices": {
    "device-id": {
      "name": "Wearable Device 1",
      "lastSeen": 1640995200000,
      "isActive": true
    }
  }
}`}
                  </pre>
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="code" className="space-y-4">
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Code className="h-5 w-5" />
                    Firebase Integration Code
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <pre className="bg-muted p-4 rounded-lg text-sm overflow-x-auto">
                    {`// Install Firebase SDK
npm install firebase

// Initialize Firebase
import { initializeApp } from 'firebase/app'
import { getDatabase, ref, onValue } from 'firebase/database'

const firebaseConfig = {
  // Your config here
}

const app = initializeApp(firebaseConfig)
const database = getDatabase(app)

// Listen for real-time GPS updates
const gpsRef = ref(database, 'gps-data/device-id')
onValue(gpsRef, (snapshot) => {
  const data = snapshot.val()
  if (data) {
    updateMap(data)
  }
})`}
                  </pre>
                </CardContent>
              </Card>
            </TabsContent>
          </Tabs>
        </CardContent>
      </Card>
    </div>
  )
}
