"use client"

import { create } from "zustand"
import type { Producto } from "./data"

export interface CartItemOptions {
  terminoCarne?: string
  observaciones?: string
}

export interface CartItem {
  producto: Producto
  cantidad: number
  opciones?: CartItemOptions
}

export interface DatosFacturacion {
  tipoDocumento: "CC" | "NIT" | "CE"
  nombreRazonSocial: string
  identificacion: string
  telefono: string
  email: string
  direccion: string
  ciudad: string
  direccionAdicional?: string
}

interface CartStore {
  items: CartItem[]
  sedeId: string | null
  codigoDescuento: string | null
  descuentoAplicado: number
  requiereFactura: boolean
  datosFacturacion: DatosFacturacion | null
  metodoPago: "efectivo" | "datafono" | null
  addItem: (producto: Producto, opciones?: CartItemOptions) => void
  removeItem: (productoId: string) => void
  updateQuantity: (productoId: string, cantidad: number) => void
  updateItemOptions: (productoId: string, opciones: CartItemOptions) => void
  clearCart: () => void
  setSede: (sedeId: string) => void
  aplicarDescuento: (codigo: string) => boolean
  setRequiereFactura: (requiere: boolean) => void
  setDatosFacturacion: (datos: DatosFacturacion) => void
  setMetodoPago: (metodo: "efectivo" | "datafono") => void
  getSubtotal: () => number
  getDescuento: () => number
  getTotal: () => number
  getTotalItems: () => number
}

const CODIGOS_DESCUENTO: Record<string, number> = {
  "DANVA10": 0.10,
  "PROMO20": 0.20,
  "BIENVENIDO": 0.15,
}

export const useCartStore = create<CartStore>((set, get) => ({
  items: [],
  sedeId: null,
  codigoDescuento: null,
  descuentoAplicado: 0,
  requiereFactura: false,
  datosFacturacion: null,
  metodoPago: null,
  
  addItem: (producto, opciones) => {
    set((state) => {
      const itemKey = `${producto.id}-${opciones?.terminoCarne || ""}`
      const existingItem = state.items.find(
        item => item.producto.id === producto.id && 
        item.opciones?.terminoCarne === opciones?.terminoCarne
      )
      if (existingItem) {
        return {
          items: state.items.map(item =>
            item.producto.id === producto.id && 
            item.opciones?.terminoCarne === opciones?.terminoCarne
              ? { ...item, cantidad: item.cantidad + 1 }
              : item
          )
        }
      }
      return { items: [...state.items, { producto, cantidad: 1, opciones }] }
    })
  },
  
  removeItem: (productoId) => {
    set((state) => ({
      items: state.items.filter(item => item.producto.id !== productoId)
    }))
  },
  
  updateQuantity: (productoId, cantidad) => {
    if (cantidad <= 0) {
      get().removeItem(productoId)
      return
    }
    set((state) => ({
      items: state.items.map(item =>
        item.producto.id === productoId
          ? { ...item, cantidad }
          : item
      )
    }))
  },

  updateItemOptions: (productoId, opciones) => {
    set((state) => ({
      items: state.items.map(item =>
        item.producto.id === productoId
          ? { ...item, opciones: { ...item.opciones, ...opciones } }
          : item
      )
    }))
  },
  
  clearCart: () => set({ 
    items: [], 
    codigoDescuento: null, 
    descuentoAplicado: 0,
    requiereFactura: false,
    datosFacturacion: null,
    metodoPago: null
  }),
  
  setSede: (sedeId) => set({ sedeId }),

  aplicarDescuento: (codigo) => {
    const descuento = CODIGOS_DESCUENTO[codigo.toUpperCase()]
    if (descuento) {
      set({ codigoDescuento: codigo.toUpperCase(), descuentoAplicado: descuento })
      return true
    }
    return false
  },

  setRequiereFactura: (requiere) => set({ requiereFactura: requiere }),

  setDatosFacturacion: (datos) => set({ datosFacturacion: datos }),

  setMetodoPago: (metodo) => set({ metodoPago: metodo }),
  
  getSubtotal: () => {
    return get().items.reduce((total, item) => total + (item.producto.precio * item.cantidad), 0)
  },

  getDescuento: () => {
    const subtotal = get().getSubtotal()
    return subtotal * get().descuentoAplicado
  },

  getTotal: () => {
    const subtotal = get().getSubtotal()
    const descuento = get().getDescuento()
    return subtotal - descuento
  },
  
  getTotalItems: () => {
    return get().items.reduce((total, item) => total + item.cantidad, 0)
  }
}))
