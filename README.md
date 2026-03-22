# Commonwealth Tractors Sales App

Field Sales Management System for Mahindra Tractors dealerships.

## Features

- **Dashboard**: Monthly metrics, follow-ups, and quick actions
- **Add Existing Tractor Owner**: Capture customer and tractor details with geo-location
- **New Enquiry**: Create new customer enquiries with search functionality
- **Admin Panel**: User management, password reset, and access control
- **Login System**: Role-based authentication with forced password change

## Getting Started

### Installation

```bash
npm install
```

### Development

```bash
npm run dev
```

The app will open at `http://localhost:3000`

### Build for Production

```bash
npm run build
```

## Default Admin Login

- **Username**: `admin`
- **Password**: `admin123`

## Project Structure

```
mahindra-tractor-sales/
├── src/
│   ├── pages/
│   │   ├── Dashboard.jsx       # Main dashboard
│   │   ├── Login.jsx           # Login page
│   │   ├── Admin.jsx           # Admin panel
│   │   ├── AddExistingOwner.jsx # Add existing owner form
│   │   └── NewEnquiry.jsx      # New enquiry form
│   ├── App.jsx                 # Main app router
│   ├── main.jsx               # Entry point
│   └── index.css              # Global styles
├── public/
│   └── mahindra-logo.png      # Mahindra logo
└── package.json
```

## Technologies

- React 19
- React Router DOM
- Vite
- CSS3

## License

Private - Commonwealth Tractors
