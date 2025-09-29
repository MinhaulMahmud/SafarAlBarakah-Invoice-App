"use client"

import { useState } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { ArrowLeft, Save, Printer, Plus, Trash2 } from "lucide-react"
import { generateInvoicePDF } from "@/lib/pdf-generator"
import type { ServiceItem } from "@/types/invoice" // Import from types
import { saveInvoiceAction } from "@/app/actions" // Import Server Action

interface InvoiceFormProps {
  onBack: () => void
}

const serviceTypes = ["Hajj", "Umrah", "Ticketing", "Study Abroad", "Visa", "Passport", "Other"]

export default function InvoiceForm({ onBack }: InvoiceFormProps) {
  const [formData, setFormData] = useState({
    customerName: "",
    customerPhone: "",
    customerAddress: "",
    date: new Date().toISOString().split("T")[0],
    amountPaid: "",
    remarks: "",
  })

  const [services, setServices] = useState<ServiceItem[]>([{ serviceType: "", description: "", amount: 0 }])

  const [errors, setErrors] = useState<Record<string, string>>({})
  const [isLoading, setIsLoading] = useState(false)

  const addService = () => {
    setServices([...services, { serviceType: "", description: "", amount: 0 }])
  }

  const removeService = (index: number) => {
    if (services.length > 1) {
      setServices(services.filter((_, i) => i !== index))
    }
  }

  const updateService = (index: number, field: keyof ServiceItem, value: string | number) => {
    const updatedServices = [...services]
    updatedServices[index] = { ...updatedServices[index], [field]: value }
    setServices(updatedServices)
  }

  const calculateTotalAmount = () => {
    return services.reduce((total, service) => total + (Number(service.amount) || 0), 0)
  }

  const validateForm = () => {
    const newErrors: Record<string, string> = {}

    if (!formData.customerName.trim()) {
      newErrors.customerName = "Customer name is required"
    }

    if (!formData.customerPhone.trim()) {
      newErrors.customerPhone = "Customer phone is required"
    }

    if (!formData.customerAddress.trim()) {
      newErrors.customerAddress = "Customer address is required"
    }

    // Validate services
    let hasValidService = false
    services.forEach((service, index) => {
      if (!service.serviceType) {
        newErrors[`service_${index}_type`] = "Service type is required"
      }
      if (!service.description.trim()) {
        newErrors[`service_${index}_description`] = "Service description is required"
      }
      if (!service.amount || Number(service.amount) <= 0) {
        newErrors[`service_${index}_amount`] = "Service amount must be greater than 0"
      }

      // Check if this service is valid
      if (service.serviceType && service.description.trim() && Number(service.amount) > 0) {
        hasValidService = true
      }
    })

    if (!hasValidService) {
      newErrors.services = "At least one valid service is required"
    }

    if (formData.amountPaid && isNaN(Number(formData.amountPaid))) {
      newErrors.amountPaid = "Amount paid must be a valid number"
    }

    setErrors(newErrors)
    return Object.keys(newErrors).length === 0
  }

  const handleSave = async () => {
    if (!validateForm()) return

    setIsLoading(true)
    try {
      const result = await saveInvoiceAction({
        ...formData,
        services,
      })

      if (result.success) {
        const invoiceToPrint = {
          ...formData,
          invoiceId: result.invoiceId!, // Use the ID returned from the server
          services: services.filter((s) => s.serviceType && s.description.trim() && Number(s.amount) > 0),
          totalAmount: calculateTotalAmount(),
          amountPaid: Number(formData.amountPaid) || 0,
          createdAt: new Date().toISOString(), // This will be overwritten by the server's createdAt
        }
        await generateInvoicePDF(invoiceToPrint)
        alert(result.message)

        // Reset form
        setFormData({
          customerName: "",
          customerPhone: "",
          customerAddress: "",
          date: new Date().toISOString().split("T")[0],
          amountPaid: "",
          remarks: "",
        })
        setServices([{ serviceType: "", description: "", amount: 0 }])
        setErrors({})
      } else {
        alert(result.message)
      }
    } catch (error) {
      console.error("Error saving invoice:", error)
      alert("Error saving invoice: " + (error as Error).message)
    } finally {
      setIsLoading(false)
    }
  }

  const handlePrint = async () => {
    if (!validateForm()) return

    setIsLoading(true)
    try {
      const result = await saveInvoiceAction({
        ...formData,
        services,
      })

      if (result.success) {
        const invoiceToPrint = {
          ...formData,
          invoiceId: result.invoiceId!, // Use the ID returned from the server
          services: services.filter((s) => s.serviceType && s.description.trim() && Number(s.amount) > 0),
          totalAmount: calculateTotalAmount(),
          amountPaid: Number(formData.amountPaid) || 0,
          createdAt: new Date().toISOString(), // This will be overwritten by the server's createdAt
        }
        const pdfBlob = await generateInvoicePDF(invoiceToPrint)

        // Create a temporary URL and trigger print
        const url = URL.createObjectURL(pdfBlob)
        const printWindow = window.open(url)
        if (printWindow) {
          printWindow.onload = () => {
            printWindow.print()
          }
        }
        alert("Invoice saved and sent to printer!")
      } else {
        alert(result.message)
      }
    } catch (error) {
      console.error("Error printing invoice:", error)
      alert("Error printing invoice: " + (error as Error).message)
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-gray-50 p-4">
      <div className="max-w-4xl mx-auto space-y-6">
        {/* Header */}
        <div className="flex items-center space-x-4">
          <Button variant="outline" onClick={onBack}>
            <ArrowLeft className="h-4 w-4 mr-2" />
            Back to Menu
          </Button>
          <h1 className="text-2xl font-bold">Create New Invoice</h1>
        </div>

        {/* Customer Information */}
        <Card>
          <CardHeader>
            <CardTitle>Customer Information</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="customerName">Customer Name *</Label>
                <Input
                  id="customerName"
                  value={formData.customerName}
                  onChange={(e) => setFormData({ ...formData, customerName: e.target.value })}
                  className={errors.customerName ? "border-red-500" : ""}
                />
                {errors.customerName && <p className="text-sm text-red-500">{errors.customerName}</p>}
              </div>

              <div className="space-y-2">
                <Label htmlFor="customerPhone">Phone Number *</Label>
                <Input
                  id="customerPhone"
                  value={formData.customerPhone}
                  onChange={(e) => setFormData({ ...formData, customerPhone: e.target.value })}
                  className={errors.customerPhone ? "border-red-500" : ""}
                />
                {errors.customerPhone && <p className="text-sm text-red-500">{errors.customerPhone}</p>}
              </div>

              <div className="space-y-2 md:col-span-2">
                <Label htmlFor="customerAddress">Address *</Label>
                <Textarea
                  id="customerAddress"
                  value={formData.customerAddress}
                  onChange={(e) => setFormData({ ...formData, customerAddress: e.target.value })}
                  className={errors.customerAddress ? "border-red-500" : ""}
                  rows={2}
                />
                {errors.customerAddress && <p className="text-sm text-red-500">{errors.customerAddress}</p>}
              </div>

              <div className="space-y-2">
                <Label htmlFor="date">Date</Label>
                <Input
                  id="date"
                  type="date"
                  value={formData.date}
                  onChange={(e) => setFormData({ ...formData, date: e.target.value })}
                />
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Services */}
        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <CardTitle>Services</CardTitle>
              <Button onClick={addService} size="sm">
                <Plus className="h-4 w-4 mr-2" />
                Add Service
              </Button>
            </div>
          </CardHeader>
          <CardContent className="space-y-4">
            {errors.services && <p className="text-sm text-red-500">{errors.services}</p>}
            {services.map((service, index) => (
              <div key={index} className="border rounded-lg p-4 space-y-4">
                <div className="flex items-center justify-between">
                  <h4 className="font-medium">Service {index + 1}</h4>
                  {services.length > 1 && (
                    <Button
                      onClick={() => removeService(index)}
                      size="sm"
                      variant="outline"
                      className="text-red-600 hover:text-red-700"
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  )}
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div className="space-y-2">
                    <Label>Service Type *</Label>
                    <Select
                      value={service.serviceType}
                      onValueChange={(value) => updateService(index, "serviceType", value)}
                    >
                      <SelectTrigger className={errors[`service_${index}_type`] ? "border-red-500" : ""}>
                        <SelectValue placeholder="Select service type" />
                      </SelectTrigger>
                      <SelectContent>
                        {serviceTypes.map((serviceType) => (
                          <SelectItem key={serviceType} value={serviceType}>
                            {serviceType}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    {errors[`service_${index}_type`] && (
                      <p className="text-sm text-red-500">{errors[`service_${index}_type`]}</p>
                    )}
                  </div>

                  <div className="space-y-2">
                    <Label>Description *</Label>
                    <Input
                      value={service.description}
                      onChange={(e) => updateService(index, "description", e.target.value)}
                      className={errors[`service_${index}_description`] ? "border-red-500" : ""}
                      placeholder="Service description"
                    />
                    {errors[`service_${index}_description`] && (
                      <p className="text-sm text-red-500">{errors[`service_${index}_description`]}</p>
                    )}
                  </div>

                  <div className="space-y-2">
                    <Label>Amount *</Label>
                    <Input
                      type="number"
                      step="0.01"
                      value={service.amount || ""}
                      onChange={(e) => updateService(index, "amount", Number(e.target.value) || 0)}
                      className={errors[`service_${index}_amount`] ? "border-red-500" : ""}
                      placeholder="0.00"
                    />
                    {errors[`service_${index}_amount`] && (
                      <p className="text-sm text-red-500">{errors[`service_${index}_amount`]}</p>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </CardContent>
        </Card>

        {/* Payment Information */}
        <Card>
          <CardHeader>
            <CardTitle>Payment Information</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="space-y-2">
                <Label>Total Amount</Label>
                <div className="p-2 bg-gray-50 rounded border font-medium">
                  {calculateTotalAmount().toLocaleString("en-US", {
                    minimumFractionDigits: 2,
                    maximumFractionDigits: 2,
                  })}
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="amountPaid">Amount Paid</Label>
                <Input
                  id="amountPaid"
                  type="number"
                  step="0.01"
                  value={formData.amountPaid}
                  onChange={(e) => setFormData({ ...formData, amountPaid: e.target.value })}
                  className={errors.amountPaid ? "border-red-500" : ""}
                />
                {errors.amountPaid && <p className="text-sm text-red-500">{errors.amountPaid}</p>}
              </div>

              <div className="space-y-2">
                <Label>Amount Due</Label>
                <div className="p-2 bg-gray-50 rounded border font-medium">
                  {(calculateTotalAmount() - (Number(formData.amountPaid) || 0)).toLocaleString("en-US", {
                    minimumFractionDigits: 2,
                    maximumFractionDigits: 2,
                  })}
                </div>
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="remarks">Remarks</Label>
              <Textarea
                id="remarks"
                value={formData.remarks}
                onChange={(e) => setFormData({ ...formData, remarks: e.target.value })}
                rows={3}
              />
            </div>

            <div className="flex space-x-4 pt-4">
              <Button onClick={handleSave} disabled={isLoading} className="flex-1">
                <Save className="h-4 w-4 mr-2" />
                {isLoading ? "Saving..." : "Save Invoice"}
              </Button>

              <Button onClick={handlePrint} disabled={isLoading} variant="outline" className="flex-1 bg-transparent">
                <Printer className="h-4 w-4 mr-2" />
                {isLoading ? "Processing..." : "Save & Print"}
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
