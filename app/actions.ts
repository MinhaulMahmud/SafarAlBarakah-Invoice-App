"use server"

import type { Invoice, ServiceItem } from "@/types/invoice"
import {
  saveInvoiceToDb,
  getInvoicesFromDb,
  getInvoiceByIdFromDb,
  generateInvoiceId as dbGenerateInvoiceId,
} from "@/lib/db"

export async function saveInvoiceAction(
  invoiceData: Omit<Invoice, "invoiceId" | "createdAt" | "totalAmount"> & { services: ServiceItem[] },
): Promise<{ success: boolean; message: string; invoiceId?: string }> {
  try {
    // Validate input
    if (!invoiceData.customerName || !invoiceData.customerName.trim()) {
      return { success: false, message: "Customer name is required" }
    }
    if (!invoiceData.customerPhone || !invoiceData.customerPhone.trim()) {
      return { success: false, message: "Customer phone is required" }
    }
    if (!invoiceData.customerAddress || !invoiceData.customerAddress.trim()) {
      return { success: false, message: "Customer address is required" }
    }
    if (!invoiceData.services || invoiceData.services.length === 0) {
      return { success: false, message: "At least one service is required" }
    }

    const validServices = invoiceData.services.filter(
      (service) => service.serviceType && service.description.trim() && Number(service.amount) > 0,
    )

    if (validServices.length === 0) {
      return { success: false, message: "At least one valid service is required" }
    }

    const primaryServiceType = validServices[0].serviceType
    const invoiceId = dbGenerateInvoiceId(primaryServiceType, invoiceData.date)
    const totalAmount = validServices.reduce((sum, service) => sum + Number(service.amount), 0)

    const newInvoice: Invoice = {
      ...invoiceData,
      invoiceId,
      services: validServices,
      totalAmount,
      amountPaid: Number(invoiceData.amountPaid) || 0,
      createdAt: new Date().toISOString(),
    }

    saveInvoiceToDb(newInvoice)
    return { success: true, message: "Invoice saved successfully!", invoiceId }
  } catch (error: any) {
    console.error("Error in saveInvoiceAction:", error)
    return { success: false, message: `Failed to save invoice: ${error.message}` }
  }
}

export async function getInvoicesAction(): Promise<Invoice[]> {
  try {
    return getInvoicesFromDb()
  } catch (error) {
    console.error("Error in getInvoicesAction:", error)
    return []
  }
}

export async function getInvoiceByIdAction(invoiceId: string): Promise<Invoice | null> {
  try {
    return getInvoiceByIdFromDb(invoiceId)
  } catch (error) {
    console.error("Error in getInvoiceByIdAction:", error)
    return null
  }
}
