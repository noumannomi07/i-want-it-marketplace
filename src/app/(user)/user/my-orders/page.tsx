import { redirect } from 'next/navigation'

export default function Page() {
  redirect('/user/my-orders/order-sold')
  return null
}