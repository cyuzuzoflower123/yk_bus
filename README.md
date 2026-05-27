# YK Company - Bus Booking System

## Project Structure

```
├── backend-project/       # Node.js Express backend
│   ├── db.js             # MySQL database connection
│   ├── server.js         # Express API server
│   ├── schema.sql        # Database schema
│   └── package.json      # Backend dependencies
│
├── src/                  # Frontend (React + Vite + Tailwind)
│   ├── api.js            # API client
│   ├── AuthContext.jsx   # Authentication context
│   ├── App.jsx           # Main app with routing
│   ├── main.jsx          # Entry point
│   ├── index.css         # Tailwind CSS
│   ├── components/
│   │   └── Navbar.jsx
│   └── pages/
│       ├── LoginPage.jsx
│       ├── RegisterPage.jsx
│       ├── BusesPage.jsx       # Manager: CRUD buses
│       ├── SchedulesPage.jsx   # Manager: CRUD schedules
│       ├── BookingsPage.jsx    # Manager: View all bookings
│       ├── ReportPage.jsx      # Manager: Passenger report by schedule
│       ├── SearchPage.jsx      # Customer: Search & book trips
│       └── MyBookingsPage.jsx  # Customer: View own bookings
```

## Setup

### Backend
```bash
cd backend-project
npm install
# Import schema.sql into MySQL
node server.js
```

### Frontend
```bash
npm install
npm run dev
```

## Database Tables
1. **yk_users** - userID, userName, password, userRole
2. **yk_buses** - BusID, plateNumber, totalSeats, busType
3. **schedules** - scheduleID, busID, routeName, departurePoint, destination, departureTime, estimatedArrivalTime, ticketPrice, scheduleStatus
4. **yk_bookings** - bookingID, scheduleID, userID, passengerName, passengerGender, passengerPhone, seatNumber, paymentStatus, bookingDate
