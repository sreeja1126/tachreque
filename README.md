# 💎 Tachreque – Jewellery Management System

A web-based jewellery business management system designed to simplify daily operations such as inventory tracking, purchase management, sales recording, billing, and business reporting.

Tachreque provides a centralized dashboard that helps jewellery shop owners manage their business efficiently through an easy-to-use interface.
## 🎥 Project Demo

Watch the complete demonstration of Tachreque – Jewellery Management System.

https://github.com/user-attachments/assets/ea20f5f8-87f0-4e6d-ab5d-2f8eaeeedd67
## 📌 Project Overview

Managing a jewellery business involves tracking valuable inventory, monitoring gold prices, recording purchases and sales, generating bills, and maintaining accurate business reports.

Traditional manual processes can be time-consuming and prone to errors.

**Tachreque** aims to simplify these operations by bringing essential jewellery management activities together in one platform.

## ✨ Key Features

### 1. Dashboard
- Overview of total revenue and sales.
- Gold stock and purchase summaries.
- Today's business overview.
- Quick access to important modules.

### 2. Inventory Management
- View and manage jewellery inventory.
- Track gold stock.
- Manage opening stock details.

### 3. Purchase Management
- Record jewellery purchases.
- View purchase records.
- Track purchase information.

### 4. Sales Management
- Record sales transactions.
- View sales history.
- Manage sales information.

### 5. Billing and Invoices
- Generate and manage bills.
- View invoice details.
- Print invoices.

### 6. Reports
- View sales reports.
- View purchase reports.
- Filter reports using date ranges.

### 7. Live Gold Price
- Fetch gold spot prices through an external API.
- Display gold price per gram in INR.
- Refresh gold price information.
- Backend caching to reduce unnecessary API requests.

### 8. Authentication
- Owner login and protected routes.
- Customer authentication endpoints.
- OTP endpoints currently use a demo implementation.

## 🛠️ Technology Stack

| Component | Technologies |
|---|---|
| Frontend | React.js, JavaScript |
| Frontend tooling | Vite |
| Styling | CSS, Tailwind CSS |
| Icons | Lucide React |
| Charts | Recharts |
| API integration | Axios |
| Backend | Python, FastAPI |
| API documentation | Swagger UI |
| Gold price API | Gold API |

## 🏗️ Project Architecture

```text
TACHREQUE/
│
├── backend/
│   ├── app/
│   │   ├── main.py
│   │   ├── services/
│   │   │   └── gold_price_service.py
│   │   └── ...
│   └── ...
│
├── frontend/
│   ├── public/
│   ├── src/
│   │   ├── assets/
│   │   ├── App.jsx
│   │   ├── App.css
│   │   ├── index.css
│   │   └── main.jsx
│   ├── package.json
│   └── vite.config.js
│
└── README.md
```

## ⚙️ Installation and Setup

### Prerequisites

Make sure you have installed:

- Python
- Node.js and npm
- Git
- Visual Studio Code (recommended)

### 1. Clone the Repository

```bash
git clone https://github.com/sreeja1126/tachreque.git
```

Navigate into the project:

```bash
cd tachreque
```

### 2. Backend Setup

Open a terminal:

```bash
cd backend
```

Create a virtual environment if one does not already exist:

```bash
python -m venv venv
```

Activate it on Windows:

```bash
venv\Scripts\activate
```

Install the backend dependencies listed in the project's requirements file:

```bash
pip install -r requirements.txt
```

Start the backend server:

```bash
uvicorn app.main:app --reload
```

Backend URL:

`http://127.0.0.1:8000`

Swagger API documentation:

`http://127.0.0.1:8000/docs`

### 3. Frontend Setup

Open a second terminal:

```bash
cd frontend
```

Install dependencies:

```bash
npm install
```

Start the development server:

```bash
npm run dev
```

Frontend URL:

`http://localhost:5173`

Keep both frontend and backend servers running while using the application.

## 🔗 Backend API Endpoints

The following API routes are implemented:

| Module | Endpoint |
|---|---|
| Owner Login | `/api/v1/auth/login` |
| Protected Owner Route | `/api/v1/auth/protected` |
| Customer Protected Route | `/api/v1/customer/auth/protected` |
| Send OTP | `/api/v1/customer/auth/send-otp` |
| Verify OTP | `/api/v1/customer/auth/verify-otp` |
| Billing | `/api/v1/bills` |
| Invoice Details | `/api/v1/bills/{invoice_no}` |
| Dashboard | `/api/v1/dashboard/summary` |
| Gold Price | `/api/v1/gold-price` |
| Inventory | `/api/v1/inventory` |
| Gold Inventory | `/api/v1/inventory/gold` |
| Opening Stock | `/api/v1/inventory/opening-stock` |
| Purchases | `/api/v1/purchases` |
| Sales | `/api/v1/sales` |
| Purchase Reports | `/api/v1/reports/purchases` |
| Sales Reports | `/api/v1/reports/sales` |

All endpoints use the `/api/v1` prefix.

## 🪙 Gold Price Integration

Tachreque integrates with the Gold API to retrieve the current gold spot price in INR.

**API Source:** https://api.gold-api.com/price/XAU/INR

The backend converts the price from troy ounces to grams and caches the response for one hour.

The displayed spot price is a reference price and may differ from the final jewellery selling price due to making charges, taxes, purity, and other factors.

## 🚀 Future Enhancements

- PostgreSQL database integration for persistent data storage.
- Real SMS-based OTP verification.
- Advanced inventory analytics.
- Enhanced business performance reports.
- Improved customer management.
- Additional security and access-control features.

## 🎯 Project Objective

The main objective of Tachreque is to provide a simple, organized, and efficient digital platform for jewellery business management by reducing manual work and improving access to important business information.

## 👩‍💻 Development

Developed as a B.Tech Computer Science and Engineering group project.

**GitHub Repository:**  
https://github.com/sreeja1126/tachreque

---

*Built with 💜 to make jewellery business management simpler and smarter.*
