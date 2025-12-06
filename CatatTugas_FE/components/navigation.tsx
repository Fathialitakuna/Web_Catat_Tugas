"use client"

import { useRouter } from "next/navigation"
import Link from "next/link"
import { Button } from "@/components/ui/button"
import { LogOut, CheckSquare } from "lucide-react"
import { useState, useEffect } from "react"

export default function Navigation() {
  const router = useRouter()
  const [user, setUser] = useState<any>(null)
  const [pathname, setPathname] = useState("")

  useEffect(() => {
    const userData = localStorage.getItem("user")
    if (userData) {
      setUser(JSON.parse(userData))
    }
    setPathname(window.location.pathname)
  }, [])

  const handleLogout = () => {
    localStorage.removeItem("user")
    localStorage.removeItem("tasks")
    router.push("/login")
  }

  return (
    <nav className="bg-white border-b border-border shadow-sm">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          <div className="flex items-center gap-8">
            <Link href="/dashboard" className="flex items-center gap-2 font-bold text-xl text-primary">
              <CheckSquare className="w-6 h-6" />
              Catat Tugas
            </Link>
            <div className="hidden sm:flex items-center gap-4">
              <Link
                href="/dashboard"
                className={`text-sm font-medium transition-colors ${
                  pathname === "/dashboard" ? "text-primary" : "text-muted-foreground hover:text-foreground"
                }`}
              >
                Dashboard
              </Link>
              <Link
                href="/catat-tugas"
                className={`text-sm font-medium transition-colors ${
                  pathname === "/catat-tugas" ? "text-primary" : "text-muted-foreground hover:text-foreground"
                }`}
              >
                Catat Tugas
              </Link>
            </div>
          </div>
          <div className="flex items-center gap-4">
            <span className="text-sm text-muted-foreground">{user?.name}</span>
            <Button
              variant="outline"
              size="sm"
              onClick={handleLogout}
              className="flex items-center gap-2 bg-transparent"
            >
              <LogOut className="w-4 h-4" />
              Logout
            </Button>
          </div>
        </div>
      </div>
    </nav>
  )
}
