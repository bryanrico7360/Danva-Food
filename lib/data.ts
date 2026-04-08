// Datos de ejemplo para la app de comida

export interface Sede {
  id: string
  nombre: string
  ubicacion: string
  direccion: string
  telefono: string
  abierto: boolean
  tiempoEstimado: string
  imagen: string
}

export interface Categoria {
  id: string
  nombre: string
  icono: string
}

export interface Producto {
  id: string
  nombre: string
  descripcion: string
  precio: number
  imagen: string
  categoriaId: string
  popular?: boolean
}

export const sedes: Sede[] = [
  {
    id: "1",
    nombre: "Sede Centro",
    ubicacion: "Centro Historico",
    direccion: "Calle 45 #23-12, Centro",
    telefono: "+57 301 234 5678",
    abierto: true,
    tiempoEstimado: "25-35 min",
    imagen: "https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?w=800&q=80"
  },
  {
    id: "2",
    nombre: "Sede Norte",
    ubicacion: "Zona Norte",
    direccion: "Carrera 15 #82-30, Norte",
    telefono: "+57 301 234 5679",
    abierto: true,
    tiempoEstimado: "30-40 min",
    imagen: "https://images.unsplash.com/photo-1555396273-367ea4eb4db5?w=800&q=80"
  },
  {
    id: "3",
    nombre: "Sede Sur",
    ubicacion: "Zona Sur",
    direccion: "Avenida 68 #12-45, Sur",
    telefono: "+57 301 234 5680",
    abierto: false,
    tiempoEstimado: "35-45 min",
    imagen: "https://images.unsplash.com/photo-1466978913421-dad2ebd01d17?w=800&q=80"
  }
]

export const categorias: Categoria[] = [
  { id: "1", nombre: "Populares", icono: "flame" },
  { id: "2", nombre: "Hamburguesas", icono: "beef" },
  { id: "3", nombre: "Pizzas", icono: "pizza" },
  { id: "4", nombre: "Ensaladas", icono: "salad" },
  { id: "5", nombre: "Bebidas", icono: "cup-soda" },
  { id: "6", nombre: "Postres", icono: "cake" }
]

export const productos: Producto[] = [
  {
    id: "1",
    nombre: "Hamburguesa Clasica",
    descripcion: "Carne de res 150g, queso cheddar, lechuga, tomate y salsa especial",
    precio: 25000,
    imagen: "https://images.unsplash.com/photo-1568901346375-23c9450c58cd?w=400&q=80",
    categoriaId: "2",
    popular: true
  },
  {
    id: "2",
    nombre: "Hamburguesa Doble",
    descripcion: "Doble carne 300g, doble queso, bacon crujiente y cebolla caramelizada",
    precio: 35000,
    imagen: "https://images.unsplash.com/photo-1553979459-d2229ba7433b?w=400&q=80",
    categoriaId: "2",
    popular: true
  },
  {
    id: "3",
    nombre: "Pizza Margherita",
    descripcion: "Salsa de tomate, mozzarella fresca, albahaca y aceite de oliva",
    precio: 32000,
    imagen: "https://images.unsplash.com/photo-1574071318508-1cdbab80d002?w=400&q=80",
    categoriaId: "3"
  },
  {
    id: "4",
    nombre: "Pizza Pepperoni",
    descripcion: "Salsa de tomate, mozzarella y pepperoni premium",
    precio: 38000,
    imagen: "https://images.unsplash.com/photo-1628840042765-356cda07504e?w=400&q=80",
    categoriaId: "3",
    popular: true
  },
  {
    id: "5",
    nombre: "Ensalada Caesar",
    descripcion: "Lechuga romana, pollo grillado, parmesano, crutones y aderezo caesar",
    precio: 22000,
    imagen: "https://images.unsplash.com/photo-1546793665-c74683f339c1?w=400&q=80",
    categoriaId: "4"
  },
  {
    id: "6",
    nombre: "Ensalada Mediterranea",
    descripcion: "Mix de lechugas, tomate cherry, aceitunas, queso feta y vinagreta",
    precio: 24000,
    imagen: "https://images.unsplash.com/photo-1540420773420-3366772f4999?w=400&q=80",
    categoriaId: "4"
  },
  {
    id: "7",
    nombre: "Limonada Natural",
    descripcion: "Limonada fresca con hierbabuena",
    precio: 8000,
    imagen: "https://images.unsplash.com/photo-1621263764928-df1444c5e859?w=400&q=80",
    categoriaId: "5"
  },
  {
    id: "8",
    nombre: "Jugo de Naranja",
    descripcion: "Jugo de naranja 100% natural recien exprimido",
    precio: 9000,
    imagen: "https://images.unsplash.com/photo-1613478223719-2ab802602423?w=400&q=80",
    categoriaId: "5"
  },
  {
    id: "9",
    nombre: "Brownie con Helado",
    descripcion: "Brownie casero tibio con helado de vainilla y salsa de chocolate",
    precio: 15000,
    imagen: "https://images.unsplash.com/photo-1564355808539-22fda35bed7e?w=400&q=80",
    categoriaId: "6"
  },
  {
    id: "10",
    nombre: "Cheesecake",
    descripcion: "Cheesecake cremoso con coulis de frutos rojos",
    precio: 14000,
    imagen: "https://images.unsplash.com/photo-1508737027454-e6454ef45afd?w=400&q=80",
    categoriaId: "6"
  }
]

export function formatPrice(price: number): string {
  return new Intl.NumberFormat('es-CO', {
    style: 'currency',
    currency: 'COP',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0
  }).format(price)
}
