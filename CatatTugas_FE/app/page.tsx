"use client"

import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { CheckCircle, CalendarCheck, LayoutGrid, Bell, Quote } from "lucide-react"
import Link from "next/link"
import Image from "next/image"

export default function LandingPage() {
  return (
    <div className="bg-white text-gray-800">
      {/* NAVBAR */}
      <header className="w-full py-4 shadow-sm fixed top-0 left-0 bg-white/80 backdrop-blur-md z-50">
        <div className="max-w-6xl mx-auto flex justify-between items-center px-5">
          <h1 className="text-2xl font-bold text-blue-700">Catat Tugas</h1>

          <nav className="hidden md:flex items-center gap-8 text-sm font-medium">
            <a href="#features" className="hover:text-blue-600 transition">Fitur</a>
            <a href="#about" className="hover:text-blue-600 transition">Tentang</a>

            <Link href="/login">
              <Button variant="outline">Login</Button>
            </Link>

            <Link href="/register">
              <Button className="bg-blue-600 hover:bg-blue-700 text-white">Register</Button>
            </Link>
          </nav>
        </div>
      </header>

      {/* HERO SECTION */}
      <section className="pt-32 pb-20 bg-gradient-to-br from-blue-50 to-blue-100">
        <div className="max-w-6xl mx-auto px-5 grid md:grid-cols-2 gap-10 items-center">
          
          {/* Text */}
          <div className="space-y-5">
            <h1 className="text-4xl md:text-5xl font-extrabold text-blue-700 leading-tight">
              Organisir Hidup Anda,  
              <br />
              <span className="text-blue-900">Selesaikan Lebih Banyak.</span>
            </h1>

            <p className="text-gray-600 text-lg">
              Aplikasi manajemen tugas sederhana untuk membantu produktivitas Anda. 
              Catat, kelola, dan selesaikan tugas dengan mudah!
            </p>

            <div className="flex gap-4 pt-3">
              <Link href="/register">
                <Button className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-3 text-md">
                  Mulai Sekarang
                </Button>
              </Link>

              <a href="#features">
                <Button variant="outline" className="px-6 py-3">Pelajari Lebih Lanjut</Button>
              </a>
            </div>
          </div>

          {/* Image / Illustration */}
          <div className="hidden md:block">
            <Image
              src="/books.png" // ganti nanti sesuai file kamu
              alt="Illustration"
              width={1200}
              height={1200}
              className="drop-shadow-lg animate-fadeIn"
            />
          </div>
        </div>
      </section>

      {/* FEATURES SECTION */}
      <section id="features" className="py-24">
        <div className="max-w-6xl mx-auto px-5">
          <h2 className="text-3xl font-bold text-center mb-12 text-blue-700">
            Fitur Utama
          </h2>

          <div className="grid md:grid-cols-3 gap-8">
            {/* Card 1 */}
            <Card className="hover:shadow-xl transition p-4">
              <CardHeader>
                <CalendarCheck className="w-10 h-10 text-blue-600" />
                <CardTitle className="text-xl">Manajemen Tugas Cerdas</CardTitle>
                <CardDescription>
                  Kelompokkan tugas berdasarkan kategori atau proyek dengan mudah.
                </CardDescription>
              </CardHeader>
            </Card>

            {/* Card 2 */}
            <Card className="hover:shadow-xl transition p-4">
              <CardHeader>
                <Bell className="w-10 h-10 text-blue-600" />
                <CardTitle className="text-xl">Pengingat Fleksibel</CardTitle>
                <CardDescription>
                  Jangan pernah melewatkan deadline lagi dengan notifikasi yang tepat waktu.
                </CardDescription>
              </CardHeader>
            </Card>

            {/* Card 3 */}
            <Card className="hover:shadow-xl transition p-4">
              <CardHeader>
                <LayoutGrid className="w-10 h-10 text-blue-600" />
                <CardTitle className="text-xl">Desain Minimalis</CardTitle>
                <CardDescription>
                  Tampilan bersih dan profesional yang memudahkan Anda fokus.
                </CardDescription>
              </CardHeader>
            </Card>
          </div>
        </div>
      </section>

      {/* TESTIMONIAL SECTION */}
      <section id="about" className="py-24 bg-blue-50">
        <div className="max-w-4xl mx-auto px-5 text-center">
          <Quote className="w-12 h-12 mx-auto text-blue-600 mb-4" />
          <p className="text-xl italic text-gray-700">
            “Aplikasi ini membantu saya menyelesaikan tugas tepat waktu dan membuat hidup lebih teratur.”
          </p>
          <p className="mt-3 font-semibold text-blue-700">— Pengguna Bahagia</p>
        </div>
      </section>

      {/* FINAL CTA */}
      <section className="py-24">
        <div className="max-w-4xl mx-auto text-center px-5">
          <h2 className="text-3xl font-bold text-blue-700">
            Siap meningkatkan produktivitas Anda?
          </h2>

          <p className="text-gray-600 mt-2">
            Daftar sekarang dan rasakan perbedaannya!
          </p>

          <Link href="/register">
            <Button className="mt-6 bg-blue-600 hover:bg-blue-700 px-8 py-4 text-lg text-white">
              Daftar Sekarang
            </Button>
          </Link>
        </div>
      </section>

      {/* FOOTER */}
      <footer className="py-6 bg-gray-100 border-t">
        <div className="max-w-6xl mx-auto px-5 text-center text-sm text-gray-500">
          © {new Date().getFullYear()} Catat Tugas. Semua hak dilindungi.
        </div>
      </footer>
    </div>
  )
}