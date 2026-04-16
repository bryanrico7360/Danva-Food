"use client"

import { useEffect, useRef } from "react"

interface Props {
  lat: number
  lng: number
  zonas: { nombre: string; poligono: number[][] }[]
  onUbicacionCambiada?: (lat: number, lng: number) => void
}

export default function MapaDomicilio({ lat, lng, zonas, onUbicacionCambiada }: Props) {
  const mapRef = useRef<any>(null)
  const containerRef = useRef<HTMLDivElement>(null)
  const markerRef = useRef<any>(null)
  const initializedRef = useRef(false)

  useEffect(() => {
    if (!containerRef.current || initializedRef.current) return
    initializedRef.current = true

    const initMap = async () => {
      const L = (await import("leaflet")).default
      await import("leaflet/dist/leaflet.css" as any)

      const container = containerRef.current! as any
      if (container._leaflet_id) return

      const map = L.map(container).setView([lat, lng], 15)
      mapRef.current = map

      L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
      attribution: ""
      }).addTo(map)

      map.attributionControl.remove()

      // Marcador arrastrable
      const icon = L.divIcon({
        html: `<div style="
          width: 22px; height: 22px;
          background: #ef4444;
          border: 3px solid white;
          border-radius: 50%;
          box-shadow: 0 2px 8px rgba(0,0,0,0.35);
          cursor: grab;
        "></div>`,
        className: "",
        iconAnchor: [11, 11]
      })

      const marker = L.marker([lat, lng], { icon, draggable: true }).addTo(map)
      markerRef.current = marker

      marker.on("dragend", () => {
        const { lat: newLat, lng: newLng } = marker.getLatLng()
        onUbicacionCambiada?.(newLat, newLng)
      })

      // También permite hacer clic en el mapa para mover el pin
      map.on("click", (e: any) => {
        marker.setLatLng(e.latlng)
        onUbicacionCambiada?.(e.latlng.lat, e.latlng.lng)
      })

      // Dibujar zonas
      zonas.forEach((zona) => {
        L.polygon(zona.poligono as any, {
          color: "#1f2937",
          fillOpacity: 0.15,
          weight: 2
        }).addTo(map).bindTooltip(zona.nombre)
      })
    }

    initMap()

    return () => {
      mapRef.current?.remove()
      mapRef.current = null
      initializedRef.current = false
    }
  }, [])

  // Sincronizar marcador si cambia lat/lng desde afuera (GPS o buscador)
  useEffect(() => {
    if (!markerRef.current || !mapRef.current) return
    markerRef.current.setLatLng([lat, lng])
    mapRef.current.setView([lat, lng], 15)
  }, [lat, lng])

  return (
    <div style={{ position: "relative", height: "100%", width: "100%" }}>
      <div ref={containerRef} style={{ height: "100%", width: "100%" }} />
      {/* Hint superpuesto */}
      <div style={{
        position: "absolute", bottom: 8, left: "50%", transform: "translateX(-50%)",
        background: "rgba(0,0,0,0.55)", color: "white",
        fontSize: 11, borderRadius: 20, padding: "3px 10px",
        pointerEvents: "none", zIndex: 1000, whiteSpace: "nowrap"
      }}>
        Arrastra el pin o toca el mapa para ajustar
      </div>
    </div>
  )
}