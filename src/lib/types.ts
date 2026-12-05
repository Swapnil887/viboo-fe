export type User = {
  id: string
  firstName: string
  lastName?: string
  email: string
  phone?: string
}

export type OrderStatus =
  | 'PENDING'
  | 'PROCESSING'
  | 'SHIPPED'
  | 'DELIVERED'
  | 'CANCELLED'

export type OrderItem = {
  id: string
  name: string
  image?: string
  quantity: number
  price: number
}

export type Order = {
  id: string
  orderNumber?: string
  createdAt: string
  status: OrderStatus
  total: number
  items: OrderItem[]
}