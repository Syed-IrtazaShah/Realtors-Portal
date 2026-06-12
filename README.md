# Realtors Portal

A complete Angular 17 application for managing real estate listings with role-based access control.

## Features

- **Visitor Section**: Browse properties, search, view details
- **Authentication**: Login and registration with JWT
- **Seller Dashboard**: Create, edit, and manage property listings
- **Agent Dashboard**: View assigned properties
- **Admin Panel**: Manage categories, locations, users, and approve listings
- **Payments**: PayPal integration UI
- **Mortgage Calculator**: Frontend-only mortgage calculation

## Tech Stack

- Angular 17
- Angular Material
- RxJS
- TypeScript

## Installation

1. Install dependencies:
```bash
npm install
```

2. Start the development server:
```bash
npm start
```

3. Navigate to `http://localhost:4200`

## Project Structure

```
src/app/
├── core/
│   ├── guards/          # Auth and role guards
│   ├── interceptors/    # HTTP interceptors
│   ├── layouts/         # Navbar, sidebar
│   ├── models/          # TypeScript interfaces
│   └── services/        # API services
├── features/
│   ├── auth/            # Login, register
│   ├── visitor/         # Home, search, property detail
│   └── dashboard/       # Seller, agent, admin dashboards
└── shared/
    ├── components/      # Reusable components
    └── pipes/           # Custom pipes
```

## API Configuration

Update the API URL in the service files (default: `http://localhost:3000/api`)

## Routes

- `/visitor/home` - Homepage
- `/visitor/search` - Property search
- `/visitor/property/:id` - Property details
- `/auth/login` - Login
- `/auth/register` - Register
- `/dashboard/seller` - Seller dashboard
- `/dashboard/agent` - Agent dashboard
- `/dashboard/admin` - Admin panel
