"use client"

import { ArrowLeft, Clock, MapPin, CheckCircle2 } from "lucide-react"
import Link from "next/link"
import { sedes } from "@/lib/data"

export function SedesList() {
  return (
    <div className="min-h-dvh bg-background">
      {/* Header */}
      <header className="sticky top-0 z-50 bg-background/95 backdrop-blur-sm border-b border-border">
        <div className="flex items-center gap-4 px-4 py-4 max-w-2xl mx-auto">
          <Link 
            href="/" 
            className="w-10 h-10 rounded-full bg-secondary flex items-center justify-center hover:bg-secondary/80 transition-colors"
          >
            <ArrowLeft className="w-5 h-5" />
          </Link>
          <div>
            <h1 className="text-xl font-bold">Pedir Domicilio</h1>
            <p className="text-sm text-muted-foreground">Selecciona una sede</p>
          </div>
        </div>
      </header>

      {/* Sedes Grid */}
      <main className="px-4 py-6 max-w-2xl mx-auto">
        <div className="space-y-4">
          {sedes.map((sede) => (
            <Link
              key={sede.id}
              href={sede.abierto ? `/domicilios/${sede.id}` : "#"}
              className={`block rounded-2xl overflow-hidden bg-card border border-border transition-all ${
                sede.abierto 
                  ? "hover:shadow-lg hover:border-foreground/20 active:scale-[0.99]" 
                  : "opacity-60 cursor-not-allowed"
              }`}
            >
              {/* Image */}
              <div className="relative h-40 overflow-hidden">
                <img
                  src={sede.imagen}
                  alt={sede.nombre}
                  className="w-full h-full object-cover"
                />
                {/* Status Badge */}
                <div className={`absolute top-3 right-3 px-3 py-1.5 rounded-full text-xs font-semibold flex items-center gap-1.5 ${
                  sede.abierto 
                    ? "bg-success text-success-foreground" 
                    : "bg-muted text-muted-foreground"
                }`}>
                  <span className={`w-1.5 h-1.5 rounded-full ${sede.abierto ? "bg-success-foreground" : "bg-muted-foreground"}`} />
                  {sede.abierto ? "Abierto" : "Cerrado"}
                </div>
              </div>

              {/* Content */}
              <div className="p-4">
                <div className="flex-1 min-w-0">
                  <h3 className="font-semibold text-base truncate">{sede.nombre}</h3>
                  <p className="text-muted-foreground text-sm flex items-center gap-1.5 mt-1">
                    <MapPin className="w-4 h-4 shrink-0" />
                    <span className="truncate">{sede.ubicacion}</span>
                  </p>
                </div>
                {sede.abierto && (
                  <div className="mt-3 flex items-center justify-between">
                    <div className="flex items-center gap-1.5 text-muted-foreground text-sm bg-secondary px-3 py-1.5 rounded-full">
                      <Clock className="w-4 h-4 shrink-0" />
                      <span>{sede.tiempoEstimado}</span>
                    </div>
                    <div className="flex items-center gap-2 text-sm font-medium text-success">
                      <CheckCircle2 className="w-4 h-4" />
                      <span>Pedir</span>
                    </div>
                  </div>
                )}
              </div>
            </Link>
          ))}
        </div>

        {/* Info */}
        <div className="mt-8 p-4 bg-secondary rounded-xl">
          <p className="text-sm text-muted-foreground text-center">
            El tiempo de entrega puede variar segun la demanda
          </p>
        </div>
      </main>
    </div>
  )
}
