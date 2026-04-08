"use client"

import { ArrowLeft, Phone, MapPin, Clock, ExternalLink } from "lucide-react"
import Link from "next/link"
import { sedes } from "@/lib/data"

export function ContactPage() {
  return (
    <div className="min-h-dvh bg-background">
      {/* Header */}
      <header className="sticky top-0 z-50 bg-background/95 backdrop-blur-sm border-b border-border">
        <div className="flex items-center gap-4 px-4 py-4 max-w-lg mx-auto">
          <Link 
            href="/" 
            className="w-10 h-10 rounded-full bg-secondary flex items-center justify-center hover:bg-secondary/80 transition-colors"
          >
            <ArrowLeft className="w-5 h-5" />
          </Link>
          <div>
            <h1 className="text-xl font-bold">Direcciones y Contacto</h1>
            <p className="text-sm text-muted-foreground">Encuentranos</p>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="px-4 py-6 max-w-lg mx-auto">
        {/* General Info */}
        <div className="mb-6 p-4 bg-secondary rounded-2xl">
          <div className="flex items-center gap-3 mb-3">
            <Clock className="w-5 h-5 text-muted-foreground" />
            <span className="font-medium">Horario de Atencion</span>
          </div>
          <p className="text-muted-foreground text-sm pl-8">
            Lunes a Domingo: 11:00 AM - 10:00 PM
          </p>
        </div>

        {/* Sedes List */}
        <h2 className="font-semibold text-lg mb-4">Nuestras Sedes</h2>
        <div className="space-y-4">
          {sedes.map((sede) => (
            <div
              key={sede.id}
              className="p-4 bg-card rounded-2xl border border-border"
            >
              {/* Header */}
              <div className="flex items-start justify-between gap-4 mb-4">
                <div>
                  <h3 className="font-semibold text-lg">{sede.nombre}</h3>
                  <span className={`inline-flex items-center gap-1.5 text-xs font-medium mt-1 px-2 py-1 rounded-full ${
                    sede.abierto 
                      ? "bg-success/10 text-success" 
                      : "bg-muted text-muted-foreground"
                  }`}>
                    <span className={`w-1.5 h-1.5 rounded-full ${
                      sede.abierto ? "bg-success" : "bg-muted-foreground"
                    }`} />
                    {sede.abierto ? "Abierto ahora" : "Cerrado"}
                  </span>
                </div>
              </div>

              {/* Details */}
              <div className="space-y-2">
                <div className="flex items-start gap-3">
                  <MapPin className="w-4 h-4 text-muted-foreground shrink-0 mt-0.5" />
                  <p className="text-sm text-muted-foreground leading-relaxed">{sede.direccion}</p>
                </div>
                <div className="flex items-center gap-3">
                  <Phone className="w-4 h-4 text-muted-foreground shrink-0" />
                  <p className="text-sm text-muted-foreground">{sede.telefono}</p>
                </div>
              </div>

              {/* Actions */}
              <div className="grid grid-cols-2 gap-2 mt-4 pt-4 border-t border-border">
                <a
                  href={`tel:${sede.telefono.replace(/\s/g, "")}`}
                  className="flex items-center justify-center gap-2 py-3 bg-foreground text-background rounded-xl font-medium text-sm active:scale-95 transition-transform"
                >
                  <Phone className="w-4 h-4 shrink-0" />
                  <span>Llamar</span>
                </a>
                <a
                  href={`https://maps.google.com/?q=${encodeURIComponent(sede.direccion)}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center justify-center gap-2 py-3 bg-secondary text-foreground rounded-xl font-medium text-sm active:scale-95 transition-transform"
                >
                  <ExternalLink className="w-4 h-4 shrink-0" />
                  <span>Mapa</span>
                </a>
              </div>
            </div>
          ))}
        </div>

        {/* CTA */}
        <div className="mt-8 p-6 bg-foreground text-background rounded-2xl text-center">
          <h3 className="font-semibold text-lg mb-2">¿Listo para pedir?</h3>
          <p className="text-background/70 text-sm mb-4">
            Haz tu pedido directamente desde la app
          </p>
          <Link
            href="/domicilios"
            className="inline-block px-6 py-3 bg-background text-foreground rounded-xl font-semibold hover:bg-background/90 transition-colors"
          >
            Pedir Domicilio
          </Link>
        </div>
      </main>
    </div>
  )
}
