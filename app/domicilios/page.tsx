"use client"

import { useEffect, useState, useRef, useCallback } from "react"
import { useRouter } from "next/navigation"          // ← NUEVO
import dynamic from "next/dynamic"
import { supabase } from "@/lib/supabase"
import { MapPin, Loader2, Search, X, CheckCircle, XCircle } from "lucide-react"

const MapaDomicilio = dynamic(() => import("@/components/mapa-domicilio"), {
  ssr: false,
  loading: () => (
    <div className="w-full h-full flex items-center justify-center bg-gray-100">
      <Loader2 className="w-5 h-5 animate-spin text-gray-400" />
    </div>
  )
})

interface Zona {
  id: string
  nombre: string
  precio: number
  poligono: number[][]
  activa: boolean
}

interface Sugerencia {
  display_name: string
  lat: string
  lon: string
}

type EstadoCobertura = "idle" | "cargando" | "con_cobertura" | "sin_cobertura"

export default function DomiciliosPage() {
  const router = useRouter()                          // ← NUEVO
  const [ubicacion, setUbicacion] = useState<{ lat: number; lng: number } | null>(null)
  const [zonas, setZonas] = useState<Zona[]>([])
  const [estadoGPS, setEstadoGPS] = useState<"idle" | "cargando" | "ok" | "error">("idle")
  const [estadoCobertura, setEstadoCobertura] = useState<EstadoCobertura>("idle")
  const [zonaEncontrada, setZonaEncontrada] = useState<Zona | null>(null)
  const [busqueda, setBusqueda] = useState("")
  const [sugerencias, setSugerencias] = useState<Sugerencia[]>([])
  const [buscando, setBuscando] = useState(false)
  const [mostrarSugerencias, setMostrarSugerencias] = useState(false)
  const debounceRef = useRef<NodeJS.Timeout | null>(null)

  useEffect(() => {
    const cargarZonas = async () => {
      const { data } = await supabase.from("zonas_domicilio").select("*").eq("activa", true)
      if (data) setZonas(data)
    }
    cargarZonas()
  }, [])

  const verificarCobertura = useCallback(async (lat: number, lng: number) => {
    setEstadoCobertura("cargando")
    setZonaEncontrada(null)

    const turf = await import("@turf/turf")
    const punto = turf.point([lng, lat])

    let encontrada: Zona | null = null
    for (const zona of zonas) {
      const coords = zona.poligono.map(([la, lo]) => [lo, la])
      if (coords[0][0] !== coords[coords.length - 1][0] || coords[0][1] !== coords[coords.length - 1][1]) {
        coords.push(coords[0])
      }
      const poligono = turf.polygon([coords])
      if (turf.booleanPointInPolygon(punto, poligono)) {
        encontrada = zona
        break
      }
    }

    setZonaEncontrada(encontrada)
    setEstadoCobertura(encontrada ? "con_cobertura" : "sin_cobertura")
  }, [zonas])

  const detectarGPS = useCallback(() => {
    setEstadoGPS("cargando")
    setEstadoCobertura("idle")
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const { latitude: lat, longitude: lng } = pos.coords
        setUbicacion({ lat, lng })
        setEstadoGPS("ok")
        verificarCobertura(lat, lng)
      },
      () => setEstadoGPS("error"),
      { enableHighAccuracy: true, timeout: 10000 }
    )
  }, [verificarCobertura])

  useEffect(() => {
    if (zonas.length > 0 && estadoGPS === "idle") detectarGPS()
  }, [zonas])

  const buscarDireccion = (texto: string) => {
    setBusqueda(texto)
    if (debounceRef.current) clearTimeout(debounceRef.current)
    if (texto.length < 3) { setSugerencias([]); setMostrarSugerencias(false); return }

    debounceRef.current = setTimeout(async () => {
      setBuscando(true)
      try {
        const apiKey = process.env.NEXT_PUBLIC_GEOAPIFY_KEY
        const res = await fetch(
          `https://api.geoapify.com/v1/geocode/autocomplete?text=${encodeURIComponent(texto)}&filter=countrycode:co&lang=es&limit=5&apiKey=${apiKey}`
        )
        const data = await res.json()
        const sugerenciasFormateadas: Sugerencia[] = (data.features ?? []).map((f: any) => ({
          display_name: f.properties.formatted,
          lat: String(f.properties.lat),
          lon: String(f.properties.lon)
        }))
        setSugerencias(sugerenciasFormateadas)
        setMostrarSugerencias(true)
      } catch {
        setSugerencias([])
      } finally {
        setBuscando(false)
      }
    }, 500)
  }

  const seleccionarSugerencia = (s: Sugerencia) => {
    const lat = parseFloat(s.lat)
    const lng = parseFloat(s.lon)
    setUbicacion({ lat, lng })
    setBusqueda(s.display_name)
    setSugerencias([])
    setMostrarSugerencias(false)
    verificarCobertura(lat, lng)
  }

  // ← NUEVO: callback cuando el usuario mueve el pin en el mapa
  const handlePinMovido = useCallback((lat: number, lng: number) => {
    setUbicacion({ lat, lng })
    verificarCobertura(lat, lng)
  }, [verificarCobertura])

  // ← NUEVO: navegar a order-page con el precio
  const continuarPedido = () => {
    if (!zonaEncontrada) return
    router.push(`/domicilios/pedido?domicilio=${zonaEncontrada.precio}&zona=${encodeURIComponent(zonaEncontrada.nombre)}`)
  }

  return (
    <div className="min-h-dvh bg-gray-50 flex flex-col">
      <div className="bg-white border-b border-gray-100 px-6 py-4">
        <h1 className="font-bold text-gray-900">Domicilio</h1>
        <p className="text-xs text-gray-500">Verifica si llegamos a tu dirección</p>
      </div>

      <div className="flex-1 max-w-lg mx-auto w-full px-5 py-6 space-y-4">

        {/* Buscador */}
        <div className="relative">
          <label className="text-xs font-medium text-gray-600 block mb-1.5">Ajustar dirección</label>
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
            <input
              type="text"
              value={busqueda}
              onChange={(e) => buscarDireccion(e.target.value)}
              onFocus={() => sugerencias.length > 0 && setMostrarSugerencias(true)}
              placeholder="Escribe tu dirección..."
              className="w-full pl-10 pr-10 py-3 rounded-xl border border-gray-200 text-sm focus:outline-none focus:ring-2 focus:ring-gray-900 bg-white"
            />
            {busqueda && (
              <button onClick={() => { setBusqueda(""); setSugerencias([]); setMostrarSugerencias(false) }}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600">
                <X className="w-4 h-4" />
              </button>
            )}
          </div>

          {mostrarSugerencias && sugerencias.length > 0 && (
            <div className="absolute z-50 top-full mt-1 w-full bg-white rounded-xl border border-gray-200 shadow-lg overflow-hidden">
              {buscando && (
                <div className="px-4 py-3 flex items-center gap-2 text-sm text-gray-400">
                  <Loader2 className="w-3 h-3 animate-spin" /> Buscando...
                </div>
              )}
              {sugerencias.map((s, i) => (
                <button key={i} onClick={() => seleccionarSugerencia(s)}
                  className="w-full text-left px-4 py-3 text-sm text-gray-700 hover:bg-gray-50 border-b border-gray-50 last:border-0 flex items-start gap-2">
                  <MapPin className="w-4 h-4 text-gray-400 mt-0.5 shrink-0" />
                  <span className="line-clamp-2">{s.display_name}</span>
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Botón GPS */}
        <button onClick={detectarGPS} disabled={estadoGPS === "cargando"}
          className="w-full flex items-center justify-center gap-2 py-3 rounded-xl border border-gray-200 bg-white text-sm font-medium text-gray-700 hover:bg-gray-50 transition-colors disabled:opacity-60">
          {estadoGPS === "cargando" ? <Loader2 className="w-4 h-4 animate-spin" /> : <MapPin className="w-4 h-4" />}
          {estadoGPS === "cargando" ? "Detectando ubicación..." : "Usar mi ubicación actual"}
        </button>

        {estadoGPS === "error" && (
          <p className="text-xs text-red-500 text-center -mt-1">
            No pudimos acceder a tu ubicación. Busca tu dirección manualmente.
          </p>
        )}

        {/* Mapa con pin arrastrable */}
        {ubicacion && (
          <div className="bg-white rounded-2xl overflow-hidden border border-gray-100 shadow-sm h-64">
            <MapaDomicilio
              lat={ubicacion.lat}
              lng={ubicacion.lng}
              zonas={zonas}
              onUbicacionCambiada={handlePinMovido}   // ← NUEVO
            />
          </div>
        )}

        {/* Resultado cobertura */}
        {estadoCobertura === "cargando" && (
          <div className="flex items-center justify-center gap-2 py-4 text-sm text-gray-500">
            <Loader2 className="w-4 h-4 animate-spin" /> Verificando cobertura...
          </div>
        )}

        {estadoCobertura === "con_cobertura" && zonaEncontrada && (
          <div className="bg-green-50 border border-green-100 rounded-2xl p-5 flex items-start gap-3">
            <CheckCircle className="w-5 h-5 text-green-500 mt-0.5 shrink-0" />
            <div className="w-full">
              <p className="font-semibold text-green-800 text-sm">¡Tenemos cobertura en tu zona!</p>
              <p className="text-green-700 text-xs mt-0.5">{zonaEncontrada.nombre}</p>
              <p className="text-green-800 font-bold text-lg mt-2">
                Domicilio: ${zonaEncontrada.precio.toLocaleString("es-CO")} COP
              </p>
              {/* ← NUEVO: navega a order-page */}
              <button
                onClick={continuarPedido}
                className="mt-3 w-full bg-green-600 hover:bg-green-700 text-white text-sm font-medium py-2.5 rounded-xl transition-colors"
              >
                Continuar con el pedido →
              </button>
            </div>
          </div>
        )}

        {estadoCobertura === "sin_cobertura" && (
          <div className="bg-red-50 border border-red-100 rounded-2xl p-5 flex items-start gap-3">
            <XCircle className="w-5 h-5 text-red-400 mt-0.5 shrink-0" />
            <div>
              <p className="font-semibold text-red-800 text-sm">No tenemos cobertura en tu zona</p>
              <p className="text-red-600 text-xs mt-1">
                Por el momento no llegamos aquí. Ajusta el pin en el mapa o busca otra dirección.
              </p>
            </div>
          </div>
        )}

      </div>
    </div>
  )
}