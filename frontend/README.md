# Vocab Builder Frontend

A modern React + TypeScript frontend for the Vocab Builder application.

## Features

- 🔐 User Authentication (Login & Registration)
- 🎨 Modern, responsive UI
- 🛡️ Protected routes
- ✅ Form validation
- 🔄 API integration with backend

## Tech Stack

- **React 18** - UI library
- **TypeScript** - Type safety
- **Vite** - Build tool
- **React Router** - Routing
- **Axios** - HTTP client

## Project Structure

```
frontend/
├── src/
│   ├── components/       # Reusable UI components
│   │   ├── Button/
│   │   ├── Input/
│   │   └── Select/
│   ├── pages/           # Page components
│   │   ├── Login/
│   │   └── Register/
│   ├── services/        # API services
│   │   └── api.ts
│   ├── types/           # TypeScript type definitions
│   │   └── index.ts
│   ├── utils/           # Utility functions
│   │   └── validation.ts
│   ├── App.tsx          # Main app component
│   ├── main.tsx         # Entry point
│   └── index.css       # Global styles
├── package.json
├── tsconfig.json
└── vite.config.ts
```

## Getting Started

### Prerequisites

- Node.js 18+ and npm/yarn

### Installation

1. Navigate to the frontend directory:
```bash
cd frontend
```

2. Install dependencies:
```bash
npm install
```

3. Start the development server:
```bash
npm run dev
```

The app will be available at `http://localhost:3000`

### Build for Production

```bash
npm run build
```

The built files will be in the `dist` directory.

## Environment Variables

Create a `.env` file in the frontend directory:

```
VITE_API_URL=http://localhost:4327/api
```

If not set, it defaults to `http://localhost:4327/api`.

## API Integration

The frontend is configured to proxy API requests to the backend server running on port 4327. Make sure your backend is running before starting the frontend.

## Pages

- **Login** (`/login`) - User login page
- **Register** (`/register`) - User registration page
- **Dashboard** (`/dashboard`) - Protected dashboard page (placeholder)

## Components

- **Button** - Reusable button component with variants
- **Input** - Form input with validation display
- **Select** - Dropdown select component

