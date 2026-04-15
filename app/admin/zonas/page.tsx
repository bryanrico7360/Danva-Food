"use client"

import { useEffect, useState } from "react"
import { useRouter } from "next/navigation"
import { supabase } from "@/lib/supabase"
import { LogOut, MapPin, Trash2 } from "lucide-react"
import MapaZonas from "@/components/mapa-zonas"

interface Zona {
  id: string
  nombre: string
  precio: number
  poligono: number[][]
  activa: boolean
}

export default function AdminZonasPage() {
  const router = useRouter()
  const [zonas, setZonas] = useState<Zona[]>([])
  const [loading, setLoading] = useState(true)
  const [nombre, setNombre] = useState("")
  const [precio, setPrecio] = useState("")
  const [poligonoActual, setPoligonoActual] = useState<number[][] | null>(null)
  const [guardando, setGuardando] = useState(false)

  useEffect(() => {
    verificarSesion()
    cargarZonas()
  }, [])

  const verificarSesion = async () => {
    const { data } = await supabase.auth.getSession()
    if (!data.session) router.push("/admin")
  }

  const cargarZonas = async () => {
    const { data } = await supabase.from("zonas_domicilio").select("*")
    if (data) setZonas(data)
    setLoading(false)
  }

  const guardarZona = async () => {
    if (!nombre || !precio || !poligonoActual) return
    setGuardando(true)

    const { error } = await supabase.from("zonas_domicilio").insert({
      nombre,
      precio: parseFloat(precio),
      poligono: poligonoActual,
      activa: true
    })

    if (!error) {
      setNombre("")
      setPrecio("")
      setPoligonoActual(null)
      cargarZonas()
    }
    setGuardando(false)
  }

  const eliminarZona = async (id: string) => {
    await supabase.from("zonas_domicilio").delete().eq("id", id)
    cargarZonas()
  }

  const cerrarSesion = async () => {
    await supabase.auth.signOut()
    router.push("/admin")
  }

  return (
    <div className="min-h-dvh bg-gray-50">
      {/* Header */}
      <div className="bg-white border-b border-gray-100 px-6 py-4 flex items-center justify-between">
        <div>
          <h1 className="font-bold text-gray-900">Zonas de Domicilio</h1>
          <p className="text-xs text-gray-500">Dibuja las zonas en el mapa</p>
        </div>
        <button onClick={cerrarSesion} className="flex items-center gap-2 text-gray-500 text-sm hover:text-gray-900">
          <LogOut className="w-4 h-4" />
          Salir
        </button>
      </div>

      <div className="max-w-2xl mx-auto px-6 py-6 space-y-6">

        {/* Mapa */}
        <div className="bg-white rounded-2xl overflow-hidden border border-gray-100 shadow-sm">
          <div className="px-4 py-3 border-b border-gray-100">
            <p className="text-sm font-medium text-gray-700 flex items-center gap-2">
              <MapPin className="w-4 h-4" />
              Dibuja una zona en el mapa
            </p>
            <p className="text-xs text-gray-400 mt-1">Usa el ícono de polígono en el mapa para trazar la zona</p>
          </div>
          <div className="h-72">
            <MapaZonas
              zonasExistentes={zonas}
              onPoligonoCreado={(coords) => setPoligonoActual(coords)}
            />
          </div>
        </div>

        {/* Formulario */}
        {poligonoActual && (
          <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5 space-y-4">
            <p className="text-sm font-medium text-gray-700">✅ Zona dibujada — Asígnale un nombre y precio</p>
            
            <div>
              <label className="text-xs font-medium text-gray-600 block mb-1">Nombre de la zona</label>
              <input
                type="text"
                value={nombre}
                onChange={(e) => setNombre(e.target.value)}
                placeholder="Ej: Zona Centro, Zona Norte..."
                className="w-full px-4 py-3 rounded-xl border border-gray-200 text-sm focus:outline-none focus:ring-2 focus:ring-gray-900"
              />
            </div>

            <div>
              <label className="text-xs font-medium text-gray-600 block mb-1">Precio del domicilio</label>
              <input
                type="number"
                value={precio}
                onChange={(e) => setPrecio(e.target.value)}
                placeholder="Ej: 5000"
                className="w-full px-4 py-3 rounded-xl border border-gray-200 text-sm focus:outline-none focus:ring-2 focus:ring-gray-900"
              />
            </div>

            <button
              onClick={guardarZona}
              disabled={guardando || !nombre || !precio}
              className="w-full bg-gray-900 text-white py-3 rounded-xl font-medium text-sm hover:bg-gray-800 transition-colors disabled:opacity-50"
            >
              {guardando ? "Guardando..." : "Guardar Zona"}
            </button>
          </div>
        )}

        {/* Lista de zonas */}
        {zonas.length > 0 && (
          <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5">
            <h2 className="text-sm font-medium text-gray-700 mb-4">Zonas configuradas</h2>
            <div className="space-y-3">
              {zonas.map((zona) => (
                <div key={zona.id} className="flex items-center justify-between py-3 border-b border-gray-50 last:border-0">
                  <div>
                    <p className="text-sm font-medium text-gray-900">{zona.nombre}</p>
                    <p className="text-xs text-gray-400">
                      ${zona.precio.toLocaleString("es-CO")} COP
                    </p>
                  </div>
                  <button
                    onClick={() => eliminarZona(zona.id)}
                    className="text-red-400 hover:text-red-600 transition-colors"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  )
}