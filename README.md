# OmniStore: A Multi-Tenant E-commerce Platform

OmniStore is a full-stack web application built with a .NET 9 backend and a ReactJS frontend. It allows users to register, create, and manage their own simple, independent online stores. This project is designed to showcase modern full-stack development practices, including a multi-tenant architecture, a clean separation of concerns, and secure API design.

It serves as a portfolio piece for software engineering candidates, demonstrating practical skills in building a feature-complete application from the ground up.

## Documentation

For detailed implementation details, see the following documentation files:

- [Complete Project Documentation](./OmniStore_Documentation.md) - Comprehensive technical overview
- [Frontend Implementation Guide](./OmniStore_Frontend_Guide.md) - Detailed frontend implementation
- [Backend Implementation Guide](./OmniStore_Backend_Guide.md) - Detailed backend implementation

## Live Demo

[Link to your deployed frontend]

[Link to your deployed backend API documentation (e.g., Swagger UI)]

## Features

### Store Owner Features (Tenant)
- **Secure Registration & Login:** Users can create an account to get their own store.
- **Store Dashboard:** A protected area for managing their store.
- **Product Management:** Full CRUD (Create, Read, Update, Delete) functionality for their products. Each product includes a name, description, price, and image URL.
- **Unique Store URL:** Each store is accessible via a unique, shareable URL (e.g., `yourapp.com/store/my-cool-shop`).

### Customer Features (Public)
- **Public Storefronts:** Anyone can browse products on the individual store pages.
- **Product Listings:** View all products available in a specific store.
- **Shopping Cart:** Add products to a cart, view the cart, and update quantities.
- **Simple Checkout Process:** A simulated checkout form to "place an order" (no real payment processing).

## Technology Stack

| Area              | Technology                                        |
| ----------------- | ------------------------------------------------- |
| **Backend**       | .NET 8 Web API (C#)                               |
| **Frontend**      | ReactJS (with Create React App)                   |
| **Database**      | Microsoft SQL Server (with Entity Framework Core) |
| **Authentication**| .NET Core Identity                                |
| **Styling**       | Bootstrap 5 & Pure CSS                            |

## Architectural Overview: Simplified Multi-Tenancy

This project uses a simple but effective multi-tenancy architecture: **a shared database with a tenant identifier**.

- A `Tenants` table holds information for each registered store.
- The `AspNetUsers` table (from .NET Identity) is extended with a `TenantId` foreign key.
- All tenant-specific data tables (e.g., `Products`) also include a `TenantId` foreign key.
- The backend API is designed to be **tenant-aware**. It uses the authenticated user's claims to automatically filter all database queries by their `TenantId`, guaranteeing that one store owner can never access another's data.

## Project Structure

The repository is organized into two main folders: `backend` and `frontend`, ensuring a clean separation of concerns.

```plaintext
omnistore-project/
├── backend/
│   └── OmniStore.Api/
│       ├── Controllers/  # API endpoints
│       ├── Data/         # DbContext and migrations
│       ├── DTOs/         # Data Transfer Objects for API requests/responses
│       ├── Models/       # Core database entities (Product, Tenant)
│       └── Program.cs    # Service registration and middleware pipeline
├── frontend/
│   ├── public/           # Static assets, index.html, Bootstrap CSS link
│   ├── src/
│   │   ├── components/   # Reusable UI components
│   │   ├── contexts/     # Global state management (AuthContext)
│   │   ├── pages/        # Top-level page components
│   │   ├── App.js        # Main component with routing
│   │   ├── App.css       # Global custom styles
│   │   └── index.js      # Application entry point
└── README.md