"use client"

import { useEffect, useRef } from "react"

interface Zona {
  id: string
  nombre: string
  precio: number
  poligono: number[][]
}

interface Props {
  zonasExistentes: Zona[]
  onPoligonoCreado: (coords: number[][]) => void
}

export default function MapaZonas({ zonasExistentes, onPoligonoCreado }: Props) {
  const mapRef = useRef<any>(null)
  const containerRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!containerRef.current || mapRef.current) return

    const initMap = async () => {
      const L = (await import("leaflet")).default
      await import("leaflet/dist/leaflet.css" as any)
      await import("leaflet-draw/dist/leaflet.draw.css" as any)
      await import("leaflet-draw" as any)

      const container = containerRef.current! as any
        if (container._leaflet_id) return
        const map = L.map(container).setView([4.142, -73.626], 13)
      mapRef.current = map

      L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
      attribution: ""
      }).addTo(map)

      map.attributionControl.remove()

      const drawnItems = new L.FeatureGroup()
      map.addLayer(drawnItems)

      const drawControl = new (L as any).Control.Draw({
        edit: { featureGroup: drawnItems },
        draw: {
          polygon: true,
          polyline: false,
          rectangle: false,
          circle: false,
          marker: false,
          circlemarker: false
        }
      })
      map.addControl(drawControl)

      map.on((L as any).Draw.Event.CREATED, (e: any) => {
        drawnItems.clearLayers()
        drawnItems.addLayer(e.layer)
        const coords = e.layer.getLatLngs()[0].map((ll: any) => [ll.lat, ll.lng])
        onPoligonoCreado(coords)
      })

      zonasExistentes.forEach((zona) => {
        const poly = L.polygon(zona.poligono as any, {
          color: "#1f2937",
          fillOpacity: 0.2
        }).addTo(map)
        poly.bindTooltip(zona.nombre)
      })
    }

    initMap()

    return () => {
      mapRef.current?.remove()
      mapRef.current = null
    }
  }, [])

  return <div ref={containerRef} style={{ height: "100%", width: "100%" }} />
}