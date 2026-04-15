"use client"

import { ArrowLeft, MapPin, Minus, Plus, ShoppingBag, Check, Flame, ChevronRight, Tag, FileText, CreditCard, Banknote } from "lucide-react"
import Link from "next/link"
import { useState, useEffect } from "react"
import { useSearchParams } from "next/navigation"
import { categorias, productos, formatPrice, type Producto } from "@/lib/data"
import { useCartStore, type CartItemOptions, type DatosFacturacion } from "@/lib/cart-store"
import OrderSuccess from "./order-success"

export function OrderPage() {
  const searchParams = useSearchParams()
  const domicilioPrecio = Number(searchParams.get("domicilio") ?? 0)
  const zonaNombre = searchParams.get("zona") ?? ""

  const [activeCategory, setActiveCategory] = useState("1")
  const [view, setView] = useState<"menu" | "cart" | "product-config" | "checkout" | "facturacion" | "success">("menu")
  const [selectedProduct, setSelectedProduct] = useState<Producto | null>(null)
  const [configOptions, setConfigOptions] = useState<CartItemOptions>({})
  const [configQuantity, setConfigQuantity] = useState(1)
  const [addedProduct, setAddedProduct] = useState<string | null>(null)
  const [codigoInput, setCodigoInput] = useState("")
  const [codigoError, setCodigoError] = useState(false)
  const [codigoExito, setCodigoExito] = useState(false)
  const [order, setOrder] = useState<any>(null)

  const {
    items, addItem, updateQuantity,
    getSubtotal, getDescuento, getTotal, getTotalItems,
    aplicarDescuento, codigoDescuento, descuentoAplicado,
    requiereFactura, setRequiereFactura,
    datosFacturacion, setDatosFacturacion,
    metodoPago, setMetodoPago
  } = useCartStore()

  const totalConDomicilio = getTotal() + domicilioPrecio

  const handleConfirmOrder = () => {
    const orderId = Math.random().toString(16).slice(2, 10).toUpperCase()
    const newOrder = {
      id: orderId,
      items: items.map(item => ({
        name: item.producto.nombre,
        price: item.producto.precio,
        quantity: item.cantidad,
        extras: item.opciones
      })),
      total: totalConDomicilio,
    }
    setOrder(newOrder)
    setView("success")
  }

  const filteredProducts = activeCategory === "1"
    ? productos.filter(p => p.popular)
    : productos.filter(p => p.categoriaId === activeCategory)

  const handleProductClick = (producto: Producto) => {
    setSelectedProduct(producto)
    setConfigOptions({})
    setConfigQuantity(1)
    setView("product-config")
  }

  const handleAddConfiguredItem = () => {
    if (selectedProduct) {
      for (let i = 0; i < configQuantity; i++) {
        addItem(selectedProduct, configOptions)
      }
      setAddedProduct(selectedProduct.id)
      setTimeout(() => setAddedProduct(null), 1500)
      setView("menu")
      setSelectedProduct(null)
    }
  }

  const handleQuickAdd = (producto: Producto) => {
    addItem(producto)
    setAddedProduct(producto.id)
    setTimeout(() => setAddedProduct(null), 1500)
  }

  const getItemQuantity = (productoId: string) => {
    return items.filter(i => i.producto.id === productoId).reduce((acc, i) => acc + i.cantidad, 0)
  }

  const handleAplicarCodigo = () => {
    setCodigoError(false)
    setCodigoExito(false)
    if (codigoInput.trim()) {
      const exito = aplicarDescuento(codigoInput.trim())
      if (exito) setCodigoExito(true)
      else setCodigoError(true)
    }
  }

  const [formFactura, setFormFactura] = useState<DatosFacturacion>({
    tipoDocumento: "CC",
    nombreRazonSocial: "",
    identificacion: "",
    telefono: "",
    email: "",
    direccion: "",
    ciudad: "",
    direccionAdicional: ""
  })

  const [formErrors, setFormErrors] = useState<Record<string, string>>({})
  const [formTouched, setFormTouched] = useState<Record<string, boolean>>({})

  useEffect(() => {
    if (view === "facturacion") {
      window.scrollTo({ top: 0, behavior: "instant" })
    }
  }, [view])

  const validateField = (field: string, value: string): string => {
    switch (field) {
      case "nombreRazonSocial": return value.trim() ? "" : "Este campo es obligatorio"
      case "identificacion": return value.trim() ? "" : "Este campo es obligatorio"
      case "telefono":
        if (!value.trim()) return "Este campo es obligatorio"
        if (!/^\d{7,10}$/.test(value.replace(/\s/g, ""))) return "Ingresa un telefono valido (7-10 digitos)"
        return ""
      case "email":
        if (!value.trim()) return "Este campo es obligatorio"
        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)) return "Ingresa un correo valido"
        return ""
      case "direccion": return value.trim() ? "" : "Este campo es obligatorio"
      case "ciudad": return value.trim() ? "" : "Este campo es obligatorio"
      default: return ""
    }
  }

  const handleFieldChange = (field: keyof DatosFacturacion, value: string) => {
    setFormFactura({ ...formFactura, [field]: value })
    if (formTouched[field]) {
      setFormErrors({ ...formErrors, [field]: validateField(field, value) })
    }
  }

  const handleFieldBlur = (field: string) => {
    setFormTouched({ ...formTouched, [field]: true })
    const value = formFactura[field as keyof DatosFacturacion] || ""
    setFormErrors({ ...formErrors, [field]: validateField(field, value) })
  }

  const validateAllFields = (): boolean => {
    const fields = ["nombreRazonSocial", "identificacion", "telefono", "email", "direccion", "ciudad"]
    const newErrors: Record<string, string> = {}
    const newTouched: Record<string, boolean> = {}
    fields.forEach(field => {
      newTouched[field] = true
      const value = formFactura[field as keyof DatosFacturacion] || ""
      newErrors[field] = validateField(field, value)
    })
    setFormErrors(newErrors)
    setFormTouched(newTouched)
    return !Object.values(newErrors).some(error => error !== "")
  }

  const isFormValid = () => {
    const fields = ["nombreRazonSocial", "identificacion", "telefono", "email", "direccion", "ciudad"]
    return fields.every(field => {
      const value = formFactura[field as keyof DatosFacturacion] || ""
      return validateField(field, value) === ""
    })
  }

  const handleGuardarFacturacion = () => {
    if (validateAllFields()) {
      setDatosFacturacion(formFactura)
      setView("checkout")
    }
  }

  const isProductWithOptions = (categoriaId: string) => categoriaId === "2"

  // ── SUCCESS ──────────────────────────────────────────────
  if (view === "success" && order) {
    return <OrderSuccess order={order} formatPrice={formatPrice} />
  }

  // ── PRODUCT CONFIG ────────────────────────────────────────
  if (view === "product-config" && selectedProduct) {
    return (
      <div className="min-h-dvh bg-background flex flex-col">
        <header className="sticky top-0 z-50 bg-background/95 backdrop-blur-sm border-b border-border">
          <div className="flex items-center gap-4 px-4 py-4 max-w-2xl mx-auto">
            <button
              onClick={() => { setView("menu"); setSelectedProduct(null) }}
              className="w-10 h-10 rounded-full bg-secondary flex items-center justify-center active:scale-95 transition-transform"
            >
              <ArrowLeft className="w-5 h-5" />
            </button>
            <h1 className="text-lg font-bold">Personalizar</h1>
          </div>
        </header>

        <main className="flex-1 overflow-y-auto pb-36">
          <div className="aspect-video w-full max-w-2xl mx-auto">
            <img src={selectedProduct.imagen} alt={selectedProduct.nombre} className="w-full h-full object-cover" />
          </div>
          <div className="px-4 py-5 max-w-2xl mx-auto">
            <h2 className="text-2xl font-bold">{selectedProduct.nombre}</h2>
            <p className="text-muted-foreground mt-2">{selectedProduct.descripcion}</p>
            <p className="text-2xl font-bold mt-4 text-accent">{formatPrice(selectedProduct.precio)}</p>
          </div>

          <div className="px-4 max-w-2xl mx-auto space-y-6">
            {isProductWithOptions(selectedProduct.categoriaId) && (
              <div className="bg-card rounded-2xl border border-border p-4">
                <h3 className="font-semibold mb-1">Termino de la carne</h3>
                <p className="text-sm text-muted-foreground mb-4">Selecciona una opcion (obligatorio)</p>
                <div className="space-y-2">
                  {["Medio", "3/4", "Bien asada"].map((termino) => (
                    <button
                      key={termino}
                      onClick={() => setConfigOptions({ ...configOptions, terminoCarne: termino })}
                      className={`w-full flex items-center justify-between p-4 rounded-xl border-2 transition-all active:scale-[0.98] ${configOptions.terminoCarne === termino ? "border-foreground bg-foreground/5" : "border-border hover:border-muted-foreground/50"}`}
                    >
                      <span className="font-medium">{termino}</span>
                      <div className={`w-5 h-5 rounded-full border-2 flex items-center justify-center transition-colors ${configOptions.terminoCarne === termino ? "border-foreground bg-foreground" : "border-muted-foreground"}`}>
                        {configOptions.terminoCarne === termino && <Check className="w-3 h-3 text-background" />}
                      </div>
                    </button>
                  ))}
                </div>
              </div>
            )}

            <div className="bg-card rounded-2xl border border-border p-4">
              <h3 className="font-semibold mb-1">Observaciones</h3>
              <p className="text-sm text-muted-foreground mb-3">Instrucciones especiales (opcional)</p>
              <textarea
                value={configOptions.observaciones || ""}
                onChange={(e) => setConfigOptions({ ...configOptions, observaciones: e.target.value })}
                placeholder="Ej: sin cebolla, extra salsa..."
                className="w-full h-24 px-4 py-3 rounded-xl border border-border bg-background text-foreground placeholder:text-muted-foreground resize-none focus:outline-none focus:ring-2 focus:ring-foreground/20"
              />
            </div>

            <div className="bg-card rounded-2xl border border-border p-4">
              <h3 className="font-semibold mb-4">Cantidad</h3>
              <div className="flex items-center justify-center gap-6">
                <button onClick={() => setConfigQuantity(Math.max(1, configQuantity - 1))} className="w-12 h-12 rounded-full bg-secondary flex items-center justify-center active:scale-95 transition-transform">
                  <Minus className="w-5 h-5" />
                </button>
                <span className="text-3xl font-bold w-12 text-center">{configQuantity}</span>
                <button onClick={() => setConfigQuantity(configQuantity + 1)} className="w-12 h-12 rounded-full bg-foreground text-background flex items-center justify-center active:scale-95 transition-transform">
                  <Plus className="w-5 h-5" />
                </button>
              </div>
            </div>
          </div>
        </main>

        <div className="fixed bottom-0 left-0 right-0 z-50 bg-background border-t border-border">
          <div className="max-w-2xl mx-auto p-4 pb-6">
            <button
              onClick={handleAddConfiguredItem}
              disabled={isProductWithOptions(selectedProduct.categoriaId) && !configOptions.terminoCarne}
              className="w-full flex items-center justify-between bg-foreground text-background px-6 py-4 rounded-2xl font-semibold text-lg disabled:opacity-50 disabled:cursor-not-allowed active:scale-[0.98] transition-all"
            >
              <span>Agregar al pedido</span>
              <span>{formatPrice(selectedProduct.precio * configQuantity)}</span>
            </button>
          </div>
        </div>
      </div>
    )
  }

  // ── FACTURACION ───────────────────────────────────────────
  if (view === "facturacion") {
    return (
      <div className="min-h-dvh bg-background flex flex-col">
        <header className="sticky top-0 z-50 bg-background/95 backdrop-blur-sm border-b border-border">
          <div className="flex items-center gap-4 px-4 py-4 max-w-2xl mx-auto">
            <button onClick={() => setView("checkout")} className="w-10 h-10 rounded-full bg-secondary flex items-center justify-center active:scale-95 transition-transform">
              <ArrowLeft className="w-5 h-5" />
            </button>
            <h1 className="text-lg font-bold">Datos de Facturacion</h1>
          </div>
        </header>

        <main className="flex-1 overflow-y-auto px-4 py-5 pb-36 max-w-2xl mx-auto w-full">
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium mb-2">Tipo de documento</label>
              <div className="flex gap-2">
                {(["CC", "NIT", "CE"] as const).map((tipo) => (
                  <button key={tipo} onClick={() => handleFieldChange("tipoDocumento", tipo)}
                    className={`flex-1 py-3 rounded-xl font-medium transition-all active:scale-95 ${formFactura.tipoDocumento === tipo ? "bg-foreground text-background" : "bg-secondary text-foreground"}`}>
                    {tipo}
                  </button>
                ))}
              </div>
            </div>

            {[
              { field: "nombreRazonSocial", label: "Nombre o razon social", placeholder: "Nombre completo o empresa", type: "text" },
              { field: "identificacion", label: "Identificacion", placeholder: "Ej: 900123456-7", type: "text" },
              { field: "telefono", label: "Telefono", placeholder: "3001234567", type: "tel" },
              { field: "email", label: "Correo electronico", placeholder: "correo@empresa.com", type: "email" },
              { field: "direccion", label: "Direccion", placeholder: "Calle 10 # 20-30", type: "text" },
              { field: "ciudad", label: "Ciudad", placeholder: "Ej: Villavicencio", type: "text" },
            ].map(({ field, label, placeholder, type }) => (
              <div key={field}>
                <label className="block text-sm font-medium mb-2">{label} <span className="text-destructive">*</span></label>
                <input
                  type={type}
                  value={formFactura[field as keyof DatosFacturacion] || ""}
                  onChange={(e) => handleFieldChange(field as keyof DatosFacturacion, type === "tel" ? e.target.value.replace(/\D/g, "") : e.target.value)}
                  onBlur={() => handleFieldBlur(field)}
                  placeholder={placeholder}
                  className={`w-full px-4 py-3 rounded-xl border bg-background focus:outline-none focus:ring-2 focus:ring-foreground/20 ${formErrors[field] && formTouched[field] ? "border-destructive" : "border-border"}`}
                />
                {formErrors[field] && formTouched[field] && (
                  <p className="text-sm text-destructive mt-1">{formErrors[field]}</p>
                )}
              </div>
            ))}

            <div>
              <label className="block text-sm font-medium mb-2">Direccion adicional (opcional)</label>
              <input
                type="text"
                value={formFactura.direccionAdicional || ""}
                onChange={(e) => handleFieldChange("direccionAdicional", e.target.value)}
                placeholder="Ej: Apto 302, timbre 2 veces"
                className="w-full px-4 py-3 rounded-xl border border-border bg-background focus:outline-none focus:ring-2 focus:ring-foreground/20"
              />
            </div>
          </div>
        </main>

        <div className="fixed bottom-0 left-0 right-0 z-50 bg-background border-t border-border">
          <div className="max-w-2xl mx-auto p-4 pb-6">
            <button
              onClick={handleGuardarFacturacion}
              disabled={!isFormValid()}
              className="w-full py-4 bg-foreground text-background rounded-2xl font-semibold text-lg disabled:opacity-50 disabled:cursor-not-allowed active:scale-[0.98] transition-all"
            >
              Guardar datos
            </button>
          </div>
        </div>
      </div>
    )
  }

  // ── CHECKOUT ──────────────────────────────────────────────
  if (view === "checkout") {
    return (
      <div className="min-h-dvh bg-background flex flex-col">
        <header className="sticky top-0 z-50 bg-background/95 backdrop-blur-sm border-b border-border">
          <div className="flex items-center gap-4 px-4 py-4 max-w-2xl mx-auto">
            <button onClick={() => setView("cart")} className="w-10 h-10 rounded-full bg-secondary flex items-center justify-center active:scale-95 transition-transform">
              <ArrowLeft className="w-5 h-5" />
            </button>
            <h1 className="text-lg font-bold">Confirmar Pedido</h1>
          </div>
        </header>

        <main className="flex-1 overflow-y-auto pb-36">
          <div className="px-4 py-5 max-w-2xl mx-auto space-y-5">

            {/* Resumen */}
            <div className="bg-card rounded-2xl border border-border overflow-hidden">
              <div className="p-4 border-b border-border">
                <h3 className="font-semibold flex items-center gap-2">
                  <ShoppingBag className="w-5 h-5 shrink-0" />
                  <span>Resumen del pedido</span>
                </h3>
              </div>
              <div className="divide-y divide-border">
                {items.map((item, idx) => (
                  <div key={`${item.producto.id}-${idx}`} className="p-4">
                    <div className="flex justify-between items-start gap-3">
                      <div className="flex-1 min-w-0">
                        <p className="font-medium text-sm truncate">{item.producto.nombre}</p>
                        {item.opciones?.terminoCarne && <p className="text-xs text-muted-foreground">Termino: {item.opciones.terminoCarne}</p>}
                        <p className="text-xs text-muted-foreground">Cantidad: {item.cantidad}</p>
                      </div>
                      <p className="font-semibold text-sm shrink-0">{formatPrice(item.producto.precio * item.cantidad)}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Codigo descuento */}
            <div className="bg-card rounded-2xl border border-border overflow-hidden">
              <div className="p-4 border-b border-border">
                <h3 className="font-semibold flex items-center gap-2">
                  <Tag className="w-5 h-5 shrink-0" />
                  <span>Codigo de descuento</span>
                </h3>
              </div>
              <div className="p-4">
                {codigoDescuento ? (
                  <div className="flex items-center justify-between p-3 bg-success/10 rounded-xl">
                    <div className="flex items-center gap-2 min-w-0">
                      <Check className="w-5 h-5 text-success shrink-0" />
                      <span className="font-medium truncate">{codigoDescuento}</span>
                    </div>
                    <span className="text-success font-semibold shrink-0 ml-2">-{(descuentoAplicado * 100).toFixed(0)}%</span>
                  </div>
                ) : (
                  <div className="space-y-2">
                    <div className="flex gap-2">
                      <input
                        type="text"
                        value={codigoInput}
                        onChange={(e) => { setCodigoInput(e.target.value); setCodigoError(false) }}
                        placeholder="CODIGO"
                        className={`flex-1 min-w-0 px-4 py-3 rounded-xl border bg-background focus:outline-none focus:ring-2 focus:ring-foreground/20 uppercase text-sm ${codigoError ? "border-destructive" : "border-border"}`}
                      />
                      <button onClick={handleAplicarCodigo} className="px-4 py-3 bg-secondary text-foreground rounded-xl font-medium text-sm active:scale-95 transition-transform shrink-0">
                        Aplicar
                      </button>
                    </div>
                    {codigoError && <p className="text-sm text-destructive">Codigo invalido</p>}
                  </div>
                )}
              </div>
            </div>

            {/* Factura */}
            <div className="bg-card rounded-2xl border border-border p-4">
              <h3 className="font-semibold mb-3 flex items-center gap-2">
                <FileText className="w-5 h-5" />
                Factura electronica
              </h3>
              <div className="space-y-2">
                <button
                  onClick={() => { setRequiereFactura(false); setDatosFacturacion(null as any) }}
                  className={`w-full flex items-center justify-between p-4 rounded-xl border-2 transition-all active:scale-[0.98] ${!requiereFactura ? "border-foreground bg-foreground/5" : "border-border"}`}
                >
                  <div className="text-left">
                    <p className="font-medium">Sin factura</p>
                    <p className="text-sm text-muted-foreground">Continuar sin factura electronica</p>
                  </div>
                  <div className={`w-5 h-5 rounded-full border-2 flex items-center justify-center ${!requiereFactura ? "border-foreground bg-foreground" : "border-muted-foreground"}`}>
                    {!requiereFactura && <Check className="w-3 h-3 text-background" />}
                  </div>
                </button>
                <button
                  onClick={() => { setRequiereFactura(true); if (!datosFacturacion) setView("facturacion") }}
                  className={`w-full flex items-center justify-between p-4 rounded-xl border-2 transition-all active:scale-[0.98] ${requiereFactura ? "border-foreground bg-foreground/5" : "border-border"}`}
                >
                  <div className="text-left">
                    <p className="font-medium">Con factura electronica</p>
                    <p className="text-sm text-muted-foreground">Requiero facturar a nombre de persona o empresa</p>
                  </div>
                  <div className={`w-5 h-5 rounded-full border-2 flex items-center justify-center ${requiereFactura ? "border-foreground bg-foreground" : "border-muted-foreground"}`}>
                    {requiereFactura && <Check className="w-3 h-3 text-background" />}
                  </div>
                </button>
              </div>
              {requiereFactura && datosFacturacion && (
                <button onClick={() => setView("facturacion")} className="mt-3 w-full flex items-center justify-between p-3 bg-secondary rounded-xl">
                  <div className="text-left">
                    <p className="text-sm font-medium">{datosFacturacion.nombreRazonSocial}</p>
                    <p className="text-xs text-muted-foreground">{datosFacturacion.tipoDocumento}: {datosFacturacion.identificacion}</p>
                  </div>
                  <span className="text-sm text-muted-foreground">Editar</span>
                </button>
              )}
            </div>

            {/* Metodo de pago */}
            <div className="bg-card rounded-2xl border border-border p-4">
              <h3 className="font-semibold mb-3">Metodo de pago</h3>
              <div className="grid grid-cols-2 gap-2">
                <button
                  onClick={() => setMetodoPago("efectivo")}
                  className={`flex flex-col items-center gap-2 p-4 rounded-xl border-2 transition-all active:scale-95 ${metodoPago === "efectivo" ? "border-foreground bg-foreground/5" : "border-border"}`}
                >
                  <Banknote className="w-6 h-6" />
                  <span className="font-medium">Efectivo</span>
                </button>
                <button
                  onClick={() => setMetodoPago("datafono")}
                  className={`flex flex-col items-center gap-2 p-4 rounded-xl border-2 transition-all active:scale-95 ${metodoPago === "datafono" ? "border-foreground bg-foreground/5" : "border-border"}`}
                >
                  <CreditCard className="w-6 h-6" />
                  <span className="font-medium">Datafono</span>
                </button>
              </div>
            </div>

            {/* Total */}
            <div className="bg-foreground text-background rounded-2xl p-4">
              <div className="space-y-2">
                <div className="flex justify-between text-background/70">
                  <span>Subtotal</span>
                  <span>{formatPrice(getSubtotal())}</span>
                </div>
                <div className="flex justify-between text-background/70">
                  <span>Domicilio {zonaNombre ? `(${zonaNombre})` : ""}</span>
                  <span>{formatPrice(domicilioPrecio)}</span>
                </div>
                {descuentoAplicado > 0 && (
                  <div className="flex justify-between text-success">
                    <span>Descuento ({(descuentoAplicado * 100).toFixed(0)}%)</span>
                    <span>-{formatPrice(getDescuento())}</span>
                  </div>
                )}
                <div className="flex justify-between text-xl font-bold pt-2 border-t border-background/20">
                  <span>Total</span>
                  <span>{formatPrice(totalConDomicilio)}</span>
                </div>
              </div>
            </div>

          </div>
        </main>

        <div className="fixed bottom-0 left-0 right-0 z-50 bg-background border-t border-border">
          <div className="max-w-2xl mx-auto p-4 pb-6">
            <button
              onClick={handleConfirmOrder}
              disabled={!metodoPago || (requiereFactura && !datosFacturacion)}
              className="w-full flex flex-col items-center justify-center gap-1 bg-foreground text-background px-6 py-4 rounded-2xl font-semibold disabled:opacity-50 disabled:cursor-not-allowed active:scale-[0.98] transition-all"
            >
              <span className="text-lg">Confirmar pedido</span>
              <span className="text-2xl font-bold">{formatPrice(totalConDomicilio)}</span>
            </button>
          </div>
        </div>
      </div>
    )
  }

  // ── CART ──────────────────────────────────────────────────
  if (view === "cart") {
    return (
      <div className="min-h-dvh bg-background flex flex-col">
        <header className="sticky top-0 z-50 bg-background/95 backdrop-blur-sm border-b border-border">
          <div className="flex items-center gap-4 px-4 py-4 max-w-2xl mx-auto">
            <button onClick={() => setView("menu")} className="w-10 h-10 rounded-full bg-secondary flex items-center justify-center active:scale-95 transition-transform">
              <ArrowLeft className="w-5 h-5" />
            </button>
            <h1 className="text-lg font-bold">Tu Pedido</h1>
          </div>
        </header>

        <main className="flex-1 overflow-y-auto pb-36">
          <div className="px-4 py-5 max-w-2xl mx-auto">
            {items.length === 0 ? (
              <div className="text-center py-12">
                <ShoppingBag className="w-16 h-16 text-muted-foreground mx-auto mb-4" />
                <p className="text-muted-foreground">Tu pedido esta vacio</p>
              </div>
            ) : (
              <div className="space-y-3">
                {items.map((item, idx) => (
                  <div key={`${item.producto.id}-${idx}`} className="bg-card rounded-2xl border border-border overflow-hidden">
                    <div className="flex gap-3 p-3">
                      <div className="w-16 h-16 rounded-xl overflow-hidden shrink-0">
                        <img src={item.producto.imagen} alt={item.producto.nombre} className="w-full h-full object-cover" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <h4 className="font-semibold text-sm truncate">{item.producto.nombre}</h4>
                        {item.opciones?.terminoCarne && <p className="text-xs text-muted-foreground">Termino: {item.opciones.terminoCarne}</p>}
                        {item.opciones?.observaciones && <p className="text-xs text-muted-foreground truncate">{item.opciones.observaciones}</p>}
                        <p className="font-bold text-base mt-1">{formatPrice(item.producto.precio * item.cantidad)}</p>
                      </div>
                    </div>
                    <div className="px-3 pb-3">
                      <div className="flex items-center justify-between bg-secondary rounded-xl p-1">
                        <button onClick={() => updateQuantity(item.producto.id, item.cantidad - 1)} className="w-10 h-10 rounded-lg bg-background flex items-center justify-center active:scale-95 transition-transform">
                          <Minus className="w-4 h-4" />
                        </button>
                        <span className="text-lg font-bold">{item.cantidad}</span>
                        <button onClick={() => updateQuantity(item.producto.id, item.cantidad + 1)} className="w-10 h-10 rounded-lg bg-foreground text-background flex items-center justify-center active:scale-95 transition-transform">
                          <Plus className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </main>

        {items.length > 0 && (
          <div className="fixed bottom-0 left-0 right-0 z-50 bg-background border-t border-border">
            <div className="max-w-2xl mx-auto p-4 pb-6 space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-muted-foreground">Total</span>
                <span className="text-2xl font-bold">{formatPrice(totalConDomicilio)}</span>
              </div>
              <button
                onClick={() => setView("checkout")}
                className="w-full py-4 bg-foreground text-background rounded-2xl font-semibold text-lg active:scale-[0.98] transition-all"
              >
                Continuar con el Pedido
              </button>
            </div>
          </div>
        )}
      </div>
    )
  }

  // ── MENU (default) ────────────────────────────────────────
  return (
    <div className="min-h-dvh bg-background pb-28">
      <header className="sticky top-0 z-50 bg-background/95 backdrop-blur-sm border-b border-border">
        <div className="flex items-center gap-4 px-4 py-4 max-w-2xl mx-auto">
          <Link
            href="/domicilios"
            className="w-10 h-10 rounded-full bg-secondary flex items-center justify-center active:scale-95 transition-transform"
          >
            <ArrowLeft className="w-5 h-5" />
          </Link>
          <div className="flex-1 min-w-0">
            <h1 className="text-lg font-bold">Danva Food</h1>
            {zonaNombre && (
              <p className="text-sm text-muted-foreground flex items-center gap-1">
                <MapPin className="w-3.5 h-3.5 shrink-0" />
                {zonaNombre}
              </p>
            )}
          </div>
        </div>
      </header>

      {/* Categories */}
      <div className="sticky top-[73px] z-40 bg-background border-b border-border overflow-hidden">
        <div className="max-w-2xl mx-auto">
          <div className="overflow-x-auto scrollbar-hide">
            <div className="flex gap-2 px-4 py-3 w-max">
              {categorias.map((cat) => (
                <button
                  key={cat.id}
                  onClick={() => setActiveCategory(cat.id)}
                  className={`px-4 py-2.5 rounded-full text-sm font-medium whitespace-nowrap transition-all flex items-center gap-2 active:scale-95 shrink-0 ${activeCategory === cat.id ? "bg-foreground text-background" : "bg-secondary text-foreground"}`}
                >
                  {cat.id === "1" && <Flame className="w-4 h-4" />}
                  {cat.nombre}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Products */}
      <main className="px-4 py-4 max-w-2xl mx-auto">
        <div className="space-y-3">
          {filteredProducts.map((producto) => {
            const quantity = getItemQuantity(producto.id)
            const isAdded = addedProduct === producto.id
            const hasOptions = isProductWithOptions(producto.categoriaId)

            return (
              <div key={producto.id} className="bg-card rounded-2xl border border-border overflow-hidden">
                <div className="flex gap-3 p-3">
                  <button onClick={() => handleProductClick(producto)} className="w-20 h-20 rounded-xl overflow-hidden shrink-0 relative active:scale-95 transition-transform">
                    <img src={producto.imagen} alt={producto.nombre} className="w-full h-full object-cover" />
                    {producto.popular && (
                      <div className="absolute top-1 left-1 px-1.5 py-0.5 bg-accent text-accent-foreground rounded text-[10px] font-semibold">Top</div>
                    )}
                  </button>
                  <div className="flex-1 min-w-0 flex flex-col">
                    <button onClick={() => handleProductClick(producto)} className="text-left">
                      <h3 className="font-semibold text-sm leading-tight truncate">{producto.nombre}</h3>
                      <p className="text-muted-foreground text-xs mt-0.5 line-clamp-2 leading-relaxed">{producto.descripcion}</p>
                    </button>
                    <p className="font-bold text-base mt-auto pt-1">{formatPrice(producto.precio)}</p>
                  </div>
                </div>

                <div className="px-3 pb-3">
                  {hasOptions ? (
                    <button
                      onClick={() => handleProductClick(producto)}
                      className="w-full py-2.5 rounded-xl font-semibold text-sm bg-foreground text-background active:scale-[0.98] transition-all flex items-center justify-center gap-1"
                    >
                      Personalizar <ChevronRight className="w-4 h-4" />
                    </button>
                  ) : quantity === 0 ? (
                    <button
                      onClick={() => handleQuickAdd(producto)}
                      className={`w-full py-2.5 rounded-xl font-semibold text-sm transition-all active:scale-[0.98] flex items-center justify-center gap-2 ${isAdded ? "bg-success text-success-foreground" : "bg-foreground text-background"}`}
                    >
                      {isAdded ? <><Check className="w-4 h-4" />Agregado</> : <><Plus className="w-4 h-4" />Agregar</>}
                    </button>
                  ) : (
                    <div className="flex items-center justify-between bg-secondary rounded-xl p-1">
                      <button onClick={() => updateQuantity(producto.id, quantity - 1)} className="w-10 h-10 rounded-lg bg-background flex items-center justify-center active:scale-95 transition-transform">
                        <Minus className="w-4 h-4" />
                      </button>
                      <span className="text-lg font-bold">{quantity}</span>
                      <button onClick={() => handleQuickAdd(producto)} className="w-10 h-10 rounded-lg bg-foreground text-background flex items-center justify-center active:scale-95 transition-transform">
                        <Plus className="w-4 h-4" />
                      </button>
                    </div>
                  )}
                </div>
              </div>
            )
          })}
        </div>

        {filteredProducts.length === 0 && (
          <div className="text-center py-12">
            <p className="text-muted-foreground">No hay productos en esta categoria</p>
          </div>
        )}
      </main>

      {/* Cart bar */}
      {getTotalItems() > 0 && (
        <div className="fixed bottom-0 left-0 right-0 z-50 bg-background border-t border-border">
          <div className="max-w-2xl mx-auto p-4 pb-6">
            <button
              onClick={() => setView("cart")}
              className="w-full flex items-center justify-between bg-foreground text-background px-5 py-4 rounded-2xl font-semibold active:scale-[0.98] transition-all"
            >
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-full bg-background/20 flex items-center justify-center text-sm font-bold">
                  {getTotalItems()}
                </div>
                <span>Sub-total</span>
              </div>
              <span className="text-lg">{formatPrice(getTotal())}</span>
            </button>
          </div>
        </div>
      )}
    </div>
  )
}