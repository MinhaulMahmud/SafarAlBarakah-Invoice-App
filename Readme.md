
<div align="center">
	<img src="./public/placeholder-logo.png" alt="Project Logo" width="120" />
	<h1>Safar Al Barakah Invoice Management System</h1>
	<p>Modern, efficient, and user-friendly invoice management for businesses.</p>
</div>

---

## Table of Contents
- [Overview](#overview)
- [Features](#features)
- [Screenshots](#screenshots)
- [Tech Stack](#tech-stack)
- [Getting Started](#getting-started)
- [Project Structure](#project-structure)
- [Usage](#usage)
- [Folder Structure](#folder-structure)
- [Contributing](#contributing)
- [License](#license)

---

## Overview
Safar Al Barakah Invoice Management System is a full-stack web application designed to streamline the process of creating, managing, and tracking invoices. Built with Next.js and TypeScript, it offers a seamless and intuitive user experience for businesses of all sizes.

---

## Features
- **Dashboard Overview:**
	- View all invoices at a glance with summary statistics.
	- Quick access to recent and pending invoices.
- **Invoice Creation:**
	- User-friendly form to create new invoices with client, item, and payment details.
	- Real-time validation and feedback.
- **Invoice List & Search:**
	- Filter, search, and sort invoices by client, date, status, and more.
	- Paginated and responsive invoice list view.
- **Invoice Details:**
	- Detailed view for each invoice, including line items, totals, and payment status.
	- Download or print invoices as PDF.
- **PDF Generation:**
	- Generate professional, print-ready PDF invoices.
- **Responsive UI:**
	- Fully responsive design for desktop, tablet, and mobile.
- **Modern UI Components:**
	- Built with reusable, accessible components for consistency and maintainability.
- **Persistent Storage:**
	- Invoices are stored in a local SQLite database for fast and reliable access.
- **Theming:**
	- Light and dark mode support.

---

## Screenshots

### Home Page
![Home Page](./screenshots/home.png)

### Invoice Dashboard (with Search & Filter)
![Invoice Dashboard](./screenshots/invoice%20dashboard(include%20search%20filter%20view).png)

### Invoice Demo
![Invoice Demo](./screenshots/invoice%20demo.png)

### Invoice Details (from Search Option)
![Invoice Details](./screenshots/invoice%20details%20from%20search%20option.png)

### Invoice Page
![Invoice Page](./screenshots/invoice%20page.png)

---

## Tech Stack
- **Frontend:** Next.js, React, TypeScript, Tailwind CSS
- **Backend:** Next.js API routes
- **Database:** SQLite (via custom storage in `lib/invoice-storage.ts`)
- **PDF Generation:** Custom utility in `lib/pdf-generator.ts`
- **UI Components:** Custom and reusable components in `components/ui/`

---

## Getting Started

### Prerequisites
- [Node.js](https://nodejs.org/) (v18+ recommended)
- [pnpm](https://pnpm.io/) (or use npm/yarn)

### Installation
```bash
# Clone the repository
$ git clone <your-repo-url>
$ cd safar-al-barakah-invoice

# Install dependencies
$ pnpm install
```

### Running the App
```bash
# Start the development server
$ pnpm dev

# The app will be available at http://localhost:3000
```

### Build for Production
```bash
$ pnpm build
$ pnpm start
```

---

## Project Structure
```
├── app/                # Next.js app directory (pages, layouts, actions)
├── components/         # Reusable React components
│   └── ui/             # UI primitives (buttons, forms, dialogs, etc.)
├── hooks/              # Custom React hooks
├── lib/                # Utilities (DB, PDF, helpers)
├── public/             # Static assets (images, logo)
├── screenshots/        # Project screenshots for documentation
├── styles/             # Global styles
├── types/              # TypeScript type definitions
├── package.json        # Project metadata and scripts
├── tsconfig.json       # TypeScript configuration
└── ...
```

---

## Usage
- **Create Invoice:** Use the dashboard or invoice form to add new invoices. Fill in client, items, and payment details.
- **View & Search:** Use the dashboard to filter and search invoices. Click on any invoice to view details.
- **Download PDF:** On the invoice details page, use the PDF generation feature to download or print invoices.
- **Theme Switch:** Toggle between light and dark mode for your preferred viewing experience.

---

## Folder Structure
- `app/`: Main application logic, routing, and layout.
- `components/`: All React components, including UI primitives and forms.
- `hooks/`: Custom hooks for state and UI logic.
- `lib/`: Database, PDF generation, and utility functions.
- `public/`: Static files and images.
- `screenshots/`: Images used in this README.
- `styles/`: Global CSS and Tailwind configuration.
- `types/`: TypeScript interfaces and types.

---

## Contributing
Contributions are welcome! Please open issues or submit pull requests for improvements, bug fixes, or new features.

---

## License
This project is licensed under the MIT License.
