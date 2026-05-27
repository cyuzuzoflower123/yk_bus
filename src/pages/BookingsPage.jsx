import { useState, useEffect } from 'react';
import * as api from '../api.js';

export default function BookingsPage() {
  const [bookings, setBookings] = useState([]);
  const [error, setError] = useState('');

  const load = () => api.getBookings().then(setBookings).catch(() => {});

  useEffect(() => { load(); }, []);

  const handleDelete = async (id) => {
    if (!confirm('Delete this booking?')) return;
    try { await api.deleteBooking(id); load(); } catch (err) { setError(err.error || 'Failed'); }
  };

  const fmt = (dt) => dt ? new Date(dt).toLocaleString() : '-';

  return (
    <div className="p-6 max-w-6xl mx-auto">
      <h2 className="text-xl font-bold mb-4">All Bookings</h2>
      {error && <p className="text-red-600 text-sm mb-2">{error}</p>}

      <div className="overflow-x-auto">
        <table className="w-full bg-white rounded shadow text-sm">
          <thead className="bg-gray-100">
            <tr>
              <th className="p-2 text-left">#</th>
              <th className="p-2 text-left">Passenger</th>
              <th className="p-2 text-left">Gender</th>
              <th className="p-2 text-left">Phone</th>
              <th className="p-2 text-left">Route</th>
              <th className="p-2 text-left">From → To</th>
              <th className="p-2 text-left">Departure</th>
              <th className="p-2 text-left">Seat</th>
              <th className="p-2 text-left">Price</th>
              <th className="p-2 text-left">Payment</th>
              <th className="p-2 text-left">Booked</th>
              <th className="p-2 text-left">Actions</th>
            </tr>
          </thead>
          <tbody>
            {bookings.map((b) => (
              <tr key={b.bookingID} className="border-t">
                <td className="p-2">{b.bookingID}</td>
                <td className="p-2">{b.passengerName}</td>
                <td className="p-2">{b.passengerGender}</td>
                <td className="p-2">{b.passengerPhone}</td>
                <td className="p-2">{b.routeName}</td>
                <td className="p-2 whitespace-nowrap">{b.departurePoint} → {b.destination}</td>
                <td className="p-2 whitespace-nowrap">{fmt(b.departureTime)}</td>
                <td className="p-2">{b.seatNumber}</td>
                <td className="p-2">{b.ticketPrice}</td>
                <td className="p-2">
                  <span className={`px-2 py-0.5 rounded text-xs font-medium ${
                    b.paymentStatus === 'paid' ? 'bg-green-100 text-green-700' :
                    b.paymentStatus === 'cancelled' ? 'bg-red-100 text-red-700' :
                    'bg-yellow-100 text-yellow-700'
                  }`}>{b.paymentStatus}</span>
                </td>
                <td className="p-2 whitespace-nowrap">{fmt(b.bookingDate)}</td>
                <td className="p-2">
                  <button onClick={() => handleDelete(b.bookingID)} className="text-red-600 hover:underline text-xs">Delete</button>
                </td>
              </tr>
            ))}
            {!bookings.length && (
              <tr><td colSpan="12" className="p-4 text-center text-gray-400">No bookings found</td></tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
