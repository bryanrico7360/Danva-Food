import { Suspense } from "react"
import { OrderPage } from "@/components/order-page"

export default function PedidoPage() {
  return (
    <Suspense fallback={<div className="min-h-dvh flex items-center justify-center">Cargando...</div>}>
      <OrderPage />
    </Suspense>
  )
}