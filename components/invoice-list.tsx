"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { ArrowLeft, Eye, Printer, FileText } from "lucide-react"
import type { Invoice } from "@/types/invoice" // Import from types
import { getInvoicesAction, getInvoiceByIdAction } from "@/app/actions" // Import Server Actions
import { generateInvoicePDF } from "@/lib/pdf-generator"

interface InvoiceListProps {
  onBack: () => void
}

export default function InvoiceList({ onBack }: InvoiceListProps) {
  const [invoices, setInvoices] = useState<Invoice[]>([])
  const [filteredInvoices, setFilteredInvoices] = useState<Invoice[]>([])
  const [searchTerm, setSearchTerm] = useState("")
  const [serviceFilter, setServiceFilter] = useState("all")
  const [dateFromFilter, setDateFromFilter] = useState("")
  const [dateToFilter, setDateToFilter] = useState("")
  const [selectedInvoice, setSelectedInvoice] = useState<Invoice | null>(null)

  useEffect(() => {
    loadInvoices()
  }, [])

  useEffect(() => {
    filterInvoices()
  }, [invoices, searchTerm, serviceFilter, dateFromFilter, dateToFilter])

  const loadInvoices = async () => {
    try {
      const data = await getInvoicesAction()
      setInvoices(data)
    } catch (error) {
      console.error("Error loading invoices:", error)
    }
  }

  const filterInvoices = () => {
    let filtered = invoices

    if (searchTerm) {
      filtered = filtered.filter(
        (invoice) =>
          invoice.customerName.toLowerCase().includes(searchTerm.toLowerCase()) ||
          invoice.invoiceId.toLowerCase().includes(searchTerm.toLowerCase()) ||
          invoice.customerPhone.includes(searchTerm),
      )
    }

    if (serviceFilter !== "all") {
      filtered = filtered.filter((invoice) => invoice.services.some((service) => service.serviceType === serviceFilter))
    }

    if (dateFromFilter) {
      filtered = filtered.filter((invoice) => invoice.date >= dateFromFilter)
    }

    if (dateToFilter) {
      filtered = filtered.filter((invoice) => invoice.date <= dateToFilter)
    }

    setFilteredInvoices(filtered)
  }

  const handleViewInvoice = async (invoiceId: string) => {
    const invoice = await getInvoiceByIdAction(invoiceId)
    setSelectedInvoice(invoice)
  }

  const handlePrintInvoice = async (invoice: Invoice) => {
    try {
      const pdfBlob = await generateInvoicePDF(invoice)
      const url = URL.createObjectURL(pdfBlob)
      const printWindow = window.open(url)
      if (printWindow) {
        printWindow.onload = () => {
          printWindow.print()
        }
      }
    } catch (error) {
      alert("Error printing invoice: " + (error as Error).message)
    }
  }

  const handleOpenPDF = async (invoice: Invoice) => {
    try {
      const pdfBlob = await generateInvoicePDF(invoice)
      const url = URL.createObjectURL(pdfBlob)
      window.open(url, "_blank")
    } catch (error) {
      alert("Error opening PDF: " + (error as Error).message)
    }
  }

  const serviceTypes = ["Hajj", "Umrah", "Ticketing", "Study Abroad", "Visa", "Passport", "Other"]

  if (selectedInvoice) {
    return (
      <div className="min-h-screen bg-gray-50 p-4">
        <div className="max-w-4xl mx-auto space-y-6">
          <div className="flex items-center space-x-4">
            <Button variant="outline" onClick={() => setSelectedInvoice(null)}>
              <ArrowLeft className="h-4 w-4 mr-2" />
              Back to List
            </Button>
            <h1 className="text-2xl font-bold">Invoice Details</h1>
          </div>

          <Card>
            <CardHeader>
              <CardTitle>Invoice {selectedInvoice.invoiceId}</CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              {/* Customer Information */}
              <div>
                <h3 className="text-lg font-semibold mb-3">Customer Information</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <Label className="font-semibold">Customer Name:</Label>
                    <p>{selectedInvoice.customerName}</p>
                  </div>
                  <div>
                    <Label className="font-semibold">Phone:</Label>
                    <p>{selectedInvoice.customerPhone}</p>
                  </div>
                  <div className="md:col-span-2">
                    <Label className="font-semibold">Address:</Label>
                    <p>{selectedInvoice.customerAddress}</p>
                  </div>
                  <div>
                    <Label className="font-semibold">Date:</Label>
                    <p>{selectedInvoice.date}</p>
                  </div>
                </div>
              </div>

              {/* Services */}
              <div>
                <h3 className="text-lg font-semibold mb-3">Services</h3>
                <div className="space-y-3">
                  {selectedInvoice.services.map((service, index) => (
                    <div key={index} className="border rounded-lg p-3 bg-gray-50">
                      <div className="grid grid-cols-1 md:grid-cols-3 gap-2">
                        <div>
                          <Label className="font-semibold">Service Type:</Label>
                          <p>{service.serviceType}</p>
                        </div>
                        <div>
                          <Label className="font-semibold">Description:</Label>
                          <p>{service.description}</p>
                        </div>
                        <div>
                          <Label className="font-semibold">Amount:</Label>
                          <p>
                            {service.amount.toLocaleString("en-US", {
                              minimumFractionDigits: 2,
                              maximumFractionDigits: 2,
                            })}
                          </p>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Payment Summary */}
              <div>
                <h3 className="text-lg font-semibold mb-3">Payment Summary</h3>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div>
                    <Label className="font-semibold">Total Amount:</Label>
                    <p>
                      {selectedInvoice.totalAmount.toLocaleString("en-US", {
                        minimumFractionDigits: 2,
                        maximumFractionDigits: 2,
                      })}
                    </p>
                  </div>
                  <div>
                    <Label className="font-semibold">Amount Paid:</Label>
                    <p>
                      {selectedInvoice.amountPaid.toLocaleString("en-US", {
                        minimumFractionDigits: 2,
                        maximumFractionDigits: 2,
                      })}
                    </p>
                  </div>
                  <div>
                    <Label className="font-semibold">Amount Due:</Label>
                    <p className="font-bold text-red-600">
                      {(selectedInvoice.totalAmount - selectedInvoice.amountPaid).toLocaleString("en-US", {
                        minimumFractionDigits: 2,
                        maximumFractionDigits: 2,
                      })}
                    </p>
                  </div>
                </div>
              </div>

              {selectedInvoice.remarks && (
                <div>
                  <Label className="font-semibold">Remarks:</Label>
                  <p className="mt-1 p-2 bg-gray-50 rounded">{selectedInvoice.remarks}</p>
                </div>
              )}

              <div className="flex space-x-4 pt-4">
                <Button onClick={() => handleOpenPDF(selectedInvoice)}>
                  <FileText className="h-4 w-4 mr-2" />
                  Open PDF
                </Button>
                <Button onClick={() => handlePrintInvoice(selectedInvoice)} variant="outline">
                  <Printer className="h-4 w-4 mr-2" />
                  Print
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50 p-4">
      <div className="max-w-7xl mx-auto space-y-6">
        {/* Header */}
        <div className="flex items-center space-x-4">
          <Button variant="outline" onClick={onBack}>
            <ArrowLeft className="h-4 w-4 mr-2" />
            Back to Menu
          </Button>
          <h1 className="text-2xl font-bold">Invoice List</h1>
        </div>

        {/* Filters */}
        <Card>
          <CardHeader>
            <CardTitle>Search & Filter</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
              <div className="space-y-2">
                <Label htmlFor="search">Search Customer/Invoice ID/Phone</Label>
                <Input
                  id="search"
                  placeholder="Enter customer name, invoice ID, or phone"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="serviceFilter">Service Type</Label>
                <Select value={serviceFilter} onValueChange={setServiceFilter}>
                  <SelectTrigger>
                    <SelectValue placeholder="All services" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All services</SelectItem>
                    {serviceTypes.map((service) => (
                      <SelectItem key={service} value={service}>
                        {service}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label htmlFor="dateFrom">Date From</Label>
                <Input
                  id="dateFrom"
                  type="date"
                  value={dateFromFilter}
                  onChange={(e) => setDateFromFilter(e.target.value)}
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="dateTo">Date To</Label>
                <Input id="dateTo" type="date" value={dateToFilter} onChange={(e) => setDateToFilter(e.target.value)} />
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Invoice Table */}
        <Card>
          <CardHeader>
            <CardTitle>Invoices ({filteredInvoices.length})</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="overflow-x-auto">
              <table className="w-full border-collapse">
                <thead>
                  <tr className="border-b">
                    <th className="text-left p-2">Invoice ID</th>
                    <th className="text-left p-2">Date</th>
                    <th className="text-left p-2">Customer</th>
                    <th className="text-left p-2">Phone</th>
                    <th className="text-left p-2">Services</th>
                    <th className="text-left p-2">Total</th>
                    <th className="text-left p-2">Paid</th>
                    <th className="text-left p-2">Due</th>
                    <th className="text-left p-2">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredInvoices.map((invoice) => (
                    <tr key={invoice.invoiceId} className="border-b hover:bg-gray-50">
                      <td className="p-2 font-mono text-sm">{invoice.invoiceId}</td>
                      <td className="p-2">{invoice.date}</td>
                      <td className="p-2">{invoice.customerName}</td>
                      <td className="p-2">{invoice.customerPhone}</td>
                      <td className="p-2">
                        <div className="max-w-32">
                          {invoice.services.map((service, index) => (
                            <div key={index} className="text-sm">
                              {service.serviceType}
                              {index < invoice.services.length - 1 && ", "}
                            </div>
                          ))}
                        </div>
                      </td>
                      <td className="p-2">
                        {invoice.totalAmount.toLocaleString("en-US", {
                          minimumFractionDigits: 2,
                          maximumFractionDigits: 2,
                        })}
                      </td>
                      <td className="p-2">
                        {invoice.amountPaid.toLocaleString("en-US", {
                          minimumFractionDigits: 2,
                          maximumFractionDigits: 2,
                        })}
                      </td>
                      <td className="p-2">
                        {(invoice.totalAmount - invoice.amountPaid).toLocaleString("en-US", {
                          minimumFractionDigits: 2,
                          maximumFractionDigits: 2,
                        })}
                      </td>
                      <td className="p-2">
                        <div className="flex space-x-2">
                          <Button size="sm" variant="outline" onClick={() => handleViewInvoice(invoice.invoiceId)}>
                            <Eye className="h-3 w-3" />
                          </Button>
                          <Button size="sm" variant="outline" onClick={() => handlePrintInvoice(invoice)}>
                            <Printer className="h-3 w-3" />
                          </Button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>

              {filteredInvoices.length === 0 && (
                <div className="text-center py-8 text-gray-500">No invoices found matching your criteria.</div>
              )}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
