export interface ServiceItem {
  serviceType: string
  description: string
  amount: number
}

export interface Invoice {
  invoiceId: string
  customerName: string
  customerPhone: string
  customerAddress: string
  date: string
  services: ServiceItem[]
  totalAmount: number
  amountPaid: number
  remarks: string
  createdAt: string
}
