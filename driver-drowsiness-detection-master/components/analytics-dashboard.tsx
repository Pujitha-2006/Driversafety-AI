"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { BarChart3, TrendingUp, AlertTriangle, Clock, Eye, Activity, Trash2 } from "lucide-react"
import {
  Area,
  ComposedChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
  CartesianGrid,

} from "recharts"
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog"
import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"

function formatDuration(seconds: number | string) {
  if (typeof seconds === "string") return seconds
  const hrs = Math.floor(seconds / 3600)
  const mins = Math.floor((seconds % 3600) / 60)
  const secs = seconds % 60
  if (hrs > 0) {
    return `${hrs}h ${mins}m ${secs}s`
  }
  return `${mins}m ${secs}s`
}

export function AnalyticsDashboard() {
  const [sessions, setSessions] = useState<any[]>([])
  const [selectedSession, setSelectedSession] = useState<any>(null)

  useEffect(() => {
     try {
         const data = localStorage.getItem("drowsiness-sessions")
         if (data) {
             const parsed = JSON.parse(data)
             setSessions(parsed)
             if (parsed.length > 0) {
                 setSelectedSession(parsed[0])
             }
         }
     } catch (e) {
         console.error("Failed to load sessions:", e)
     }
  }, [])

  const handleDeleteAll = () => {
    localStorage.removeItem("drowsiness-sessions")
    setSessions([])
    setSelectedSession(null)
  }

  const totalSessions = sessions.length
  // If no sessions, show default or zeros
  const avgRiskScore = totalSessions > 0 ? Math.round(sessions.reduce((acc, s) => acc + (s.maxRiskScore || 0), 0) / totalSessions) : 0
  const totalAlerts = sessions.reduce((acc, s) => acc + (s.alertsTriggered || 0), 0)
  const criticalSessions = sessions.filter((s) => s.maxRiskLevel === "critical").length

  const getRiskBadgeColor = (level: string) => {
    switch (level) {
      case "safe":
        return "bg-chart-3/20 text-chart-3"
      case "warning":
        return "bg-chart-3/30 text-chart-3"
      case "critical":
        return "bg-destructive/20 text-destructive"
      default:
        return "bg-muted text-muted-foreground"
    }
  }

  return (
    <div className="w-full max-w-7xl mx-auto px-4 py-8">
      <div className="mb-6 flex flex-col items-start justify-between gap-4 md:flex-row md:items-center">
        <div>
          <h1 className="mb-2 text-3xl font-bold tracking-tight">Analytics Dashboard</h1>
          <p className="text-muted-foreground">Review your detection sessions and drowsiness patterns</p>
        </div>

        {totalSessions > 0 && (
          <AlertDialog>
            <AlertDialogTrigger asChild>
              <Button variant="destructive" size="sm" className="gap-2 cursor-pointer">
                <Trash2 className="h-4 w-4" />
                Clear History
              </Button>
            </AlertDialogTrigger>
            <AlertDialogContent>
              <AlertDialogHeader>
                <AlertDialogTitle>Are you absolutely sure?</AlertDialogTitle>
                <AlertDialogDescription>
                  This action cannot be undone. This will permanently delete all your recorded detection sessions from your
                  local browser storage.
                </AlertDialogDescription>
              </AlertDialogHeader>
              <AlertDialogFooter>
                <AlertDialogCancel className="cursor-pointer">Cancel</AlertDialogCancel>
                <AlertDialogAction onClick={handleDeleteAll} className="cursor-pointer bg-destructive text-destructive-foreground hover:bg-destructive/90">
                  Delete All
                </AlertDialogAction>
              </AlertDialogFooter>
            </AlertDialogContent>
          </AlertDialog>
        )}
      </div>

      {/* Summary Cards */}
      <div className="mb-8 grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Sessions</CardTitle>
            <Activity className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{totalSessions}</div>
            <p className="text-xs text-muted-foreground">Last 7 days</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Avg Risk Score</CardTitle>
            <TrendingUp className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{avgRiskScore}%</div>
            <p className="text-xs text-muted-foreground">Across all sessions</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Alerts</CardTitle>
            <AlertTriangle className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{totalAlerts}</div>
            <p className="text-xs text-muted-foreground">Warnings triggered</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Critical Events</CardTitle>
            <Eye className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{criticalSessions}</div>
            <p className="text-xs text-muted-foreground">High-risk sessions</p>
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        {/* Session Timeline */}
        <div className="lg:col-span-2">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <BarChart3 className="h-5 w-5" />
                Session Timeline
              </CardTitle>
              <CardDescription>Risk score progression during selected session</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {/* Chart */}
                <div className="h-64 w-full">
                  {selectedSession && selectedSession.timeline && selectedSession.timeline.length > 0 ? (
                     <ResponsiveContainer width="100%" height="100%">
                        <ComposedChart
                          data={selectedSession.timeline}
                          margin={{ top: 10, right: 10, left: -20, bottom: 0 }}
                        >
                          <defs>
                            <linearGradient id="colorScore" x1="0" y1="0" x2="0" y2="1">
                              <stop offset="5%" stopColor="#f43f5e" stopOpacity={0.3}/>
                              <stop offset="95%" stopColor="#f43f5e" stopOpacity={0}/>
                            </linearGradient>
                          </defs>
                          <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="hsl(var(--border))" />
                          <XAxis 
                            dataKey="time" 
                            stroke="hsl(var(--muted-foreground))" 
                            fontSize={12} 
                            tickLine={false} 
                            axisLine={false}
                            minTickGap={30}
                          />
                          <YAxis 
                            stroke="hsl(var(--muted-foreground))" 
                            fontSize={12} 
                            tickLine={false} 
                            axisLine={false}
                            domain={[0, 100]}
                          />
                          <Tooltip
                            content={({ active, payload, label }) => {
                              if (active && payload && payload.length) {
                                // Extract events if present in the payload's data object
                                const dataPoint = payload[0].payload;
                                const events = dataPoint.events || [];
                                
                                return (
                                  <div className="rounded-lg border bg-background p-2 shadow-sm z-50">
                                    <div className="grid grid-cols-2 gap-2 mb-2">
                                      <div className="flex flex-col">
                                        <span className="text-[0.70rem] uppercase text-muted-foreground">
                                          Time
                                        </span>
                                        <span className="font-bold text-muted-foreground">
                                          {label}
                                        </span>
                                      </div>
                                      <div className="flex flex-col">
                                        <span className="text-[0.70rem] uppercase text-muted-foreground">
                                          Risk
                                        </span>
                                        <span className="font-bold">
                                          {payload[0].value}%
                                        </span>
                                      </div>
                                    </div>
                                    
                                    {/* Event Indicators in Tooltip */}
                                    {events.length > 0 && (
                                        <div className="mt-2 space-y-1 border-t pt-2">
                                            {events.map((e: any, idx: number) => (
                                                <div key={idx} className="flex items-center gap-1.5 text-xs font-medium">
                                                    {e.type === 'yawn' && (
                                                        <>
                                                            <div className="h-2 w-2 rounded-full bg-yellow-500" />
                                                            <span>Yawn Detected</span>
                                                        </>
                                                    )}
                                                    {e.type === 'alert' && (
                                                        <>
                                                            <AlertTriangle className="h-3 w-3 text-destructive" />
                                                            <span className="text-destructive">{e.reason || "Alert Triggered"}</span>
                                                        </>
                                                    )}
                                                    {e.type === 'eye' && (
                                                        <>
                                                            <Eye className="h-3 w-3 text-blue-500" />
                                                            <span>Eye Closure</span>
                                                        </>
                                                    )}
                                                </div>
                                            ))}
                                        </div>
                                    )}
                                  </div>
                                )
                              }
                              return null
                            }}
                          />
                          <Area
                            type="monotone"
                            dataKey="score"
                            stroke="#f43f5e"
                            strokeWidth={2}
                            fillOpacity={1}
                            fill="url(#colorScore)"
                          />
                          


                        </ComposedChart>
                     </ResponsiveContainer>
                  ) : (
                    <div className="flex h-full w-full items-center justify-center rounded-lg border border-dashed text-muted-foreground">
                        <p>No timeline data available for this session</p>
                    </div>
                  )}
                </div>

                {/* Legend */}
                <div className="flex flex-wrap items-center justify-center gap-4 text-sm md:gap-6">
                  <div className="flex items-center gap-2">
                    <div className="h-3 w-3 rounded-sm bg-chart-3" />
                    <span className="text-muted-foreground">Safe (0-40)</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <div className="h-3 w-3 rounded-sm bg-chart-3" />
                    <span className="text-muted-foreground">Warning (40-70)</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <div className="h-3 w-3 rounded-sm bg-destructive" />
                    <span className="text-muted-foreground">Critical (70+)</span>
                  </div>
                </div>

                {/* Session Details */}
                {selectedSession && (
                <div className="rounded-lg border border-border bg-muted/50 p-4">
                  <div className="mb-2 flex items-center justify-between">
                    <h4 className="font-semibold">Selected Session</h4>
                    <span
                      className={cn(
                        "rounded-full px-2 py-1 text-xs font-medium",
                        getRiskBadgeColor(selectedSession.maxRiskLevel),
                      )}
                    >
                      {selectedSession.maxRiskLevel}
                    </span>
                  </div>
                  <div className="grid grid-cols-2 gap-4 text-sm md:grid-cols-4">
                    <div>
                      <p className="text-muted-foreground">Date</p>
                      <p className="font-medium">{selectedSession.date}</p>
                    </div>
                    <div>
                      <p className="text-muted-foreground">Duration</p>
                      <p className="font-medium">{formatDuration(selectedSession.duration)}</p>
                    </div>
                    <div>
                      <p className="text-muted-foreground">Risk Score</p>
                      <p className="font-medium">{selectedSession.maxRiskScore || 0}%</p>
                    </div>
                    <div>
                      <p className="text-muted-foreground">Alerts</p>
                      <p className="font-medium">{selectedSession.alertsTriggered}</p>
                    </div>
                    <div>
                      <p className="text-muted-foreground">Yawns</p>
                      <p className="font-medium">{selectedSession.yawnCount || 0}</p>
                    </div>
                    <div>
                      <p className="text-muted-foreground">Eye Closures</p>
                      <p className="font-medium">{selectedSession.eyeClosureEvents || 0}</p>
                    </div>
                  </div>
                </div>
                )}
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Session History */}
        <div className="h-full">
          <Card className="h-full flex flex-col">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Clock className="h-5 w-5" />
                Session History
              </CardTitle>
              <CardDescription>Recent detection sessions</CardDescription>
            </CardHeader>
            <CardContent className="p-0">
              <div
                className={cn(
                  "space-y-3 overflow-y-auto px-6 py-4 [&::-webkit-scrollbar]:w-1.5 [&::-webkit-scrollbar-thumb]:rounded-full [&::-webkit-scrollbar-track]:bg-transparent [&::-webkit-scrollbar-thumb]:bg-border hover:[&::-webkit-scrollbar-thumb]:bg-muted-foreground/40",
                  totalSessions === 0 ? "h-[300px]" : "h-[450px]",
                )}
              >
                {sessions.length === 0 ? (
                  <div className="flex h-full flex-col items-center justify-center text-center text-muted-foreground">
                    <Clock className="mb-2 h-8 w-8 opacity-20" />
                    <p>No sessions recorded yet</p>
                  </div>
                ) : (
                  sessions.map((session) => (
                  <button
                    key={session.id}
                    onClick={() => setSelectedSession(session)}
                    className={cn(
                      "w-full rounded-lg border p-3 text-left transition-colors hover:border-primary/50",
                      selectedSession?.id === session.id ? "border-primary bg-primary/5" : "border-border",
                    )}
                  >
                    <div className="mb-2 flex items-center justify-between">
                      <span className="text-sm font-medium">{session.date}</span>
                      <span
                        className={cn(
                          "rounded-full px-2 py-0.5 text-xs font-medium",
                          getRiskBadgeColor(session.maxRiskLevel),
                        )}
                      >
                        {session.maxRiskLevel}
                      </span>
                    </div>
                    <div className="flex items-center gap-4 text-xs text-muted-foreground">
                      <span>{session.time}</span>
                      <span>{formatDuration(session.duration)}</span>
                      <span className="hidden sm:inline-block">
                        {session.blinkFrequency ? session.blinkFrequency.toFixed(1) : "0.0"} /m
                      </span>
                      <span className="ml-auto font-mono font-semibold">{session.maxRiskScore || 0}%</span>
                    </div>
                  </button>
                ))
                )}
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}
