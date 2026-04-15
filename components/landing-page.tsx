"use client"

import { ArrowRight, MapPin, Menu, Utensils } from "lucide-react"
import Link from "next/link"

export function LandingPage() {
  return (
    <div className="min-h-dvh flex flex-col bg-foreground text-primary-foreground">
      {/* Hero Section */}
      <div 
        className="relative flex-1 flex flex-col"
        style={{
          backgroundImage: "url('https://images.unsplash.com/photo-1504674900247-0877df9cc836?w=1200&q=80')",
          backgroundSize: "cover",
          backgroundPosition: "center"
        }}
      >
        {/* Overlay */}
        <div className="absolute inset-0 bg-foreground/85" />
        
        {/* Content */}
        <div className="relative z-10 flex-1 flex flex-col px-6 py-8 max-w-2xl mx-auto w-full">
          {/* Logo & Brand */}
          <header className="text-center mb-auto pt-8">
            <div className="w-20 h-20 rounded-full bg-primary-foreground/10 backdrop-blur-sm flex items-center justify-center mx-auto mb-4 border border-primary-foreground/20">
              <Utensils className="w-10 h-10 text-primary-foreground" />
            </div>
            <h1 className="text-3xl font-bold tracking-tight text-balance">
              Danva Food
            </h1>
            <p className="text-primary-foreground/70 mt-2 text-sm">
              Restaurante & Domicilios
            </p>
          </header>

          {/* Main Message */}
          <div className="text-center my-auto py-12">
            <h2 className="text-4xl md:text-5xl font-bold leading-tight text-balance">
              Pide tu comida facil y rapido
            </h2>
            <p className="mt-4 text-primary-foreground/70 text-lg text-pretty max-w-sm mx-auto">
              Disfruta de los mejores sabores en la comodidad de tu hogar
            </p>
          </div>

          {/* Action Buttons */}
          <nav className="space-y-3 mb-auto">
            <Link
              href="/domicilios"
              className="flex items-center justify-between w-full bg-primary-foreground text-foreground px-6 py-4 rounded-2xl font-semibold text-lg hover:bg-primary-foreground/90 transition-all active:scale-[0.98] group"
            >
              <span>Pedir Domicilio</span>
              <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
            </Link>

            <Link
              href="/menu"
              className="flex items-center justify-between w-full bg-primary-foreground/10 backdrop-blur-sm border border-primary-foreground/20 px-6 py-4 rounded-2xl font-medium text-lg hover:bg-primary-foreground/15 transition-all active:scale-[0.98]"
            >
              <span className="flex items-center gap-3">
                <Menu className="w-5 h-5" />
                Ver Menu
              </span>
              <ArrowRight className="w-5 h-5 opacity-50" />
            </Link>

            <Link
              href="/contacto"
              className="flex items-center justify-between w-full bg-primary-foreground/10 backdrop-blur-sm border border-primary-foreground/20 px-6 py-4 rounded-2xl font-medium text-lg hover:bg-primary-foreground/15 transition-all active:scale-[0.98]"
            >
              <span className="flex items-center gap-3">
                <MapPin className="w-5 h-5" />
                Direcciones y Contacto
              </span>
              <ArrowRight className="w-5 h-5 opacity-50" />
            </Link>
          </nav>

          {/* Footer */}
          <footer className="text-center pt-8 pb-4">
            <p className="text-primary-foreground/40 text-xs">
              Horario: Lunes a Domingo 11:00 AM - 10:00 PM
            </p>
            <Link
              href="/admin"
              className="inline-block mt-3 text-primary-foreground/30 text-xs hover:text-primary-foreground/60 transition-colors"
            >
            Panel Administrador
            </Link>
          </footer> 
        </div>
      </div>
    </div>
  )
}
