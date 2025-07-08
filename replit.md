# QuickBooks-Style Financial Management Application

## Overview

This is a full-stack financial management application built with React and Express, designed to mimic QuickBooks' interface and functionality. The application provides transaction management, account reconciliation, and financial review capabilities with a modern, responsive design.

## System Architecture

### Frontend Architecture
- **Framework**: React 18 with TypeScript
- **Build Tool**: Vite for fast development and optimized production builds
- **UI Framework**: Tailwind CSS with shadcn/ui component library
- **State Management**: TanStack Query (React Query) for server state management
- **Routing**: Wouter for lightweight client-side routing
- **Styling**: Tailwind CSS with custom QuickBooks-inspired color scheme

### Backend Architecture
- **Runtime**: Node.js with Express.js
- **Language**: TypeScript with ESM modules
- **Database**: PostgreSQL with Drizzle ORM
- **Database Provider**: Neon Database (@neondatabase/serverless)
- **API Pattern**: RESTful API with Express routes
- **Development**: Hot reload with Vite integration

## Key Components

### Database Schema
- **Users**: Authentication and user management
- **Transactions**: Financial transactions with categories, amounts, and status tracking
- **Bank Accounts**: Account management with balances and sync dates
- **Data Storage**: Currently using in-memory storage with plans for PostgreSQL integration

### API Endpoints
- `GET /api/transactions` - Retrieve all transactions
- `GET /api/transactions/needs-attention` - Get transactions requiring review
- `GET /api/bank-accounts` - Fetch bank account information
- `PATCH /api/transactions/:id` - Update transaction details

### UI Components
- **Dashboard**: Main application interface with sidebar navigation
- **Books Review**: Transaction review and reconciliation interface
- **Sidebar**: Collapsible navigation with QuickBooks-style branding
- **TopBar**: Search functionality and user controls
- **shadcn/ui**: Comprehensive component library for consistent UI elements

## Data Flow

1. **Client Requests**: React components use TanStack Query to fetch data from API endpoints
2. **API Processing**: Express routes handle requests and interact with storage layer
3. **Data Storage**: In-memory storage implementation with interface for future database integration
4. **Response Handling**: JSON responses with error handling and logging middleware
5. **UI Updates**: React Query manages caching and automatic re-fetching

## External Dependencies

### Frontend Dependencies
- **UI Components**: Radix UI primitives for accessible components
- **State Management**: TanStack Query for server state synchronization
- **Styling**: Tailwind CSS with class-variance-authority for component variants
- **Form Handling**: React Hook Form with Zod validation
- **Date Handling**: date-fns for date manipulation

### Backend Dependencies
- **Database**: Drizzle ORM with PostgreSQL dialect
- **Session Management**: connect-pg-simple for PostgreSQL session storage
- **Validation**: Zod schemas for type-safe data validation
- **Development**: tsx for TypeScript execution and hot reload

## Deployment Strategy

### Development
- **Frontend**: Vite dev server with hot module replacement
- **Backend**: Express server with TypeScript compilation via tsx
- **Database**: Environment-based DATABASE_URL configuration
- **Development Tools**: Replit integration with runtime error overlay

### Production
- **Build Process**: Vite builds client assets, esbuild compiles server code
- **Asset Serving**: Express serves static files from dist/public
- **Database**: PostgreSQL connection via DATABASE_URL environment variable
- **Process Management**: Node.js production server with proper error handling

### Configuration
- **Environment**: NODE_ENV-based configuration
- **Database**: Drizzle configuration with migration support
- **TypeScript**: Shared type definitions between client and server
- **Path Aliases**: Configured for clean imports across the application

## Changelog

Changelog:
- July 07, 2025. Initial setup
- July 08, 2025. Enhanced 1099 management UI with cleaner layout, vendor notification banner, and reorganized controls

## User Preferences

Preferred communication style: Simple, everyday language.