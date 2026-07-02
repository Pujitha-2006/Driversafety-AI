"use client"

import { useState, useEffect } from "react"
import { createPortal } from "react-dom"
import Link from "next/link"
import Image from "next/image"
import { usePathname } from "next/navigation"
import { Activity, BarChart3, Info, Video, Menu, X } from "lucide-react"
import { ThemeToggle } from "./theme-toggle"
import { Button } from "./ui/button"
import { cn } from "@/lib/utils"

const navItems = [
  { href: "/", label: "Home", icon: Activity },
  { href: "/detect", label: "Detection", icon: Video },
  { href: "/analytics", label: "Analytics", icon: BarChart3 },
  { href: "/about", label: "About", icon: Info },
]

export function Navigation() {
  const pathname = usePathname()
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)

  useEffect(() => {
    if (mobileMenuOpen) {
      document.body.style.overflow = "hidden"
    } else {
      document.body.style.overflow = "unset"
    }
    return () => {
      document.body.style.overflow = "unset"
    }
  }, [mobileMenuOpen])

  return (
    <header className="fixed top-0 z-50 w-full border-b border-border/40 bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
      <div className="container relative mx-auto flex h-16 max-w-7xl items-center justify-between px-4 md:px-6 lg:px-8">
        <div className="flex items-center">
          {/* Mobile Menu Button - Left Aligned */}
          <Button
            variant="ghost"
            size="icon"
            className="mr-2 md:hidden"
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
          >
            {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            <span className="sr-only">Toggle menu</span>
          </Button>

          {/* Desktop Logo */}
          <Link
            href="/"
            className="hidden items-center gap-2 font-semibold md:flex"
            onClick={() => setMobileMenuOpen(false)}
          >
            <Image
              src="/android-chrome-192x192.png"
              alt="Driver Safety AI Logo"
              width={32}
              height={32}
              className="h-8 w-8 rounded-full"
            />
            <span className="text-lg">Driver Safety AI</span>
          </Link>
        </div>

        {/* Mobile Logo - Absolute Centered */}
        <Link
          href="/"
          className="absolute left-1/2 top-1/2 flex -translate-x-1/2 -translate-y-1/2 items-center gap-2 font-semibold md:hidden"
          onClick={() => setMobileMenuOpen(false)}
        >
          <Image
            src="/android-chrome-192x192.png"
            alt="Driver Safety AI Logo"
            width={32}
            height={32}
            className="h-8 w-8 rounded-full"
          />
          <span className="text-lg">Driver Safety AI</span>
        </Link>

        {/* Desktop Navigation */}
        <nav className="absolute left-1/2 top-1/2 hidden -translate-x-1/2 -translate-y-1/2 items-center gap-4 md:flex">
          {navItems.map((item) => {
            const isActive = pathname === item.href
            return (
              <Link
                key={item.href}
                href={item.href}
                suppressHydrationWarning
                className={cn(
                  "relative flex items-center gap-2 rounded-md px-4 py-2 text-sm font-medium transition-all",
                  "hover:text-rose-500",
                  isActive ? "bg-rose-500/10 text-rose-500 dark:bg-white/10" : "text-muted-foreground",
                )}
              >
                {item.label}
              </Link>
            )
          })}
        </nav>

        <div className="flex items-center gap-2">
          <ThemeToggle />
        </div>
      </div>

      {/* Mobile Navigation - Side Panel */}
      {mobileMenuOpen &&
        createPortal(
          <>
            {/* Overlay */}
            <div
              className="fixed inset-0 z-50 bg-background/80 backdrop-blur-sm md:hidden animate-in fade-in-0"
              onClick={() => setMobileMenuOpen(false)}
            />

            {/* Side Panel */}
            <div className="fixed inset-y-0 left-0 z-50 w-[60%] border-r border-border bg-background p-6 shadow-lg sm:max-w-sm md:hidden animate-in slide-in-from-left transition-all duration-300 ease-in-out">
              <div className="mb-8">
                <div className="flex items-center justify-between mb-6">
                  <div className="flex items-center gap-2 font-semibold">
                    <Image
                      src="/android-chrome-192x192.png"
                      alt="Logo"
                      width={24}
                      height={24}
                      className="h-6 w-6 rounded-full"
                    />
                    <span className="text-base">Driver Safety AI</span>
                  </div>
                  <Button variant="ghost" size="icon" className="-mr-2" onClick={() => setMobileMenuOpen(false)}>
                    <X className="h-5 w-5" />
                    <span className="sr-only">Close menu</span>
                  </Button>
                </div>
                
                <div className="mb-2 px-1 text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                  Menu
                </div>
                <div className="h-px w-full bg-border" />
              </div>
              <nav className="flex flex-col gap-2">
                {navItems.map((item) => {
                  const Icon = item.icon
                  const isActive = pathname === item.href
                  return (
                    <Link
                      key={item.href}
                      href={item.href}
                      onClick={() => setMobileMenuOpen(false)}
                      className={cn(
                        "flex items-center gap-3 rounded-lg px-4 py-3 text-sm font-medium transition-all",
                        "hover:bg-rose-500/10 hover:text-rose-500 transition-colors",
                        isActive ? "bg-rose-500/10 text-rose-500 dark:bg-white/10" : "text-muted-foreground",
                      )}
                    >
                      <Icon className="h-5 w-5" />
                      {item.label}
                    </Link>
                  )
                })}
              </nav>
            </div>
          </>,
          document.body,
        )}
    </header>
  )
}
