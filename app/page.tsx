"use client"

import { useState } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { List, Plus } from "lucide-react"
import InvoiceForm from "@/components/invoice-form"
import InvoiceList from "@/components/invoice-list"

export default function HomePage() {
  const [currentView, setCurrentView] = useState<"menu" | "create" | "list">("menu")

  const renderView = () => {
    switch (currentView) {
      case "create":
        return <InvoiceForm onBack={() => setCurrentView("menu")} />
      case "list":
        return <InvoiceList onBack={() => setCurrentView("menu")} />
      default:
        return (
          <div className="min-h-screen bg-gray-50 flex items-center justify-center p-4">
            <div className="w-full max-w-md space-y-6">
              {/* Company Logo and Header */}
              <div className="text-center space-y-4">
                <div className="mx-auto w-32 h-32 relative">
                  <img
                    src="https://hebbkx1anhila5yf.public.blob.vercel-storage.com/e19b86bd-af7e-4abf-b505-546b32db42bb.jpg-TH0TuHtWG4xWZBAKyfzuKmzT2k1Q0h.jpeg"
                    alt="Safar Al Barakah Logo"
                    className="w-full h-full object-contain"
                  />
                </div>
                <div>
                  <h1 className="text-2xl font-bold text-gray-900">Safar Al Barakah</h1>
                  <p className="text-gray-600">Invoice Management System</p>
                </div>
              </div>

              {/* Main Menu */}
              <Card>
                <CardHeader>
                  <CardTitle className="text-center">Main Menu</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <Button onClick={() => setCurrentView("create")} className="w-full h-12 text-lg" size="lg">
                    <Plus className="mr-2 h-5 w-5" />
                    Create New Invoice
                  </Button>

                  <Button
                    onClick={() => setCurrentView("list")}
                    variant="outline"
                    className="w-full h-12 text-lg"
                    size="lg"
                  >
                    <List className="mr-2 h-5 w-5" />
                    View Invoices
                  </Button>
                </CardContent>
              </Card>

              {/* Company Info Footer */}
              <div className="text-center text-sm text-gray-500 space-y-1">
                <p>114, BK Tower, Lalchand Road, Chawkbazar, Chattogram</p>
                <p>Phone: 01810811400, 01729274382</p>
                <p>Email: info@safaralbarakah.com</p>
              </div>
            </div>
          </div>
        )
    }
  }

  return renderView()
}
