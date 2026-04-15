"use client"

import { ArrowLeft, Eye } from "lucide-react"
import Link from "next/link"
import { useState } from "react"
import { categorias, productos, formatPrice } from "@/lib/data"

export function MenuExplorer() {
  const [activeCategory, setActiveCategory] = useState("1")

  const filteredProducts = activeCategory === "1"
    ? productos.filter(p => p.popular)
    : productos.filter(p => p.categoriaId === activeCategory)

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
            <h1 className="text-xl font-bold">Ver Menu</h1>
            <p className="text-sm text-muted-foreground">Solo exploracion</p>
          </div>
        </div>
      </header>

      {/* Info Banner */}
      <div className="px-4 py-3 bg-secondary/50 border-b border-border">
        <div className="max-w-lg mx-auto flex items-center gap-3">
          <div className="w-10 h-10 rounded-full bg-accent/20 flex items-center justify-center shrink-0">
            <Eye className="w-5 h-5 text-accent" />
          </div>
          <p className="text-sm text-muted-foreground">
            Estas explorando el menu. Para pedir, ve a{" "}
            <Link href="/domicilios" className="text-foreground font-medium underline underline-offset-2">
              Domicilios
            </Link>
          </p>
        </div>
      </div>

      {/* Categories */}
      <div className="sticky top-[73px] z-40 bg-background border-b border-border overflow-hidden">
        <div className="overflow-x-auto scrollbar-hide">
          <div className="flex gap-2 px-4 py-3 w-max mx-auto">
            {categorias.map((cat) => (
              <button
                key={cat.id}
                onClick={() => setActiveCategory(cat.id)}
                className={`cursor-pointer px-4 py-2 rounded-full text-sm font-medium whitespace-nowrap transition-all shrink-0 ${
                  activeCategory === cat.id
                    ? "bg-foreground text-background"
                    : "bg-secondary text-foreground active:bg-secondary/80"
                }`}
              >
                {cat.nombre}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Products Grid */}
      <main className="px-4 py-6 max-w-lg mx-auto">
        <div className="space-y-3">
          {filteredProducts.map((producto) => (
            <div
              key={producto.id}
              className="bg-card rounded-2xl border border-border overflow-hidden"
            >
              <div className="flex gap-3 p-3">
                {/* Image */}
                <div className="w-20 h-20 rounded-xl overflow-hidden shrink-0">
                  <img
                    src={producto.imagen}
                    alt={producto.nombre}
                    className="w-full h-full object-cover"
                  />
                </div>

                {/* Content */}
                <div className="flex-1 min-w-0 flex flex-col">
                  <h3 className="font-semibold text-sm truncate">{producto.nombre}</h3>
                  <p className="text-muted-foreground text-xs mt-0.5 line-clamp-2 leading-relaxed">
                    {producto.descripcion}
                  </p>
                  <p className="font-bold text-base mt-auto pt-1">{formatPrice(producto.precio)}</p>
                </div>
              </div>
            </div>
          ))}
        </div>

        {filteredProducts.length === 0 && (
          <div className="text-center py-12">
            <p className="text-muted-foreground">No hay productos en esta categoria</p>
          </div>
        )}
      </main>
    </div>
  )
}
