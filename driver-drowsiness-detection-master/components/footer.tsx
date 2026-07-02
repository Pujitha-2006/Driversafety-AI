import Image from "next/image"

export function Footer() {
  return (
    <footer className="w-full border-t border-border/40 bg-background/95 py-6">
      <div className="container mx-auto flex max-w-7xl flex-col items-center justify-between gap-4 px-4 md:flex-row md:px-6 lg:px-8">
        <div className="flex w-full items-center justify-center gap-2 font-semibold md:w-1/3 md:justify-start">
          <Image
            src="/android-chrome-192x192.png"
            alt="Driver Safety AI Logo"
            width={24}
            height={24}
            className="h-6 w-6 rounded-full"
          />
          <span className="text-sm md:text-base">Driver Safety AI</span>
        </div>
        
        <div className="flex w-full justify-center text-center text-sm text-muted-foreground md:w-1/3">
          <p>&copy; {new Date().getFullYear()} Driver Safety AI. All rights reserved.</p>
        </div>

        <div className="flex w-full justify-center text-center text-sm text-muted-foreground md:w-1/3 md:justify-end md:text-right">
          <p>Built with 💛 using Next.js and AI technologies.</p>
        </div>
      </div>
    </footer>
  )
}
