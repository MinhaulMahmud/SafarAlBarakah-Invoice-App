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

// In a real application, this would use a proper database
// For demo purposes, we'll use localStorage
const STORAGE_KEY = "safar_al_barakah_invoices"

export function generateInvoiceId(primaryService: string, date: string): string {
  const dateStr = date.replace(/-/g, "")
  const existingInvoices = getInvoices()

  // Ensure we have a valid service name
  const servicePrefix = primaryService && primaryService.trim() ? primaryService.toUpperCase() : "SERVICE"

  // Count invoices for the same primary service and date
  const sameServiceDateCount = existingInvoices.filter((invoice) => {
    const invoiceService = invoice.services && invoice.services.length > 0 ? invoice.services[0].serviceType : "SERVICE"
    return invoiceService === primaryService && invoice.date === date
  }).length

  const incrementalNumber = (sameServiceDateCount + 1).toString().padStart(4, "0")

  return `${servicePrefix}-${dateStr}-${incrementalNumber}`
}

export function saveInvoice(invoice: Invoice): Promise<void> {
  return new Promise((resolve, reject) => {
    try {
      // Validate invoice data before saving
      if (!invoice.invoiceId) {
        throw new Error("Invoice ID is required")
      }
      if (!invoice.customerName || !invoice.customerName.trim()) {
        throw new Error("Customer name is required")
      }
      if (!invoice.services || invoice.services.length === 0) {
        throw new Error("At least one service is required")
      }

      const existingInvoices = getInvoices()
      const updatedInvoices = [...existingInvoices, invoice]
      localStorage.setItem(STORAGE_KEY, JSON.stringify(updatedInvoices))
      resolve()
    } catch (error) {
      reject(error)
    }
  })
}

export function getInvoices(): Invoice[] {
  try {
    const stored = localStorage.getItem(STORAGE_KEY)
    if (!stored) return []
    const invoices = JSON.parse(stored)

    // Ensure all invoices have the required structure
    return invoices.filter((invoice: any) => {
      return invoice && invoice.invoiceId && invoice.customerName && invoice.services && Array.isArray(invoice.services)
    })
  } catch (error) {
    console.error("Error loading invoices:", error)
    return []
  }
}

export function getInvoiceById(invoiceId: string): Invoice | null {
  const invoices = getInvoices()
  return invoices.find((invoice) => invoice.invoiceId === invoiceId) || null
}
