"use client"

import { ArrowLeft, Clock, MapPin, Minus, Plus, ShoppingBag, X, Check, Flame, ChevronRight, Tag, FileText, CreditCard, Banknote } from "lucide-react"
import Link from "next/link"
import { useState, useEffect } from "react"
import { sedes, categorias, productos, formatPrice, type Sede, type Producto } from "@/lib/data"
import { useCartStore, type CartItemOptions, type DatosFacturacion } from "@/lib/cart-store"
import OrderSuccess from "./order-success";

interface OrderPageProps {
  sedeId: string
}

type ViewState = "menu" | "cart" | "product-config" | "checkout" | "facturacion"

export function OrderPage({ sedeId }: OrderPageProps) {
  const [activeCategory, setActiveCategory] = useState("1")
  const [view, setView] = useState<"menu" | "cart" | "success">("menu")
  const [selectedProduct, setSelectedProduct] = useState<Producto | null>(null)
  const [configOptions, setConfigOptions] = useState<CartItemOptions>({})
  const [configQuantity, setConfigQuantity] = useState(1)
  const [addedProduct, setAddedProduct] = useState<string | null>(null)
  const [codigoInput, setCodigoInput] = useState("")
  const [codigoError, setCodigoError] = useState(false)
  const [codigoExito, setCodigoExito] = useState(false)
  const [order, setOrder] = useState<any>(null);

  const handleConfirmOrder = () => {
  const orderId = Math.random().toString(16).slice(2, 10).toUpperCase();

  const newOrder = {
    id: orderId,
    items: items,
    total: getTotal(),
  };

  setOrder(newOrder);
  setView("success");

};


  const {
    items, addItem, removeItem, updateQuantity,
    getSubtotal, getDescuento, getTotal, getTotalItems, setSede,
    aplicarDescuento, codigoDescuento, descuentoAplicado,
    requiereFactura, setRequiereFactura,
    datosFacturacion, setDatosFacturacion,
    metodoPago, setMetodoPago
  } = useCartStore()

  const sede = sedes.find(s => s.id === sedeId) as Sede

  useEffect(() => {
    setSede(sedeId)
  }, [sedeId, setSede])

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
      if (exito) {
        setCodigoExito(true)
      } else {
        setCodigoError(true)
      }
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
      case "nombreRazonSocial":
        return value.trim() ? "" : "Este campo es obligatorio"
      case "identificacion":
        return value.trim() ? "" : "Este campo es obligatorio"
      case "telefono":
        if (!value.trim()) return "Este campo es obligatorio"
        if (!/^\d{7,10}$/.test(value.replace(/\s/g, ""))) return "Ingresa un telefono valido (7-10 digitos)"
        return ""
      case "email":
        if (!value.trim()) return "Este campo es obligatorio"
        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)) return "Ingresa un correo valido"
        return ""
      case "direccion":
        return value.trim() ? "" : "Este campo es obligatorio"
      case "ciudad":
        return value.trim() ? "" : "Este campo es obligatorio"
      default:
        return ""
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

  const isProductWithOptions = (categoriaId: string) => {
    return categoriaId === "2" // Hamburguesas necesitan termino de carne
  }

  if (!sede) {
    return (
      <div className="min-h-dvh bg-background flex items-center justify-center p-4">
        <p className="text-muted-foreground">Sede no encontrada</p>
      </div>
    )
  }

  // Product Configuration View
  if (view === "product-config" && selectedProduct) {
    return (
      <div className="min-h-dvh bg-background flex flex-col">
        {/* Header */}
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
          {/* Product Image */}
          <div className="aspect-video w-full max-w-2xl mx-auto">
            <img
              src={selectedProduct.imagen}
              alt={selectedProduct.nombre}
              className="w-full h-full object-cover"
            />
          </div>

          {/* Product Info */}
          <div className="px-4 py-5 max-w-2xl mx-auto">
            <h2 className="text-2xl font-bold">{selectedProduct.nombre}</h2>
            <p className="text-muted-foreground mt-2">{selectedProduct.descripcion}</p>
            <p className="text-2xl font-bold mt-4 text-accent">{formatPrice(selectedProduct.precio)}</p>
          </div>

          {/* Options */}
          <div className="px-4 max-w-2xl mx-auto space-y-6">
            {/* Termino de Carne - Solo para hamburguesas */}
            {isProductWithOptions(selectedProduct.categoriaId) && (
              <div className="bg-card rounded-2xl border border-border p-4">
                <h3 className="font-semibold mb-1">Termino de la carne</h3>
                <p className="text-sm text-muted-foreground mb-4">Selecciona una opcion (obligatorio)</p>
                <div className="space-y-2">
                  {["Medio", "3/4", "Bien asada"].map((termino) => (
                    <button
                      key={termino}
                      onClick={() => setConfigOptions({ ...configOptions, terminoCarne: termino })}
                      className={`w-full flex items-center justify-between p-4 rounded-xl border-2 transition-all active:scale-[0.98] ${configOptions.terminoCarne === termino
                        ? "border-foreground bg-foreground/5"
                        : "border-border hover:border-muted-foreground/50"
                        }`}
                    >
                      <span className="font-medium">{termino}</span>
                      <div className={`w-5 h-5 rounded-full border-2 flex items-center justify-center transition-colors ${configOptions.terminoCarne === termino
                        ? "border-foreground bg-foreground"
                        : "border-muted-foreground"
                        }`}>
                        {configOptions.terminoCarne === termino && (
                          <Check className="w-3 h-3 text-background" />
                        )}
                      </div>
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Observaciones */}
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

            {/* Cantidad */}
            <div className="bg-card rounded-2xl border border-border p-4">
              <h3 className="font-semibold mb-4">Cantidad</h3>
              <div className="flex items-center justify-center gap-6">
                <button
                  onClick={() => setConfigQuantity(Math.max(1, configQuantity - 1))}
                  className="w-12 h-12 rounded-full bg-secondary flex items-center justify-center active:scale-95 transition-transform"
                >
                  <Minus className="w-5 h-5" />
                </button>
                <span className="text-3xl font-bold w-12 text-center">{configQuantity}</span>
                <button
                  onClick={() => setConfigQuantity(configQuantity + 1)}
                  className="w-12 h-12 rounded-full bg-foreground text-background flex items-center justify-center active:scale-95 transition-transform"
                >
                  <Plus className="w-5 h-5" />
                </button>
              </div>
            </div>
          </div>
        </main>

        {/* Fixed Add Button */}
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

  // Facturacion Form View
  if (view === "facturacion") {
    return (
      <div className="min-h-dvh bg-background flex flex-col">
        <header className="sticky top-0 z-50 bg-background/95 backdrop-blur-sm border-b border-border">
          <div className="flex items-center gap-4 px-4 py-4 max-w-2xl mx-auto">
            <button
              onClick={() => setView("checkout")}
              className="w-10 h-10 rounded-full bg-secondary flex items-center justify-center active:scale-95 transition-transform"
            >
              <ArrowLeft className="w-5 h-5" />
            </button>
            <h1 className="text-lg font-bold">Datos de Facturacion</h1>
          </div>
        </header>

        <main className="flex-1 overflow-y-auto px-4 py-5 pb-36 max-w-2xl mx-auto w-full">
          <div className="space-y-4">
            {/* Tipo Documento */}
            <div>
              <label className="block text-sm font-medium mb-2">Tipo de documento</label>
              <div className="flex gap-2">
                {(["CC", "NIT", "CE"] as const).map((tipo) => (
                  <button
                    key={tipo}
                    onClick={() => handleFieldChange("tipoDocumento", tipo)}
                    className={`flex-1 py-3 rounded-xl font-medium transition-all active:scale-95 ${formFactura.tipoDocumento === tipo
                      ? "bg-foreground text-background"
                      : "bg-secondary text-foreground"
                      }`}
                  >
                    {tipo}
                  </button>
                ))}
              </div>
            </div>

            {/* Nombre */}
            <div>
              <label className="block text-sm font-medium mb-2">Nombre o razon social <span className="text-destructive">*</span></label>
              <input
                type="text"
                value={formFactura.nombreRazonSocial}
                onChange={(e) => handleFieldChange("nombreRazonSocial", e.target.value)}
                onBlur={() => handleFieldBlur("nombreRazonSocial")}
                placeholder="Nombre completo o empresa"
                className={`w-full px-4 py-3 rounded-xl border bg-background focus:outline-none focus:ring-2 focus:ring-foreground/20 ${formErrors.nombreRazonSocial && formTouched.nombreRazonSocial ? "border-destructive" : "border-border"
                  }`}
              />
              {formErrors.nombreRazonSocial && formTouched.nombreRazonSocial && (
                <p className="text-sm text-destructive mt-1">{formErrors.nombreRazonSocial}</p>
              )}
            </div>

            {/* Identificacion */}
            <div>
              <label className="block text-sm font-medium mb-2">Identificacion <span className="text-destructive">*</span></label>
              <input
                type="text"
                value={formFactura.identificacion}
                onChange={(e) => handleFieldChange("identificacion", e.target.value)}
                onBlur={() => handleFieldBlur("identificacion")}
                placeholder="Ej: 900123456-7"
                className={`w-full px-4 py-3 rounded-xl border bg-background focus:outline-none focus:ring-2 focus:ring-foreground/20 ${formErrors.identificacion && formTouched.identificacion ? "border-destructive" : "border-border"
                  }`}
              />
              {formErrors.identificacion && formTouched.identificacion && (
                <p className="text-sm text-destructive mt-1">{formErrors.identificacion}</p>
              )}
            </div>

            {/* Telefono */}
            <div>
              <label className="block text-sm font-medium mb-2">Telefono <span className="text-destructive">*</span></label>
              <input
                type="tel"
                value={formFactura.telefono}
                onChange={(e) => handleFieldChange("telefono", e.target.value.replace(/\D/g, ""))}
                onBlur={() => handleFieldBlur("telefono")}
                placeholder="3001234567"
                className={`w-full px-4 py-3 rounded-xl border bg-background focus:outline-none focus:ring-2 focus:ring-foreground/20 ${formErrors.telefono && formTouched.telefono ? "border-destructive" : "border-border"
                  }`}
              />
              {formErrors.telefono && formTouched.telefono && (
                <p className="text-sm text-destructive mt-1">{formErrors.telefono}</p>
              )}
            </div>

            {/* Email */}
            <div>
              <label className="block text-sm font-medium mb-2">Correo electronico <span className="text-destructive">*</span></label>
              <input
                type="email"
                value={formFactura.email}
                onChange={(e) => handleFieldChange("email", e.target.value)}
                onBlur={() => handleFieldBlur("email")}
                placeholder="correo@empresa.com"
                className={`w-full px-4 py-3 rounded-xl border bg-background focus:outline-none focus:ring-2 focus:ring-foreground/20 ${formErrors.email && formTouched.email ? "border-destructive" : "border-border"
                  }`}
              />
              {formErrors.email && formTouched.email && (
                <p className="text-sm text-destructive mt-1">{formErrors.email}</p>
              )}
            </div>

            {/* Direccion */}
            <div>
              <label className="block text-sm font-medium mb-2">Direccion <span className="text-destructive">*</span></label>
              <input
                type="text"
                value={formFactura.direccion}
                onChange={(e) => handleFieldChange("direccion", e.target.value)}
                onBlur={() => handleFieldBlur("direccion")}
                placeholder="Calle 10 # 20-30"
                className={`w-full px-4 py-3 rounded-xl border bg-background focus:outline-none focus:ring-2 focus:ring-foreground/20 ${formErrors.direccion && formTouched.direccion ? "border-destructive" : "border-border"
                  }`}
              />
              {formErrors.direccion && formTouched.direccion && (
                <p className="text-sm text-destructive mt-1">{formErrors.direccion}</p>
              )}
            </div>

            {/* Ciudad */}
            <div>
              <label className="block text-sm font-medium mb-2">Ciudad <span className="text-destructive">*</span></label>
              <input
                type="text"
                value={formFactura.ciudad}
                onChange={(e) => handleFieldChange("ciudad", e.target.value)}
                onBlur={() => handleFieldBlur("ciudad")}
                placeholder="Ej: Bogota"
                className={`w-full px-4 py-3 rounded-xl border bg-background focus:outline-none focus:ring-2 focus:ring-foreground/20 ${formErrors.ciudad && formTouched.ciudad ? "border-destructive" : "border-border"
                  }`}
              />
              {formErrors.ciudad && formTouched.ciudad && (
                <p className="text-sm text-destructive mt-1">{formErrors.ciudad}</p>
              )}
            </div>

            {/* Direccion Adicional */}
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

        {/* Save Button */}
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

  // Checkout View
  if (view === "checkout") {
    return (
      <div className="min-h-dvh bg-background flex flex-col">
        <header className="sticky top-0 z-50 bg-background/95 backdrop-blur-sm border-b border-border">
          <div className="flex items-center gap-4 px-4 py-4 max-w-2xl mx-auto">
            <button
              onClick={() => setView("cart")}
              className="w-10 h-10 rounded-full bg-secondary flex items-center justify-center active:scale-95 transition-transform"
            >
              <ArrowLeft className="w-5 h-5" />
            </button>
            <h1 className="text-lg font-bold">Confirmar Pedido</h1>
          </div>
        </header>

        <main className="flex-1 overflow-y-auto pb-36">
          <div className="px-4 py-5 max-w-2xl mx-auto space-y-5">
            {/* Resumen del pedido */}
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
                        {item.opciones?.terminoCarne && (
                          <p className="text-xs text-muted-foreground">Termino: {item.opciones.terminoCarne}</p>
                        )}
                        <p className="text-xs text-muted-foreground">Cantidad: {item.cantidad}</p>
                      </div>
                      <p className="font-semibold text-sm shrink-0">{formatPrice(item.producto.precio * item.cantidad)}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Codigo de descuento */}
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
                        className={`flex-1 min-w-0 px-4 py-3 rounded-xl border bg-background focus:outline-none focus:ring-2 focus:ring-foreground/20 uppercase text-sm ${codigoError ? "border-destructive" : "border-border"
                          }`}
                      />
                      <button
                        onClick={handleAplicarCodigo}
                        className="px-4 py-3 bg-secondary text-foreground rounded-xl font-medium text-sm active:scale-95 transition-transform shrink-0"
                      >
                        Aplicar
                      </button>
                    </div>
                    {codigoError && (
                      <p className="text-sm text-destructive">Codigo invalido</p>
                    )}
                  </div>
                )}
              </div>
            </div>

            {/* Factura Electronica */}
            <div className="bg-card rounded-2xl border border-border p-4">
              <h3 className="font-semibold mb-3 flex items-center gap-2">
                <FileText className="w-5 h-5" />
                Factura electronica
              </h3>
              <div className="space-y-2">
                <button
                  onClick={() => { setRequiereFactura(false); setDatosFacturacion(null as any) }}
                  className={`w-full flex items-center justify-between p-4 rounded-xl border-2 transition-all active:scale-[0.98] ${!requiereFactura
                    ? "border-foreground bg-foreground/5"
                    : "border-border"
                    }`}
                >
                  <div className="text-left">
                    <p className="font-medium">Sin factura</p>
                    <p className="text-sm text-muted-foreground">Continuar sin factura electronica</p>
                  </div>
                  <div className={`w-5 h-5 rounded-full border-2 flex items-center justify-center ${!requiereFactura ? "border-foreground bg-foreground" : "border-muted-foreground"
                    }`}>
                    {!requiereFactura && <Check className="w-3 h-3 text-background" />}
                  </div>
                </button>
                <button
                  onClick={() => { setRequiereFactura(true); if (!datosFacturacion) setView("facturacion") }}
                  className={`w-full flex items-center justify-between p-4 rounded-xl border-2 transition-all active:scale-[0.98] ${requiereFactura
                    ? "border-foreground bg-foreground/5"
                    : "border-border"
                    }`}
                >
                  <div className="text-left">
                    <p className="font-medium">Con factura electronica</p>
                    <p className="text-sm text-muted-foreground">Requiero facturar a nombre de persona o empresa</p>
                  </div>
                  <div className={`w-5 h-5 rounded-full border-2 flex items-center justify-center ${requiereFactura ? "border-foreground bg-foreground" : "border-muted-foreground"
                    }`}>
                    {requiereFactura && <Check className="w-3 h-3 text-background" />}
                  </div>
                </button>
              </div>
              {requiereFactura && datosFacturacion && (
                <button
                  onClick={() => setView("facturacion")}
                  className="mt-3 w-full flex items-center justify-between p-3 bg-secondary rounded-xl"
                >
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
                  className={`flex flex-col items-center gap-2 p-4 rounded-xl border-2 transition-all active:scale-95 ${metodoPago === "efectivo"
                    ? "border-foreground bg-foreground/5"
                    : "border-border"
                    }`}
                >
                  <Banknote className="w-6 h-6" />
                  <span className="font-medium">Efectivo</span>
                </button>
                <button
                  onClick={() => setMetodoPago("datafono")}
                  className={`flex flex-col items-center gap-2 p-4 rounded-xl border-2 transition-all active:scale-95 ${metodoPago === "datafono"
                    ? "border-foreground bg-foreground/5"
                    : "border-border"
                    }`}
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
                {descuentoAplicado > 0 && (
                  <div className="flex justify-between text-success">
                    <span>Descuento ({(descuentoAplicado * 100).toFixed(0)}%)</span>
                    <span>-{formatPrice(getDescuento())}</span>
                  </div>
                )}
                <div className="flex justify-between text-xl font-bold pt-2 border-t border-background/20">
                  <span>Total</span>
                  <span>{formatPrice(getTotal())}</span>
                </div>
              </div>
            </div>
          </div>
        </main>

        {/* Confirm Button */}
        <div className="fixed bottom-0 left-0 right-0 z-50 bg-background border-t border-border">
          <div className="max-w-2xl mx-auto p-4 pb-6">
            <button
  onClick={handleConfirmOrder}
  disabled={!metodoPago || (requiereFactura && !datosFacturacion)}
  className="w-full flex flex-col items-center justify-center gap-1 bg-foreground text-background px-6 py-4 rounded-2xl font-semibold disabled:opacity-50 disabled:cursor-not-allowed active:scale-[0.98] transition-all"
>
  <span className="text-lg">Confirmar pedido</span>
  <span className="text-2xl font-bold">{formatPrice(getTotal())}</span>
</button>

          </div>
        </div>
      </div>
    )
  }

  // Success View
if (view === "success" && order) {
  return <OrderSuccess order={order} formatPrice={formatPrice} />;
}

  // Cart View
  if (view === "cart") {
    return (
      <div className="min-h-dvh bg-background flex flex-col">
        <header className="sticky top-0 z-50 bg-background/95 backdrop-blur-sm border-b border-border">
          <div className="flex items-center gap-4 px-4 py-4 max-w-2xl mx-auto">
            <button
              onClick={() => setView("menu")}
              className="w-10 h-10 rounded-full bg-secondary flex items-center justify-center active:scale-95 transition-transform"
            >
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
                        <img
                          src={item.producto.imagen}
                          alt={item.producto.nombre}
                          className="w-full h-full object-cover"
                        />
                      </div>
                      <div className="flex-1 min-w-0">
                        <h4 className="font-semibold text-sm truncate">{item.producto.nombre}</h4>
                        {item.opciones?.terminoCarne && (
                          <p className="text-xs text-muted-foreground">Termino: {item.opciones.terminoCarne}</p>
                        )}
                        {item.opciones?.observaciones && (
                          <p className="text-xs text-muted-foreground truncate">{item.opciones.observaciones}</p>
                        )}
                        <p className="font-bold text-base mt-1">{formatPrice(item.producto.precio * item.cantidad)}</p>
                      </div>
                    </div>
                    <div className="px-3 pb-3">
                      <div className="flex items-center justify-between bg-secondary rounded-xl p-1">
                        <button
                          onClick={() => updateQuantity(item.producto.id, item.cantidad - 1)}
                          className="w-10 h-10 rounded-lg bg-background flex items-center justify-center active:scale-95 transition-transform"
                        >
                          <Minus className="w-4 h-4" />
                        </button>
                        <span className="text-lg font-bold">{item.cantidad}</span>
                        <button
                          onClick={() => updateQuantity(item.producto.id, item.cantidad + 1)}
                          className="w-10 h-10 rounded-lg bg-foreground text-background flex items-center justify-center active:scale-95 transition-transform"
                        >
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
                <span className="text-2xl font-bold">{formatPrice(getTotal())}</span>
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

  // Menu View (Default)
  return (
    <div className="min-h-dvh bg-background pb-28">
      {/* Header */}
      <header className="sticky top-0 z-50 bg-background/95 backdrop-blur-sm border-b border-border">
        <div className="flex items-center gap-4 px-4 py-4 max-w-2xl mx-auto">
          <Link
            href="/domicilios"
            className="w-10 h-10 rounded-full bg-secondary flex items-center justify-center active:scale-95 transition-transform"
          >
            <ArrowLeft className="w-5 h-5" />
          </Link>
          <div className="flex-1 min-w-0">
            <h1 className="text-lg font-bold truncate">{sede.nombre}</h1>
            <div className="flex items-center gap-3 text-sm">
              <span className={`flex items-center gap-1 ${sede.abierto ? "text-success" : "text-muted-foreground"}`}>
                <span className={`w-1.5 h-1.5 rounded-full ${sede.abierto ? "bg-success" : "bg-muted-foreground"}`} />
                {sede.abierto ? "Abierto" : "Cerrado"}
              </span>
              <span className="text-muted-foreground flex items-center gap-1">
                <Clock className="w-3.5 h-3.5" />
                {sede.tiempoEstimado}
              </span>
            </div>
          </div>
        </div>
      </header>

      {/* Sede Info Card */}
      <div className="px-4 py-4 max-w-2xl mx-auto">
        <div className="relative h-32 rounded-2xl overflow-hidden">
          <img
            src={sede.imagen}
            alt={sede.nombre}
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-foreground/50 flex items-end p-4">
            <div className="text-background">
              <p className="flex items-center gap-1.5 text-sm">
                <MapPin className="w-4 h-4" />
                {sede.ubicacion}
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Categories */}
      <div className="sticky top-[73px] z-40 bg-background border-b border-border overflow-hidden">
        <div className="max-w-2xl mx-auto">
          <div className="overflow-x-auto scrollbar-hide">
            <div className="flex gap-2 px-4 py-3 w-max">
              {categorias.map((cat) => (
                <button
                  key={cat.id}
                  onClick={() => setActiveCategory(cat.id)}
                  className={`px-4 py-2.5 rounded-full text-sm font-medium whitespace-nowrap transition-all flex items-center gap-2 active:scale-95 shrink-0 ${activeCategory === cat.id
                    ? "bg-foreground text-background"
                    : "bg-secondary text-foreground"
                    }`}
                >
                  {cat.id === "1" && <Flame className="w-4 h-4" />}
                  {cat.nombre}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Products List */}
      <main className="px-4 py-4 max-w-2xl mx-auto">
        <div className="space-y-3">
          {filteredProducts.map((producto) => {
            const quantity = getItemQuantity(producto.id)
            const isAdded = addedProduct === producto.id
            const hasOptions = isProductWithOptions(producto.categoriaId)

            return (
              <div
                key={producto.id}
                className="bg-card rounded-2xl border border-border overflow-hidden"
              >
                <div className="flex gap-3 p-3">
                  {/* Image - Clickable */}
                  <button
                    onClick={() => handleProductClick(producto)}
                    className="w-20 h-20 rounded-xl overflow-hidden shrink-0 relative active:scale-95 transition-transform"
                  >
                    <img
                      src={producto.imagen}
                      alt={producto.nombre}
                      className="w-full h-full object-cover"
                    />
                    {producto.popular && (
                      <div className="absolute top-1 left-1 px-1.5 py-0.5 bg-accent text-accent-foreground rounded text-[10px] font-semibold">
                        Top
                      </div>
                    )}
                  </button>

                  {/* Content */}
                  <div className="flex-1 min-w-0 flex flex-col">
                    <button
                      onClick={() => handleProductClick(producto)}
                      className="text-left"
                    >
                      <h3 className="font-semibold text-sm leading-tight truncate">{producto.nombre}</h3>
                      <p className="text-muted-foreground text-xs mt-0.5 line-clamp-2 leading-relaxed">
                        {producto.descripcion}
                      </p>
                    </button>
                    <p className="font-bold text-base mt-auto pt-1">{formatPrice(producto.precio)}</p>
                  </div>
                </div>

                {/* Action Row - Full Width */}
                <div className="px-3 pb-3">
                  {hasOptions ? (
                    <button
                      onClick={() => handleProductClick(producto)}
                      className="w-full py-2.5 rounded-xl font-semibold text-sm bg-foreground text-background active:scale-[0.98] transition-all flex items-center justify-center gap-1"
                    >
                      Personalizar
                      <ChevronRight className="w-4 h-4" />
                    </button>
                  ) : quantity === 0 ? (
                    <button
                      onClick={() => handleQuickAdd(producto)}
                      className={`w-full py-2.5 rounded-xl font-semibold text-sm transition-all active:scale-[0.98] flex items-center justify-center gap-2 ${isAdded
                        ? "bg-success text-success-foreground"
                        : "bg-foreground text-background"
                        }`}
                    >
                      {isAdded ? (
                        <>
                          <Check className="w-4 h-4" />
                          Agregado
                        </>
                      ) : (
                        <>
                          <Plus className="w-4 h-4" />
                          Agregar
                        </>
                      )}
                    </button>
                  ) : (
                    <div className="flex items-center justify-between bg-secondary rounded-xl p-1">
                      <button
                        onClick={() => updateQuantity(producto.id, quantity - 1)}
                        className="w-10 h-10 rounded-lg bg-background flex items-center justify-center active:scale-95 transition-transform"
                      >
                        <Minus className="w-4 h-4" />
                      </button>
                      <span className="text-lg font-bold">{quantity}</span>
                      <button
                        onClick={() => handleQuickAdd(producto)}
                        className="w-10 h-10 rounded-lg bg-foreground text-background flex items-center justify-center active:scale-95 transition-transform"
                      >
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

      {/* Fixed Cart Bar */}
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
