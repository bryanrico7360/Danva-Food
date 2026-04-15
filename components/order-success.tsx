import { useEffect, useState } from "react";

type Extras = {
  terminoCarne?: string;
  observaciones?: string;
};

type Item = {
  name: string;
  price: number;
  quantity: number;
  extras?: Extras;
};

type Order = {
  id: string;
  items: Item[];
  total: number;
};

type Props = {
  order: Order;
  formatPrice: (value: number) => string;
};

export default function OrderSuccess({ order, formatPrice }: Props) {
  const [status, setStatus] = useState(0);

  useEffect(() => {
    const interval = setInterval(() => {
      setStatus((prev) => {
        if (prev >= 3) return prev;
        return prev + 1;
      });
    }, 5000);

    return () => clearInterval(interval);
  }, []);

  return (
    <div className="min-h-dvh bg-background px-4 py-6">
      
      <div className="max-w-lg mx-auto space-y-6">

        {/* HEADER */}
        <div className="text-center space-y-1">
          <h1 className="text-2xl font-bold">Tu pedido</h1>
          <p className="text-orange-500 font-semibold text-lg">
            #{order.id}
          </p>
          <p className="text-sm text-muted-foreground">Bryan</p>
        </div>

        {/* ESTADO */}
        <div className="bg-card rounded-2xl border border-border p-5 space-y-4 shadow-sm">
          <p className="text-sm font-semibold text-muted-foreground">
            ESTADO DEL PEDIDO
          </p>

          {["Recibido", "En preparación", "En camino", "Entregado"].map((step, i) => (
            <div
              key={i}
              className={`flex items-center gap-3 transition-all ${
                status >= i ? "opacity-100" : "opacity-40"
              }`}
            >
              <div
                className={`w-6 h-6 rounded-full flex items-center justify-center ${
                  status >= i ? "bg-green-500" : "border border-border"
                }`}
              >
                {status >= i && (
                  <div className="w-2.5 h-2.5 bg-white rounded-full"></div>
                )}
              </div>

              <span className="text-sm">{step}</span>
            </div>
          ))}
        </div>

        {/* DETALLE */}
        <div className="bg-card rounded-2xl border border-border p-5 space-y-4 shadow-sm">
          <p className="text-sm font-semibold text-muted-foreground">
            DETALLE
          </p>

          <div className="space-y-3">
            {order.items.map((item, i) => (
              <div key={i} className="space-y-1">
                
                {/* Producto */}
                <div className="flex justify-between text-sm">
                  <span className="font-medium">
                    {item.quantity}x {item.name}
                  </span>
                  <span>
                    {formatPrice(item.price * item.quantity)}
                  </span>
                </div>

                {/* Extras */}
                {item.extras?.terminoCarne && (
                  <p className="text-xs text-muted-foreground pl-1">
                    • Término: {item.extras.terminoCarne}
                  </p>
                )}

                {item.extras?.observaciones && (
                  <p className="text-xs text-muted-foreground pl-1 italic">
                    “{item.extras.observaciones}”
                  </p>
                )}

              </div>
            ))}
          </div>

          <hr className="border-border" />

          <div className="space-y-2 text-sm">
            <div className="flex justify-between">
              <span className="text-muted-foreground">Subtotal</span>
              <span>{formatPrice(order.total)}</span>
            </div>

            <div className="flex justify-between font-bold text-base">
              <span>Total</span>
              <span>{formatPrice(order.total)}</span>
            </div>
          </div>

          <p className="text-xs text-muted-foreground">
            Pago: Efectivo
          </p>
        </div>

        {/* FOOTER */}
        <p className="text-center text-xs text-muted-foreground">
          Se actualiza automáticamente cada 5 segundos
        </p>

      </div>
    </div>
  );
}