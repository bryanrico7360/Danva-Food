import { OrderPage } from "@/components/order-page"

interface Props {
  params: Promise<{ sedeId: string }>
}

export default async function SedeOrderPage({ params }: Props) {
  const { sedeId } = await params
  return <OrderPage sedeId={sedeId} />
}
