import { useState } from 'react';
import { useAuth } from '../AuthContext.jsx';
import * as api from '../api.js';

export default function SearchPage() {
  const { user } = useAuth();
  const [departurePoint, setDeparturePoint] = useState('');
  const [destination, setDestination] = useState('');
  const [date, setDate] = useState('');
  const [results, setResults] = useState([]);
  const [searched, setSearched] = useState(false);
  const [error, setError] = useState('');

  // booking modal
  const [booking, setBooking] = useState(null);
  const [bookForm, setBookForm] = useState({ passengerName: '', passengerGender: 'Male', passengerPhone: '', seatNumber: '' });
  const [bookedSeats, setBookedSeats] = useState([]);
  const [bookMsg, setBookMsg] = useState('');
  const [bookErr, setBookErr] = useState('');

  const handleSearch = async (e) => {
    e.preventDefault();
    setError('');
    try {
      const params = {};
      if (departurePoint) params.departurePoint = departurePoint;
      if (destination) params.destination = destination;
      if (date) params.date = date;
      const data = await api.searchSchedules(params);
      setResults(data);
      setSearched(true);
    } catch (err) {
      setError(err.error || 'Search failed');
    }
  };

  const openBook = async (schedule) => {
    setBooking(schedule);
    setBookForm({ passengerName: '', passengerGender: 'Male', passengerPhone: '', seatNumber: '' });
    setBookMsg('');
    setBookErr('');
    try {
      const seats = await api.getBookedSeats(schedule.scheduleID);
      setBookedSeats(seats);
    } catch {
      setBookedSeats([]);
    }
  };

  const handleBook = async (e) => {
    e.preventDefault();
    setBookErr(''); setBookMsg('');
    try {
      await api.createBooking({
        scheduleID: booking.scheduleID,
        userID: user?.userID || null,
        passengerName: bookForm.passengerName,
        passengerGender: bookForm.passengerGender,
        passengerPhone: bookForm.passengerPhone,
        seatNumber: parseInt(bookForm.seatNumber),
        paymentStatus: 'paid'
      });
      setBookMsg('Booking successful!');
      const seats = await api.getBookedSeats(booking.scheduleID);
      setBookedSeats(seats);
    } catch (err) {
      setBookErr(err.error || 'Booking failed');
    }
  };

  const fmt = (dt) => dt ? new Date(dt).toLocaleString() : '-';

  return (
    <div className="p-6 max-w-5xl mx-auto">
      <h2 className="text-xl font-bold mb-4">Search Available Trips</h2>

      <form onSubmit={handleSearch} className="bg-white p-4 rounded shadow mb-6 grid grid-cols-1 sm:grid-cols-4 gap-3 items-end">
        <div>
          <label className="block text-xs font-medium mb-1">From</label>
          <input value={departurePoint} onChange={(e) => setDeparturePoint(e.target.value)}
            placeholder="Departure point" className="w-full border rounded px-2 py-1 text-sm" />
        </div>
        <div>
          <label className="block text-xs font-medium mb-1">To</label>
          <input value={destination} onChange={(e) => setDestination(e.target.value)}
            placeholder="Destination" className="w-full border rounded px-2 py-1 text-sm" />
        </div>
        <div>
          <label className="block text-xs font-medium mb-1">Date</label>
          <input type="date" value={date} onChange={(e) => setDate(e.target.value)}
            className="w-full border rounded px-2 py-1 text-sm" />
        </div>
        <button className="bg-blue-700 text-white px-4 py-1 rounded text-sm hover:bg-blue-800">Search</button>
      </form>

      {error && <p className="text-red-600 text-sm mb-2">{error}</p>}

      {searched && (
        <div className="overflow-x-auto">
          <table className="w-full bg-white rounded shadow text-sm">
            <thead className="bg-gray-100">
              <tr>
                <th className="p-2 text-left">Route</th>
                <th className="p-2 text-left">From</th>
                <th className="p-2 text-left">To</th>
                <th className="p-2 text-left">Bus</th>
                <th className="p-2 text-left">Departure</th>
                <th className="p-2 text-left">Arrival</th>
                <th className="p-2 text-left">Price</th>
                <th className="p-2 text-left">Seats</th>
                <th className="p-2 text-left">Status</th>
                <th className="p-2 text-left"></th>
              </tr>
            </thead>
            <tbody>
              {results.map((s) => (
                <tr key={s.scheduleID} className="border-t">
                  <td className="p-2">{s.routeName}</td>
                  <td className="p-2">{s.departurePoint}</td>
                  <td className="p-2">{s.destination}</td>
                  <td className="p-2">{s.plateNumber} ({s.busType})</td>
                  <td className="p-2 whitespace-nowrap">{fmt(s.departureTime)}</td>
                  <td className="p-2 whitespace-nowrap">{fmt(s.estimatedArrivalTime)}</td>
                  <td className="p-2 font-medium">{s.ticketPrice}</td>
                  <td className="p-2">{s.totalSeats}</td>
                  <td className="p-2">
                    <span className={`px-2 py-0.5 rounded text-xs font-medium ${
                      s.scheduleStatus === 'active' ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'
                    }`}>{s.scheduleStatus}</span>
                  </td>
                  <td className="p-2">
                    {s.scheduleStatus === 'active' && (
                      <button onClick={() => openBook(s)} className="bg-blue-700 text-white px-3 py-1 rounded text-xs hover:bg-blue-800">
                        Book
                      </button>
                    )}
                  </td>
                </tr>
              ))}
              {!results.length && (
                <tr><td colSpan="10" className="p-4 text-center text-gray-400">No schedules found</td></tr>
              )}
            </tbody>
          </table>
        </div>
      )}

      {/* Booking modal */}
      {booking && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50">
          <div className="bg-white rounded shadow-lg p-6 w-full max-w-md relative">
            <button onClick={() => setBooking(null)} className="absolute top-2 right-3 text-gray-400 text-lg">×</button>
            <h3 className="font-bold mb-1">Book a Seat</h3>
            <p className="text-xs text-gray-500 mb-3">
              {booking.routeName}: {booking.departurePoint} → {booking.destination} | {fmt(booking.departureTime)}
            </p>
            {bookedSeats.length > 0 && (
              <p className="text-xs text-red-500 mb-2">Booked seats: {bookedSeats.join(', ')}</p>
            )}
            {bookMsg && <p className="text-green-600 text-sm mb-2">{bookMsg}</p>}
            {bookErr && <p className="text-red-600 text-sm mb-2">{bookErr}</p>}
            <form onSubmit={handleBook} className="space-y-2">
              <input value={bookForm.passengerName} onChange={(e) => setBookForm({ ...bookForm, passengerName: e.target.value })}
                placeholder="Passenger Name" className="w-full border rounded px-2 py-1 text-sm" required />
              <select value={bookForm.passengerGender} onChange={(e) => setBookForm({ ...bookForm, passengerGender: e.target.value })}
                className="w-full border rounded px-2 py-1 text-sm">
                <option value="Male">Male</option>
                <option value="Female">Female</option>
              </select>
              <input value={bookForm.passengerPhone} onChange={(e) => setBookForm({ ...bookForm, passengerPhone: e.target.value })}
                placeholder="Phone Number" className="w-full border rounded px-2 py-1 text-sm" required />
              <input type="number" min="1" max={booking.totalSeats} value={bookForm.seatNumber}
                onChange={(e) => setBookForm({ ...bookForm, seatNumber: e.target.value })}
                placeholder={`Seat (1-${booking.totalSeats})`} className="w-full border rounded px-2 py-1 text-sm" required />
              <button className="w-full bg-blue-700 text-white py-1 rounded text-sm hover:bg-blue-800">Confirm Booking</button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
