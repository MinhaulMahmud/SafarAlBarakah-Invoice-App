import { jsPDF } from "jspdf"
import type { Invoice } from "@/types/invoice" // Import from types

export async function generateInvoicePDF(invoice: Invoice): Promise<Blob> {
  const doc = new jsPDF()

  // Set up colors
  const darkGray = [52, 58, 64] // #343a40
  const lightGray = [248, 249, 250] // #f8f9fa
  const mediumGray = [108, 117, 125] // #6c757d

  // Header Section
  doc.setFontSize(28)
  doc.setFont("helvetica", "bold")
  doc.setTextColor(...mediumGray)
  doc.text("INVOICE", 190, 25, { align: "right" })

  // Invoice details (top right)
  doc.setFontSize(11)
  doc.setFont("helvetica", "normal")
  doc.setTextColor(...mediumGray)
  doc.text(`Invoice # ${invoice.invoiceId}`, 190, 35, { align: "right" })
  doc.text(`Date: ${invoice.date}`, 190, 42, { align: "right" })

  // Company Header (left side)
  doc.setFontSize(20)
  doc.setFont("helvetica", "bold")
  doc.setTextColor(0, 0, 0)
  doc.text("Safar Al Barakah", 20, 25)

  doc.setFontSize(11)
  doc.setFont("helvetica", "normal")
  doc.setTextColor(...mediumGray)
  doc.text("JOURNEY OF BLESSINGS", 20, 33)

  // Horizontal line
  doc.setDrawColor(...mediumGray)
  doc.setLineWidth(1)
  doc.line(20, 45, 190, 45)

  // Bill To section
  doc.setFontSize(12)
  doc.setFont("helvetica", "bold")
  doc.setTextColor(0, 0, 0)
  doc.text("Bill To:", 20, 60)

  doc.setFontSize(12)
  doc.setFont("helvetica", "bold")
  doc.text(invoice.customerName, 20, 72)

  doc.setFontSize(10)
  doc.setFont("helvetica", "normal")
  doc.text(`Phone: ${invoice.customerPhone}`, 20, 80)

  // Handle multi-line address
  const addressLines = doc.splitTextToSize(invoice.customerAddress, 100)
  doc.text(addressLines, 20, 88)

  // Calculate table start position based on address length
  const tableStartY = 88 + addressLines.length * 5 + 10

  // Service Table Header
  const tableWidth = 170
  const colWidths = [40, 60, 35, 35] // Service Type, Description, Amount, (removed Amount Paid from table)
  let currentX = 20

  // Table header background
  doc.setFillColor(...darkGray)
  doc.rect(20, tableStartY, tableWidth, 15, "F")

  // Table headers
  doc.setFontSize(11)
  doc.setFont("helvetica", "bold")
  doc.setTextColor(255, 255, 255)

  doc.text("Service Type", currentX + 3, tableStartY + 10)
  currentX += colWidths[0]
  doc.text("Description", currentX + 3, tableStartY + 10)
  currentX += colWidths[1]
  doc.text("Amount", currentX + 3, tableStartY + 10)

  // Table rows for services
  let currentRowY = tableStartY + 15
  invoice.services.forEach((service, index) => {
    // Alternate row colors
    if (index % 2 === 0) {
      doc.setFillColor(255, 255, 255)
    } else {
      doc.setFillColor(...lightGray)
    }
    doc.rect(20, currentRowY, tableWidth, 15, "F")

    // Service data
    doc.setFontSize(10)
    doc.setFont("helvetica", "normal")
    doc.setTextColor(0, 0, 0)

    currentX = 20
    doc.text(service.serviceType, currentX + 3, currentRowY + 10)
    currentX += colWidths[0]

    // Handle long descriptions
    const descriptionLines = doc.splitTextToSize(service.description, colWidths[1] - 6)
    doc.text(descriptionLines[0] || service.description, currentX + 3, currentRowY + 10)
    currentX += colWidths[1]

    doc.text(
      `${service.amount.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`,
      currentX + 3,
      currentRowY + 10,
    )

    currentRowY += 15
  })

  // Table borders
  doc.setDrawColor(220, 220, 220)
  doc.setLineWidth(0.5)

  // Vertical lines
  currentX = 20
  for (let i = 0; i <= 3; i++) {
    // Only 3 columns now
    doc.line(currentX, tableStartY, currentX, currentRowY)
    if (i < 3) {
      currentX += colWidths[i]
    }
  }

  // Horizontal lines
  doc.line(20, tableStartY, 190, tableStartY)
  for (let i = 0; i <= invoice.services.length; i++) {
    const y = tableStartY + 15 + i * 15
    doc.line(20, y, 190, y)
  }

  // Summary section - moved closer to table
  const summaryStartY = currentRowY + 15
  const summaryX = 115
  const summaryWidth = 75

  doc.setFontSize(12)
  doc.setFont("helvetica", "normal")
  doc.setTextColor(0, 0, 0)

  // Total Amount
  doc.text("Total Amount:", summaryX, summaryStartY)
  doc.text(
    `${invoice.totalAmount.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`,
    185,
    summaryStartY,
    { align: "right" },
  )

  // Amount Paid
  doc.text("Amount Paid:", summaryX, summaryStartY + 12)
  doc.text(
    `${invoice.amountPaid.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`,
    185,
    summaryStartY + 12,
    { align: "right" },
  )

  // Amount Due (highlighted)
  const amountDue = invoice.totalAmount - invoice.amountPaid
  doc.setFillColor(...darkGray)
  doc.rect(summaryX - 5, summaryStartY + 20, summaryWidth, 15, "F")

  doc.setFontSize(13)
  doc.setFont("helvetica", "bold")
  doc.setTextColor(255, 255, 255)
  doc.text("Amount Due:", summaryX, summaryStartY + 31)
  doc.text(
    `${amountDue.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`,
    180,
    summaryStartY + 31,
    { align: "right" },
  )

  // Calculate next position after summary
  let nextY = summaryStartY + 45

  // Remarks section - only if remarks exist
  if (invoice.remarks && invoice.remarks.trim()) {
    doc.setFontSize(12)
    doc.setFont("helvetica", "bold")
    doc.setTextColor(0, 0, 0)
    doc.text("Remarks", 20, nextY)

    doc.setFontSize(11)
    doc.setFont("helvetica", "normal")
    const remarksLines = doc.splitTextToSize(invoice.remarks, 170)
    doc.text(remarksLines, 20, nextY + 8)

    // Update next position after remarks
    nextY = nextY + 8 + remarksLines.length * 5 + 15
  }

  // Signature line - positioned right after remarks or summary
  doc.setFontSize(10)
  doc.setFont("helvetica", "normal")
  doc.setTextColor(0, 0, 0)
  doc.text("Authorized Signature: ________________________", 20, nextY)

  // Footer - positioned right after signature
  const footerY = nextY + 15

  // Footer separator line
  doc.setDrawColor(220, 220, 220)
  doc.setLineWidth(0.5)
  doc.line(20, footerY - 5, 190, footerY - 5)

  // Company address and contact info
  doc.setFontSize(9)
  doc.setFont("helvetica", "normal")
  doc.setTextColor(...mediumGray)

  const leftFooterText = [
    "114, BK Tower, Lalchand Road, Chawkbazar, Chattogram",
    "Phone: 01810811400, 01729274382, 01991247546, 01818735700",
  ]

  const rightFooterText = [
    "Thank you for your business!",
    "Email: info@safaralbarakah.com",
    "Website: www.safaralbarakah.com",
  ]

  // Left footer
  leftFooterText.forEach((line, index) => {
    doc.text(line, 20, footerY + index * 5)
  })

  // Right footer
  rightFooterText.forEach((line, index) => {
    doc.text(line, 190, footerY + index * 5, { align: "right" })
  })

  // Generation timestamp
  doc.setFontSize(8)
  doc.setTextColor(...mediumGray)
  doc.text(`Generated on: ${new Date().toLocaleString()}`, 190, footerY + 20, { align: "right" })

  // Convert to blob
  const pdfBlob = doc.output("blob")
  return pdfBlob
}
