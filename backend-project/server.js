const express = require('express');
const bcrypt = require('bcrypt');
const db = require('./db.js');
const app = express();
const port = 3000;
const session = require('express-session');
const cors = require('cors');

const corsOrigins = new Set([
    'http://localhost:5173',
    'http://127.0.0.1:5173',
    'https://web.postman.co',
    'https://app.postman.com',
]);

app.use(cors({
    origin(origin, callback) {
        if (!origin) return callback(null, true);
        if (corsOrigins.has(origin)) return callback(null, true);
        if (/^https?:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/.test(origin)) return callback(null, true);
        return callback(null, false);
    },
    credentials: true,
}));

app.use(express.json());

app.use(session({
    secret: 'yk_company_secret',
    resave: false,
    saveUninitialized: false,
    cookie: {
        httpOnly: true,
        sameSite: 'lax',
        secure: false
    }
}));

function normalizeRole(role) {
    if (!role) return 'customer';
    const cleanRole = String(role).toLowerCase();
    return cleanRole === 'manager' ? 'manager' : 'customer';
}

// ──────────────────────────────────────────────
// USERS  yk_users(userID, userName, password, userRole)
// ──────────────────────────────────────────────
async function createUser(req, res) {
    const userName = req.body.userName;
    const password = req.body.password;
    const userRole = normalizeRole(req.body.userRole);

    if (!userName || !password) {
        return res.status(400).json({ error: 'userName and password are required' });
    }

    try {
        const [existing] = await db.execute('SELECT userID FROM yk_users WHERE userName=?', [userName]);
        if (existing.length) {
            return res.status(409).json({ error: 'Username already registered' });
        }
        const hashedPassword = await bcrypt.hash(password, 10);
        await db.execute(
            'INSERT INTO yk_users(userName, password, userRole) VALUES(?,?,?)',
            [userName, hashedPassword, userRole]
        );
        res.status(201).json({ message: 'User created' });
    } catch (err) {
        console.error('createUser error:', err);
        res.status(500).json({ error: 'Error when creating user' });
    }
}

async function login(req, res) {
    const userName = req.body.userName;
    const password = req.body.password;

    if (!userName || !password) {
        return res.status(400).json({ error: 'userName and password are required' });
    }

    try {
        const [rows] = await db.execute('SELECT * FROM yk_users WHERE userName=?', [userName]);
        if (!rows.length) {
            return res.status(401).json({ error: 'Invalid credentials' });
        }
        const user = rows[0];
        const match = await bcrypt.compare(password, user.password);
        if (!match) {
            return res.status(401).json({ error: 'Invalid credentials' });
        }
        req.session.user = {
            userID: user.userID,
            userName: user.userName,
            userRole: user.userRole
        };
        res.status(200).json({ message: 'Login successful', user: req.session.user });
    } catch (err) {
        console.error('login error:', err);
        res.status(500).json({ error: 'DB error' });
    }
}

function sessionUser(req, res) {
    if (req.session.user) return res.json({ user: req.session.user });
    res.status(401).json({ error: 'Unauthorized' });
}

async function logout(req, res) {
    req.session.destroy((err) => {
        if (err) return res.status(500).json({ error: 'Could not logout' });
        res.status(200).json({ message: 'Logged out successfully' });
    });
}

// ──────────────────────────────────────────────
// BUSES  yk_buses(BusID, plateNumber, totalSeats, busType)
// ──────────────────────────────────────────────
async function getBuses(req, res) {
    try {
        const [rows] = await db.execute('SELECT * FROM yk_buses ORDER BY BusID');
        res.json(rows);
    } catch (err) {
        console.error('getBuses:', err);
        res.status(500).json({ error: 'Failed to list buses' });
    }
}

async function createBus(req, res) {
    const { plateNumber, totalSeats, busType } = req.body;
    try {
        await db.execute(
            'INSERT INTO yk_buses(plateNumber, totalSeats, busType) VALUES(?,?,?)',
            [plateNumber, totalSeats, busType]
        );
        res.status(201).json({ message: 'Bus added' });
    } catch (err) {
        console.error('createBus:', err);
        res.status(500).json({ error: 'Failed to add bus' });
    }
}

async function updateBus(req, res) {
    const id = req.params.id;
    const { plateNumber, totalSeats, busType } = req.body;
    try {
        await db.execute(
            'UPDATE yk_buses SET plateNumber=?, totalSeats=?, busType=? WHERE BusID=?',
            [plateNumber, totalSeats, busType, id]
        );
        res.json({ message: 'Bus updated' });
    } catch (err) {
        console.error('updateBus:', err);
        res.status(500).json({ error: 'Failed to update bus' });
    }
}

async function deleteBus(req, res) {
    const id = req.params.id;
    try {
        await db.execute('DELETE FROM yk_buses WHERE BusID=?', [id]);
        res.json({ message: 'Bus deleted' });
    } catch (err) {
        console.error('deleteBus:', err);
        res.status(500).json({ error: 'Failed to delete bus' });
    }
}

// ──────────────────────────────────────────────
// SCHEDULES  schedules(scheduleID, busID, routeName, departurePoint,
//            destination, departureTime, estimatedArrivalTime,
//            ticketPrice, scheduleStatus)
// ──────────────────────────────────────────────
async function getSchedules(req, res) {
    try {
        const [rows] = await db.execute(`
            SELECT s.*, b.plateNumber, b.totalSeats, b.busType
            FROM schedules s
            LEFT JOIN yk_buses b ON b.BusID = s.busID
            ORDER BY s.scheduleID
        `);
        res.json(rows);
    } catch (err) {
        console.error('getSchedules:', err);
        res.status(500).json({ error: 'Failed to list schedules' });
    }
}

async function createSchedule(req, res) {
    const { busID, routeName, departurePoint, destination, departureTime, estimatedArrivalTime, ticketPrice, scheduleStatus } = req.body;
    try {
        await db.execute(
            `INSERT INTO schedules(busID, routeName, departurePoint, destination, departureTime, estimatedArrivalTime, ticketPrice, scheduleStatus)
             VALUES(?,?,?,?,?,?,?,?)`,
            [busID, routeName, departurePoint, destination, departureTime, estimatedArrivalTime, ticketPrice, scheduleStatus || 'active']
        );
        res.status(201).json({ message: 'Schedule added' });
    } catch (err) {
        console.error('createSchedule:', err);
        res.status(500).json({ error: 'Failed to add schedule' });
    }
}

async function updateSchedule(req, res) {
    const id = req.params.id;
    const { busID, routeName, departurePoint, destination, departureTime, estimatedArrivalTime, ticketPrice, scheduleStatus } = req.body;
    try {
        await db.execute(
            `UPDATE schedules SET busID=?, routeName=?, departurePoint=?, destination=?, departureTime=?, estimatedArrivalTime=?, ticketPrice=?, scheduleStatus=? WHERE scheduleID=?`,
            [busID, routeName, departurePoint, destination, departureTime, estimatedArrivalTime, ticketPrice, scheduleStatus, id]
        );
        res.json({ message: 'Schedule updated' });
    } catch (err) {
        console.error('updateSchedule:', err);
        res.status(500).json({ error: 'Failed to update schedule' });
    }
}

async function deleteSchedule(req, res) {
    const id = req.params.id;
    try {
        await db.execute('DELETE FROM schedules WHERE scheduleID=?', [id]);
        res.json({ message: 'Schedule deleted' });
    } catch (err) {
        console.error('deleteSchedule:', err);
        res.status(500).json({ error: 'Failed to delete schedule' });
    }
}

// ──────────────────────────────────────────────
// BOOKINGS  yk_bookings(bookingID, scheduleID, userID, passengerName,
//           passengerGender, passengerPhone, seatNumber, paymentStatus, bookingDate)
// ──────────────────────────────────────────────
async function getBookings(req, res) {
    try {
        const [rows] = await db.execute(`
            SELECT bk.*, s.routeName, s.departurePoint, s.destination,
                   s.departureTime, s.estimatedArrivalTime, s.ticketPrice, s.scheduleStatus,
                   b.plateNumber, b.busType,
                   u.userName
            FROM yk_bookings bk
            LEFT JOIN schedules s ON s.scheduleID = bk.scheduleID
            LEFT JOIN yk_buses b ON b.BusID = s.busID
            LEFT JOIN yk_users u ON u.userID = bk.userID
            ORDER BY bk.bookingID DESC
        `);
        res.json(rows);
    } catch (err) {
        console.error('getBookings:', err);
        res.status(500).json({ error: 'Failed to list bookings' });
    }
}

async function createBooking(req, res) {
    const { scheduleID, userID, passengerName, passengerGender, passengerPhone, seatNumber, paymentStatus } = req.body;
    try {
        const [existing] = await db.execute(
            'SELECT bookingID FROM yk_bookings WHERE scheduleID=? AND seatNumber=?',
            [scheduleID, seatNumber]
        );
        if (existing.length) {
            return res.status(409).json({ error: 'Seat already booked for this schedule' });
        }
        await db.execute(
            `INSERT INTO yk_bookings(scheduleID, userID, passengerName, passengerGender, passengerPhone, seatNumber, paymentStatus, bookingDate)
             VALUES(?,?,?,?,?,?,?,NOW())`,
            [scheduleID, userID || null, passengerName, passengerGender, passengerPhone, seatNumber, paymentStatus || 'pending']
        );
        res.status(201).json({ message: 'Booking successful' });
    } catch (err) {
        console.error('createBooking:', err);
        res.status(500).json({ error: 'Failed to create booking' });
    }
}

async function deleteBooking(req, res) {
    const id = req.params.id;
    try {
        await db.execute('DELETE FROM yk_bookings WHERE bookingID=?', [id]);
        res.json({ message: 'Booking deleted' });
    } catch (err) {
        console.error('deleteBooking:', err);
        res.status(500).json({ error: 'Failed to delete booking' });
    }
}

async function getBookedSeats(req, res) {
    try {
        const [rows] = await db.execute(
            'SELECT seatNumber FROM yk_bookings WHERE scheduleID=?',
            [req.params.scheduleID]
        );
        res.json(rows.map(r => r.seatNumber));
    } catch (err) {
        console.error('getBookedSeats:', err);
        res.status(500).json({ error: 'Failed to list booked seats' });
    }
}

// SEARCH schedules
async function searchSchedules(req, res) {
    const { departurePoint, destination, date } = req.query;
    try {
        let sql = `
            SELECT s.*, b.plateNumber, b.totalSeats, b.busType
            FROM schedules s
            LEFT JOIN yk_buses b ON b.BusID = s.busID
            WHERE 1=1
        `;
        const params = [];
        if (departurePoint) { sql += ' AND s.departurePoint=?'; params.push(departurePoint); }
        if (destination) { sql += ' AND s.destination=?'; params.push(destination); }
        if (date) { sql += ' AND DATE(s.departureTime)=?'; params.push(date); }
        sql += ' ORDER BY s.departureTime';
        const [rows] = await db.execute(sql, params);
        res.json(rows);
    } catch (err) {
        console.error('searchSchedules:', err);
        res.status(500).json({ error: 'Search failed' });
    }
}

// REPORT: bookings grouped by schedule route
async function getReport(req, res) {
    const { scheduleID } = req.query;
    try {
        let sql = `
            SELECT bk.*, s.routeName, s.departurePoint, s.destination,
                   s.departureTime, s.estimatedArrivalTime, s.ticketPrice,
                   b.plateNumber, b.busType
            FROM yk_bookings bk
            LEFT JOIN schedules s ON s.scheduleID = bk.scheduleID
            LEFT JOIN yk_buses b ON b.BusID = s.busID
        `;
        const params = [];
        if (scheduleID) {
            sql += ' WHERE bk.scheduleID=?';
            params.push(scheduleID);
        }
        sql += ' ORDER BY s.routeName, s.departureTime, bk.seatNumber';
        const [rows] = await db.execute(sql, params);
        res.json(rows);
    } catch (err) {
        console.error('getReport:', err);
        res.status(500).json({ error: 'Failed to generate report' });
    }
}

// ──────────────────────────────────────────────
// ROUTES
// ──────────────────────────────────────────────
app.get('/', (req, res) => {
    res.json({ message: 'YK Company backend running', port });
});

// Auth
app.post('/api/register', createUser);
app.post('/api/login', login);
app.get('/api/session', sessionUser);
app.post('/api/logout', logout);

// Buses
app.get('/api/buses', getBuses);
app.post('/api/buses', createBus);
app.put('/api/buses/:id', updateBus);
app.delete('/api/buses/:id', deleteBus);

// Schedules
app.get('/api/schedules', getSchedules);
app.post('/api/schedules', createSchedule);
app.put('/api/schedules/:id', updateSchedule);
app.delete('/api/schedules/:id', deleteSchedule);

// Bookings
app.get('/api/bookings', getBookings);
app.post('/api/bookings', createBooking);
app.delete('/api/bookings/:id', deleteBooking);
app.get('/api/bookings/seats/:scheduleID', getBookedSeats);

// Search & Report
app.get('/api/search', searchSchedules);
app.get('/api/report', getReport);

app.listen(port, () => {
    console.log(`YK Company server running on port ${port}`);
});
