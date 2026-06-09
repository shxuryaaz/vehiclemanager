# Vehicle Rental Management System

A full-stack vehicle rental management application built with **React + Tailwind CSS** on the frontend and **Python + Flask** on the backend.

---

## Tech Stack

| Layer | Technology |
|---|---|
| Frontend | React 18, React Router v6, Tailwind CSS, Recharts, Lucide React |
| Backend | Python 3, Flask, Flask-CORS |
| Server | Gunicorn (production) |
| Deployment | Vercel (frontend) + Render (backend) |

---

## Features

- **Dashboard** — Live KPIs: total customers, vehicles, active bookings, revenue. Recent bookings list and charts.
- **Customer Management** — Register, search, and view full rental history per customer.
- **Vehicle Management** — Fleet inventory (Cars, Bikes, Buses) with status tracking. Add new vehicles.
- **Booking** — Browse available vehicles by type, real-time pricing with GST breakdown, confirm bookings.
- **Payments** — Process payments (UPI, Card, Cash, NetBanking), monthly revenue bar chart, transaction history.
- **Invoices** — Auto-generate invoices with GST, late penalty, and damage charges.
- **Returns** — Process vehicle returns, flag overdue rentals, view return history.
- **Maintenance** — Schedule and track service records, mark jobs complete.
- **Reports** — Generate rental, payment, vehicle, customer, and maintenance reports with CSV export.

---

## Project Structure

```
vehiclemanager/
├── backend/
│   ├── api.py              # Flask REST API
│   ├── main.py             # CLI interface
│   ├── system.py           # Core business logic
│   ├── requirements.txt
│   ├── data/               # JSON data files (seed data included)
│   ├── models/             # OOP models (Customer, Vehicle, Booking, etc.)
│   └── utils/              # Custom exceptions and decorators
├── frontend/
│   ├── src/
│   │   ├── pages/          # All 11 dashboard pages
│   │   ├── components/     # Layout, shared UI components
│   │   ├── hooks/          # useApi custom hook
│   │   └── api.js          # Centralized API client
│   ├── vercel.json         # SPA routing config
│   └── vite.config.js      # Dev proxy config
├── render.yaml             # Render deployment config
└── .gitignore
```

---

## Running Locally

### Prerequisites
- Python 3.10+
- Node.js 18+

### Backend

```bash
cd backend
pip install -r requirements.txt
python api.py
# API runs at http://localhost:5000
```

Or run the CLI instead:
```bash
python main.py
```

### Frontend

```bash
cd frontend
npm install
npm run dev
# App runs at http://localhost:5173
```

The Vite dev server proxies all `/api` requests to `http://localhost:5000` automatically — no CORS issues.

---

## Deployment

### Backend → Render

1. Go to [render.com](https://render.com) → **New Web Service** → connect this repo
2. Render will auto-detect `render.yaml`. Confirm these settings:
   - **Build Command:** `pip install -r backend/requirements.txt`
   - **Start Command:** `cd backend && gunicorn api:app --workers 1 --threads 2 --timeout 120`
3. Add environment variable:
   - `ALLOWED_ORIGINS` = `https://your-app.vercel.app`
4. Deploy and copy the Render URL (e.g. `https://vrm-backend.onrender.com`)

### Frontend → Vercel

1. Go to [vercel.com](https://vercel.com) → **New Project** → import this repo
2. Set **Root Directory** to `frontend`
3. Add environment variable:
   - `VITE_API_URL` = `https://vrm-backend.onrender.com`
4. Deploy

> **Note:** Render's free tier has an ephemeral filesystem — data resets on each redeploy. The `backend/data/` seed files ensure the demo always starts populated. For persistent storage, enable Render's Disk add-on.

---

## Python OOP Concepts Used

This project was built to demonstrate core Python OOP principles:

| Concept | Where Used |
|---|---|
| Abstract Classes (`abc.ABC`) | `Vehicle`, `Person` base classes |
| Inheritance | `Car`, `Bike`, `Bus` extend `Vehicle`; `Customer`, `Employee` extend `Person` |
| Encapsulation | Double-underscore private attributes throughout all models |
| Polymorphism | `calculate_rent()` overridden differently in Car, Bike, Bus |
| Class & Static Methods | `Vehicle.calculate_gst()`, `Booking.get_rental_statistics()` |
| Magic Methods | `__str__`, `__repr__`, `__len__` on all models |
| Decorators | `@log_booking`, `@log_payment`, `@log_return`, `@log_report` |
| Generators | `rental_report_generator()` in `report.py` |
| Recursion | `_search_customer_recursive()`, `_search_vehicle_recursive()` in `system.py` |
| Custom Exceptions | 8 domain-specific exceptions in `utils/exceptions.py` |
| JSON File Handling | `save_data()` / `load_data()` in `system.py` |

---

## API Endpoints

| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/dashboard` | KPIs and recent bookings |
| GET/POST | `/api/customers` | List / register customers |
| GET/PUT | `/api/customers/<id>` | Get / update customer |
| GET/POST | `/api/vehicles` | List / add vehicles |
| GET | `/api/vehicles/available` | Available vehicles only |
| GET/POST | `/api/bookings` | List / create bookings |
| DELETE | `/api/bookings/<id>` | Cancel booking |
| GET/POST | `/api/payments` | List / process payments |
| POST | `/api/payments/<id>/refund` | Refund a payment |
| GET/POST | `/api/invoices` | List / generate invoices |
| POST | `/api/returns` | Process vehicle return |
| GET/POST | `/api/maintenance` | List / schedule maintenance |
| PUT | `/api/maintenance/<id>/complete` | Mark service complete |
| GET | `/api/reports/<type>` | Generate report (`rental`, `payment`, `vehicle`, `customer`, `maintenance`) |
