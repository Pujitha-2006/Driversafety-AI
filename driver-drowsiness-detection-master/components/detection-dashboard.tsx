"use client"

import { useState, useRef, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { Progress } from "@/components/ui/progress"
import {
  Play,
  Square,
  AlertTriangle,
  Activity,
  Clock,
  TrendingUp,
  Volume2,
  VolumeX,
  Video,
  VideoOff,
  Loader2,
} from "lucide-react"
import { cn } from "@/lib/utils"
import { useDrowsinessDetection } from "@/hooks/use-drowsiness-detection"
import { SessionSummaryModal } from "@/components/session-summary-modal"

export function DetectionDashboard() {
  const videoRef = useRef<HTMLVideoElement>(null)
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const [isAudioEnabled, setIsAudioEnabled] = useState(true)
  const [sessionStartTime, setSessionStartTime] = useState<number | null>(null)
  const [elapsedTime, setElapsedTime] = useState(0)
  const [showSummary, setShowSummary] = useState(false)
  const [lastSessionData, setLastSessionData] = useState<any>(null)

  /* Updated Timeline Interface */
  const timelineRef = useRef<Array<{ time: string; score: number; events: any[] }>>([])
  const riskScoreRef = useRef(0)
  
  // Refs to track previous values for event detection
  const prevYawnCountRef = useRef(0)
  const prevAlertCountRef = useRef(0)
  const prevEyeClosureRef = useRef(0)

  const {
    isDetecting,
    error,
    detectionData,
    startDetection,
    stopDetection,
    riskLevel,
    riskScore,
    shouldAlert,
    maxRiskScore,
    sessionDuration,
    isModelLoading: isLoading // Aliased to isLoading
  } = useDrowsinessDetection(videoRef, canvasRef, isAudioEnabled)

  // Update riskScore ref and other refs whenever they change
  useEffect(() => {
    riskScoreRef.current = riskScore
  }, [riskScore])

  // Ref to track latest detection data without triggering re-renders in the timer effect
  const detectionDataRef = useRef(detectionData)
  
  // Update the ref whenever detectionData changes
  useEffect(() => {
    detectionDataRef.current = detectionData
  }, [detectionData])

  useEffect(() => {
    let interval: NodeJS.Timeout

    if (isDetecting) {
      // Set start time if not already set
      if (!sessionStartTime) {
        setSessionStartTime(Date.now())
        timelineRef.current = [] // Reset on start
        // Reset trackers
        prevYawnCountRef.current = 0
        prevAlertCountRef.current = 0
        prevEyeClosureRef.current = 0
        riskScoreRef.current = 0 // Reset risk score
      }

      // Start the timer interval
      interval = setInterval(() => {
        const currentData = detectionDataRef.current
        const elapsed = Math.floor((Date.now() - (sessionStartTime || Date.now())) / 1000)
        setElapsedTime(elapsed)
        
        // Detect Events in this interval using the ref
        const events = []
        
        // Check for new Yawns
        if (currentData.yawnCount > prevYawnCountRef.current) {
            events.push({ type: 'yawn', count: currentData.yawnCount - prevYawnCountRef.current })
            prevYawnCountRef.current = currentData.yawnCount
        }

        // Check for new Alerts
        if (currentData.alertCount > prevAlertCountRef.current) {
            events.push({ type: 'alert', count: currentData.alertCount - prevAlertCountRef.current, reason: currentData.alertReason })
            prevAlertCountRef.current = currentData.alertCount
        }

        // Check for Eye Closures
        const closureDiff = currentData.eyeClosureTime - prevEyeClosureRef.current
        if (closureDiff > 0.1) { // threshold
             events.push({ type: 'eye', duration: closureDiff })
             prevEyeClosureRef.current = currentData.eyeClosureTime
        }


        // Add data point to timeline
        timelineRef.current.push({
            time: formatTime(elapsed),
            score: riskScoreRef.current,
            events: events
        })
      }, 1000)
    } else {
      setSessionStartTime(null)
      setElapsedTime(0)
      timelineRef.current = [] // Start fresh next time
    }

    return () => {
      if (interval) clearInterval(interval)
    }
  }, [isDetecting, sessionStartTime]) // Removed detectionData from dependencies

  const formatTime = (seconds: number) => {
    const hrs = Math.floor(seconds / 3600)
    const mins = Math.floor((seconds % 3600) / 60)
    const secs = seconds % 60
    return `${hrs.toString().padStart(2, "0")}:${mins.toString().padStart(2, "0")}:${secs.toString().padStart(2, "0")}`
  }

  const getRiskColor = (level: string) => {
    switch (level) {
      case "safe":
        return "text-chart-3"
      case "warning":
        return "text-chart-3"
      case "critical":
        return "text-destructive"
      default:
        return "text-muted-foreground"
    }
  }

  const getRiskBgColor = (level: string) => {
    switch (level) {
      case "safe":
        return "bg-chart-3/10"
      case "warning":
        return "bg-chart-3/20"
      case "critical":
        return "bg-destructive/20"
      default:
        return "bg-muted"
    }
  }

  const handleStopDetection = () => {
    const sessionData = {
      id: Date.now().toString(),
      date: new Date().toLocaleDateString(),
      time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      duration: sessionDuration || 0,
      maxRiskScore: maxRiskScore,
      eyeClosureEvents: detectionData.eyeClosureCount,
      yawnCount: detectionData.yawnCount,
      alertsTriggered: detectionData.alertCount,
      maxRiskLevel: riskLevel,
      blinkFrequency: detectionData.blinkFrequency,
      timeline: timelineRef.current,
    }

    // Save to LocalStorage
    try {
        const existingData = localStorage.getItem("drowsiness-sessions")
        const sessions = existingData ? JSON.parse(existingData) : []
        sessions.unshift(sessionData) // Add to beginning
        localStorage.setItem("drowsiness-sessions", JSON.stringify(sessions))
    } catch (e) {
        console.error("Failed to save session:", e)
    }

    setLastSessionData(sessionData)
    stopDetection()
    if (sessionDuration > 5) {
      setShowSummary(true)
    }
  }

  return (
    <>
      <div className="container mx-auto max-w-7xl px-4 py-8 lg:px-8">
        <div className="mb-6">
          <h1 className="mb-2 text-3xl font-bold tracking-tight">Live Detection Dashboard</h1>
          <p className="text-muted-foreground">Real-time driver drowsiness monitoring with AI</p>
        </div>

        {error && (
          <Alert variant="destructive" className="mb-6">
            <AlertTriangle className="h-4 w-4" />
            <AlertDescription>{error}</AlertDescription>
          </Alert>
        )}

        {isLoading && (
          <Alert className="mb-6">
            <Loader2 className="h-4 w-4 animate-spin" />
            <AlertDescription>Downloading AI models... Please wait.</AlertDescription>
          </Alert>
        )}

        <div className="grid gap-6 lg:grid-cols-3 xl:gap-8">
          {/* Video Feed */}
          <div className="lg:col-span-2">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Video className="h-5 w-5" />
                  Camera Feed
                </CardTitle>
                <CardDescription>Live video with facial landmark overlay</CardDescription>
              </CardHeader>
              <CardContent>
                <div 
                    className={cn("relative w-full overflow-hidden rounded-lg bg-muted", !isDetecting && "aspect-video")}
                >
                  <video
                    ref={videoRef}
                    autoPlay
                    playsInline
                    muted
                    className={cn("w-full h-auto scale-x-[-1]", !isDetecting && "hidden")}
                  />
                  <canvas
                    ref={canvasRef}
                    className="absolute inset-0 h-full w-full scale-x-[-1]"
                    style={{ mixBlendMode: isDetecting ? "normal" : "multiply" }}
                  />
                  {!isDetecting && (
                    <div className="absolute inset-0 flex items-center justify-center bg-background/50 backdrop-blur-sm">
                      <div className="text-center">
                        <VideoOff className="mx-auto mb-2 h-12 w-12 text-muted-foreground" />
                        <p className="text-sm text-muted-foreground">Camera inactive</p>
                      </div>
                    </div>
                  )}
                </div>

                <div className="mt-4 flex flex-wrap gap-2">
                  <Button
                    onClick={isDetecting ? handleStopDetection : startDetection}
                    size="lg"
                    className="gap-2 cursor-pointer bg-rose-400 hover:bg-rose-500 text-white border-none shadow-lg shadow-rose-500/20"
                    disabled={isLoading && !isDetecting}
                  >
                    {isDetecting ? (
                      <>
                        <Square className="h-4 w-4" />
                        Stop Detection
                      </>
                    ) : isLoading ? (
                      <>
                        <Loader2 className="h-4 w-4 animate-spin" />
                        Loading Models...
                      </>
                    ) : (
                      <>
                        <Play className="h-4 w-4" />
                        Start Detection
                      </>
                    )}
                  </Button>
                  <Button
                    variant="outline"
                    size="lg"
                    onClick={() => setIsAudioEnabled(!isAudioEnabled)}
                    className="gap-2 cursor-pointer"
                  >
                    {isAudioEnabled ? (
                      <>
                        <Volume2 className="h-4 w-4" />
                        Audio On
                      </>
                    ) : (
                      <>
                        <VolumeX className="h-4 w-4" />
                        Audio Off
                      </>
                    )}
                  </Button>

                </div>
              </CardContent>
            </Card>
          </div>

          {/* Metrics Panel */}
          <div className="h-full">
            <Card className="h-full flex flex-col">
              <CardHeader className="pb-4">
                <div className="flex items-center justify-between">
                  <CardTitle className="flex items-center gap-2">
                    <Activity className="h-5 w-5" />
                    Live Analysis
                  </CardTitle>
                  <div className={cn("px-2.5 py-0.5 rounded-full text-xs font-bold uppercase", getRiskBgColor(riskLevel), getRiskColor(riskLevel))}>
                    {riskLevel} Risk
                  </div>
                </div>
              </CardHeader>
              <CardContent className="flex-1 space-y-6">
                {/* Session Status */}
                <div className="space-y-4 rounded-lg bg-muted p-4">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2 text-sm text-muted-foreground">
                      <Clock className="h-4 w-4" />
                      <span>Session Time</span>
                    </div>
                    <span className="font-mono text-xl font-bold">{formatTime(elapsedTime)}</span>
                  </div>
                  
                  <div className="space-y-2">
                    <div className="flex items-center justify-between text-sm">
                      <span className="text-muted-foreground">Risk Score</span>
                      <span className="font-mono font-semibold">{riskScore}%</span>
                    </div>
                    <Progress value={riskScore} className={cn("h-2", shouldAlert && "animate-pulse bg-destructive/20")} />
                  </div>
                </div>

                {/* Detailed Metrics Grid */}
                <div>
                   <h4 className="mb-3 text-sm font-medium text-muted-foreground flex items-center gap-2">
                      <TrendingUp className="h-4 w-4" />
                      Real-time Metrics
                   </h4>
                   <div className="grid grid-cols-2 gap-4">

                      {/* EAR (Eye Aspect Ratio) */}
                      <div className="space-y-1.5">
                        <div className="flex items-center justify-between text-xs">
                          <span className="text-muted-foreground">EAR</span>
                          <span className="font-mono font-medium">{detectionData.eyeAspectRatio ? detectionData.eyeAspectRatio.toFixed(2) : "0.00"}</span>
                        </div>
                        <Progress value={Math.min((detectionData.eyeAspectRatio / 0.4) * 100, 100)} className="h-1.5" />
                      </div>

                      {/* MAR (Mouth Aspect Ratio) */}
                      <div className="space-y-1.5">
                        <div className="flex items-center justify-between text-xs">
                          <span className="text-muted-foreground">MAR</span>
                          <span className="font-mono font-medium">{detectionData.mouthAspectRatio ? detectionData.mouthAspectRatio.toFixed(2) : "0.00"}</span>
                        </div>
                         <Progress value={Math.min((detectionData.mouthAspectRatio / 1.0) * 100, 100)} className="h-1.5" />
                      </div>

                      {/* Blink Frequency */}
                      <div className="space-y-1.5">
                        <div className="flex items-center justify-between text-xs">
                          <span className="text-muted-foreground">Blink Freq</span>
                          <span className="font-mono font-medium">{detectionData.blinkFrequency.toFixed(1)}/m</span>
                        </div>
                        <Progress value={Math.min((detectionData.blinkFrequency / 30) * 100, 100)} className="h-1.5" />
                      </div>

                      {/* Eye Closure */}
                      <div className="space-y-1.5">
                        <div className="flex items-center justify-between text-xs">
                          <span className="text-muted-foreground">Eye Closure</span>
                          <span className="font-mono font-medium">{detectionData.eyeClosureTime.toFixed(1)}s</span>
                        </div>
                        <Progress value={Math.min((detectionData.eyeClosureTime / 3) * 100, 100)} className="h-1.5" />
                      </div>

                      {/* Yawn Duration */}
                      <div className="space-y-1.5">
                        <div className="flex items-center justify-between text-xs">
                          <span className="text-muted-foreground">Yawn Time</span>
                          <span className="font-mono font-medium">{detectionData.yawnDuration.toFixed(1)}s</span>
                        </div>
                        <Progress value={Math.min((detectionData.yawnDuration / 5) * 100, 100)} className="h-1.5" />
                      </div>

                      {/* Yawn Count */}
                      <div className="space-y-1.5">
                        <div className="flex items-center justify-between text-xs">
                          <span className="text-muted-foreground">Yawn Count</span>
                          <span className="font-mono font-medium">{detectionData.yawnCount}</span>
                        </div>
                        <Progress value={Math.min((detectionData.yawnCount / 10) * 100, 100)} className="h-1.5" />
                      </div>

                      {/* Head Movement / Distraction */}
                      <div className="space-y-1.5">
                        {detectionData.isPhoneDetected ? (
                           <div className="flex items-center justify-between text-xs text-destructive font-bold animate-pulse">
                               <span>DISTRACTION</span>
                               <span>PHONE</span>
                           </div>
                        ) : detectionData.isDistracted ? (
                           <div className="flex items-center justify-between text-xs text-destructive font-bold animate-pulse">
                               <span>DISTRACTION</span>
                               <span>{detectionData.distractionDirection.toUpperCase()}</span>
                           </div>
                        ) : (
                            <div className="flex items-center justify-between text-xs">
                              <span className="text-muted-foreground">Head Pose</span>
                              <span className="font-mono font-medium">{detectionData.headMovement.toFixed(0)}°</span>
                            </div>
                        )}
                        <Progress 
                            value={(detectionData.isDistracted || detectionData.isPhoneDetected) ? 100 : Math.min((Math.abs(detectionData.headMovement) / 30) * 100, 100)} 
                            className={cn("h-1.5", (detectionData.isDistracted || detectionData.isPhoneDetected) && "bg-destructive/20 [&>div]:bg-destructive")} 
                        />
                      </div>

                      {/* Alert Count */}
                       <div className="space-y-1.5">
                        <div className="flex items-center justify-between text-xs">
                          <span className="text-muted-foreground">Alerts</span>
                          <span className={cn("font-mono font-medium", detectionData.alertCount > 0 && "text-destructive")}>{detectionData.alertCount}</span>
                        </div>
                        <div className="flex h-1.5 w-full overflow-hidden rounded-full bg-secondary">
                             <div className="h-full bg-destructive transition-all" style={{ width: `${Math.min(detectionData.alertCount * 20, 100)}%` }} />
                        </div>
                      </div>
                   </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>

          {/* Alert Banner */}
        {shouldAlert && (
          <div className={cn(
            "fixed inset-x-0 bottom-0 z-50 animate-pulse border-t-4 p-4 backdrop-blur-sm",
            detectionData.alertReason === "No Face Detected" 
                ? "border-yellow-600 bg-yellow-500/90 text-white" 
                : "border-destructive bg-destructive/90 text-destructive-foreground"
          )}>
            <div className="container mx-auto flex max-w-7xl items-center justify-center gap-3">
              <AlertTriangle className="h-6 w-6" />
              <p className="text-lg font-bold">
                {detectionData.alertReason === "Distracted Driving"
                  ? "DISTRACTION DETECTED - FOCUS ON ROAD"
                  : detectionData.alertReason === "Using Mobile"
                  ? "DISTRACTION DETECTED - USING MOBILE"
                  : detectionData.alertReason === "Camera Blocked"
                  ? "CAMERA BLOCKED - PLEASE CLEAR OBSTRUCTION"
                  : detectionData.alertReason === "No Face Detected"
                  ? "NO FACE DETECTED - PLEASE FACE CAMERA"
                  : detectionData.alertReason === "CARDIAC DISTRESS"
                  ? "EMERGENCY: CARDIAC DISTRESS"
                  : detectionData.alertReason 
                    ? `DROWSINESS DETECTED: ${detectionData.alertReason.toUpperCase()}` 
                    : "DROWSINESS DETECTED - PLEASE TAKE A BREAK"
                }
              </p>
              <AlertTriangle className="h-6 w-6" />
            </div>
          </div>
        )}
      </div>

      {lastSessionData && (
        <SessionSummaryModal open={showSummary} onOpenChange={setShowSummary} sessionData={lastSessionData} />
      )}
    </>
  )
}
