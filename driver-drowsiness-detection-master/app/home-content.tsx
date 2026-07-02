"use client";

import Link from "next/link";
import {
  ArrowRight,
  Eye,
  Brain,
  AlertTriangle,
  Activity,
  Shield,
  Zap,
  CheckCircle,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Navigation } from "@/components/navigation";
import { motion } from "framer-motion";

const container = {
  hidden: { opacity: 0 },
  show: {
    opacity: 1,
    transition: {
      staggerChildren: 0.1,
    },
  },
};

const item = {
  hidden: { opacity: 0, y: 20 },
  show: { opacity: 1, y: 0 },
};

export function HomeContent() {
  return (
    <div className="min-h-screen">
      <Navigation />

      {/* Hero Section */}
      <section className="relative overflow-hidden flex flex-col items-center justify-center min-h-[75vh] md:min-h-[calc(100vh-4rem)] md:pb-16 bg-[linear-gradient(to_right,#8080800a_1px,transparent_1px),linear-gradient(to_bottom,#8080800a_1px,transparent_1px)] bg-[size:14px_24px]">
        <div className="container relative mx-auto max-w-7xl px-4 py-0 md:py-16 lg:py-20">
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.5 }}
            className="absolute top-1/2 left-1/2 -z-10 h-[500px] w-[500px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-rose-500/15 blur-[100px]"
          />

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="mx-auto max-w-4xl text-center"
          >
            <div className="mb-8 inline-flex items-center gap-2 rounded-full border border-rose-400/20 bg-rose-400/5 px-4 py-1.5 text-sm font-medium text-rose-400 backdrop-blur-md transition-colors hover:bg-rose-400/10">
              <Activity className="h-4 w-4" />
              <span>
                Powered by MediaPipe AI
              </span>
            </div>

            <h1 className="mb-8 text-4xl font-bold tracking-tight text-foreground sm:text-6xl md:text-7xl lg:text-8xl">
              Real-Time Driver <br className="hidden md:block" />
              <span className="bg-gradient-to-r from-rose-400 via-pink-400 to-rose-400 bg-clip-text text-transparent">
                Safety & Health
              </span>{" "}
              Monitoring
            </h1>

            <p className="mb-8 text-lg text-muted-foreground text-pretty leading-relaxed md:text-xl">
              Advanced AI-powered monitoring system that uses facial recognition
              and pose estimation to detect driver fatigue, distraction, and health anomalies in real-time, keeping
              roads safer for everyone.
            </p>

            <div className="flex flex-row items-center justify-center gap-4">
              <Button
                asChild
                size="lg"
                className="h-12 gap-2 rounded-full px-8 text-base bg-rose-400 hover:bg-rose-500 text-white border-none shadow-lg shadow-rose-400/20"
              >
                <Link href="/detect">
                  Start Detection
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </Button>
              <Button
                asChild
                variant="outline"
                size="lg"
                className="h-12 rounded-full px-8 text-base"
              >
                <Link href="/about">Learn More</Link>
              </Button>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Features Section */}
      <section className="container mx-auto max-w-7xl px-6 py-6 md:py-16 md:px-4 lg:px-8">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.5 }}
          className="mb-8 text-center"
        >
          <h2 className="mb-4 text-3xl font-bold tracking-tight text-balance md:text-4xl">
            Advanced Detection Features
          </h2>
          <p className="text-lg text-muted-foreground text-pretty">
            Comprehensive monitoring powered by cutting-edge computer vision
            technology
          </p>
        </motion.div>

        <motion.div
          variants={container}
          initial="hidden"
          whileInView="show"
          viewport={{ once: true }}
          className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3"
        >
          {[
            {
              title: "Eye Tracking",
              icon: Eye,
              iconColor: "text-primary",
              bgColor: "bg-primary/10",
              desc: "Monitors eye aspect ratio and blink patterns to detect prolonged eye closure",
              features: [
                "Real-time eye closure detection",
                "Blink frequency analysis",
                "Drowsiness time tracking",
              ],
              checkColor: "text-cyan-400",
            },
            {
              title: "Yawn Detection",
              icon: Brain,
              iconColor: "text-chart-2",
              bgColor: "bg-chart-2/10",
              desc: "Analyzes mouth openness and duration to identify yawning patterns",
              features: [
                "Mouth aspect ratio monitoring",
                "Yawn count tracking",
                "Fatigue pattern recognition",
              ],
              checkColor: "text-cyan-400",
            },
            {
              title: "Head Position",
              icon: Activity,
              iconColor: "text-chart-3",
              bgColor: "bg-chart-3/10",
              desc: "Tracks head movements and angles to detect nodding and loss of focus",
              features: [
                "Head pose estimation",
                "Nodding detection",
                "Distraction monitoring",
              ],
              checkColor: "text-cyan-400",
            },
            {
              title: "Risk Scoring",
              icon: AlertTriangle,
              iconColor: "text-destructive",
              bgColor: "bg-destructive/10",
              desc: "Dynamic risk assessment with color-coded safety levels",
              features: ["Safe (Green)", "Warning (Yellow)", "Critical (Red)"],
              checkColor: "text-cyan-400",
            },
            {
              title: "Alert System",
              icon: Shield,
              iconColor: "text-chart-4",
              bgColor: "bg-chart-4/10",
              desc: "Multi-modal warnings with visual and audio notifications",
              features: [
                "Visual alerts",
                "Audio warnings",
                "Voice notifications",
              ],
              checkColor: "text-cyan-400",
            },
            {
              title: "Real-Time Processing",
              icon: Zap,
              iconColor: "text-chart-5",
              bgColor: "bg-chart-5/10",
              desc: "Optimized for instant detection with minimal latency",
              features: [
                "60 FPS processing",
                "Client-side ML",
                "Low resource usage",
              ],
              checkColor: "text-cyan-400",
            },
          ].map((feature, index) => (
            <motion.div
              key={index}
              variants={item}
              whileHover={{ scale: 1.05 }}
              transition={{ type: "spring", stiffness: 300 }}
            >
              <Card className="border-border bg-background/20 h-full">
                <CardHeader className="px-4 pt-3 pb-1">
                  <div className="flex items-center gap-2 mb-1">
                    <div
                      className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg ${feature.bgColor}`}
                    >
                      <feature.icon
                        className={`h-5 w-5 ${feature.iconColor}`}
                      />
                    </div>
                    <CardTitle className="text-base leading-tight">
                      {feature.title}
                    </CardTitle>
                  </div>
                  <CardDescription className="text-sm">
                    {feature.desc}
                  </CardDescription>
                </CardHeader>
                <CardContent className="px-4 pb-3 pt-1">
                  <ul className="space-y-1 text-sm text-muted-foreground">
                    {feature.features.map((text, i) => (
                      <li key={i} className="flex items-start gap-2">
                        <CheckCircle
                          className={`mt-0.5 h-4 w-4 ${feature.checkColor}`}
                        />
                        {text}
                      </li>
                    ))}
                  </ul>
                </CardContent>
              </Card>
            </motion.div>
          ))}
        </motion.div>
      </section>
    </div>
  );
}
