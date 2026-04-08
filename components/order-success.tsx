import { useEffect, useState } from "react";

type Item = {
  name: string;
  price: number;
  quantity: number;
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

  // Simula el avance del pedido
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
    <div className="p-5 space-y-6">

      {/* HEADER */}
      <div className="text-center">
        <h1 className="text-2xl font-bold">Tu pedido</h1>
        <p className="text-orange-500 font-semibold">
          #{order.id}
        </p>
        <p className="text-sm opacity-70">Bryan</p>
      </div>

      {/* ESTADO */}
      <div className="bg-background rounded-2xl p-5 space-y-4">

        {["Recibido", "En preparación", "En camino", "Entregado"].map((step, i) => (
          <div
            key={i}
            className={`flex items-center gap-3 ${
              status >= i ? "opacity-100" : "opacity-40"
            }`}
          >
            <div
              className={`w-6 h-6 rounded-full ${
                status >= i ? "bg-green-500" : "border"
              }`}
            ></div>
            <span>{step}</span>
          </div>
        ))}

      </div>

      {/* DETALLE */}
      <div className="bg-background rounded-2xl p-5 space-y-3">

        <p className="text-sm font-semibold opacity-60">DETALLE</p>

        {order.items.map((item, i) => (
          <div key={i} className="flex justify-between">
            <span>{item.quantity}x {item.name}</span>
            <span>{formatPrice(item.price)}</span>
          </div>
        ))}

        <hr />

        <div className="flex justify-between">
          <span>Subtotal</span>
          <span>{formatPrice(order.total)}</span>
        </div>

        <div className="flex justify-between font-bold text-lg">
          <span>Total</span>
          <span>{formatPrice(order.total)}</span>
        </div>

        <p className="text-sm opacity-60">Pago: Efectivo</p>

      </div>

      <p className="text-center text-xs opacity-50">
        Se actualiza automáticamente cada 5 segundos
      </p>

    </div>
  );
}
