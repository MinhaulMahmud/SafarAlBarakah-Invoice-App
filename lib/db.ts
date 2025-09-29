import Database from "better-sqlite3"
import path from "path"
import fs from "fs"
import type { Invoice, ServiceItem } from "@/types/invoice"

const dbPath = path.join(process.cwd(), "invoices.db")

// Ensure the database file exists
if (!fs.existsSync(dbPath)) {
  fs.writeFileSync(dbPath, "") // Create an empty file if it doesn't exist
}

const db = new Database(dbPath)

// Initialize the database schema
db.exec(`
  CREATE TABLE IF NOT EXISTS invoices (
    invoiceId TEXT PRIMARY KEY,
    customerName TEXT NOT NULL,
    customerPhone TEXT NOT NULL,
    customerAddress TEXT NOT NULL,
    date TEXT NOT NULL,
    totalAmount REAL NOT NULL,
    amountPaid REAL NOT NULL,
    remarks TEXT,
    createdAt TEXT NOT NULL
  );

  CREATE TABLE IF NOT EXISTS service_items (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    invoiceId TEXT NOT NULL,
    serviceType TEXT NOT NULL,
    description TEXT NOT NULL,
    amount REAL NOT NULL,
    FOREIGN KEY (invoiceId) REFERENCES invoices(invoiceId) ON DELETE CASCADE
  );
`)

export function getDb() {
  return db
}

export function generateInvoiceId(primaryService: string, date: string): string {
  const dateStr = date.replace(/-/g, "")
  const stmt = db.prepare(`
    SELECT COUNT(*) as count FROM invoices
    WHERE SUBSTR(invoiceId, 1, INSTR(invoiceId, '-') - 1) = ?
    AND date = ?
  `)
  const result = stmt.get(primaryService.toUpperCase(), date) as { count: number }
  const count = result ? result.count : 0
  const incrementalNumber = (count + 1).toString().padStart(4, "0")
  return `${primaryService.toUpperCase()}-${dateStr}-${incrementalNumber}`
}

export function saveInvoiceToDb(invoice: Invoice) {
  const insertInvoice = db.prepare(`
    INSERT INTO invoices (invoiceId, customerName, customerPhone, customerAddress, date, totalAmount, amountPaid, remarks, createdAt)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
  `)

  const insertServiceItem = db.prepare(`
    INSERT INTO service_items (invoiceId, serviceType, description, amount)
    VALUES (?, ?, ?, ?)
  `)

  db.transaction(() => {
    insertInvoice.run(
      invoice.invoiceId,
      invoice.customerName,
      invoice.customerPhone,
      invoice.customerAddress,
      invoice.date,
      invoice.totalAmount,
      invoice.amountPaid,
      invoice.remarks,
      invoice.createdAt,
    )

    for (const service of invoice.services) {
      insertServiceItem.run(invoice.invoiceId, service.serviceType, service.description, service.amount)
    }
  })()
}

export function getInvoicesFromDb(): Invoice[] {
  const invoicesStmt = db.prepare("SELECT * FROM invoices ORDER BY createdAt DESC")
  const serviceItemsStmt = db.prepare("SELECT * FROM service_items WHERE invoiceId = ?")

  const invoicesData = invoicesStmt.all() as Omit<Invoice, "services">[]

  return invoicesData.map((invoiceRow) => {
    const services = serviceItemsStmt.all(invoiceRow.invoiceId) as ServiceItem[]
    return {
      ...invoiceRow,
      services,
    }
  })
}

export function getInvoiceByIdFromDb(invoiceId: string): Invoice | null {
  const invoiceStmt = db.prepare("SELECT * FROM invoices WHERE invoiceId = ?")
  const invoiceRow = invoiceStmt.get(invoiceId) as Omit<Invoice, "services"> | undefined

  if (!invoiceRow) {
    return null
  }

  const serviceItemsStmt = db.prepare("SELECT * FROM service_items WHERE invoiceId = ?")
  const services = serviceItemsStmt.all(invoiceId) as ServiceItem[]

  return {
    ...invoiceRow,
    services,
  }
}
