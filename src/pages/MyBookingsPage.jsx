import { useState, useEffect } from 'react';
import { useAuth } from '../AuthContext.jsx';
import * as api from '../api.js';

export default function MyBookingsPage() {
  const { user } = useAuth();
  const [bookings, setBookings] = useState([]);

  useEffect(() => {
    api.getBookings()
      .then((all) => {
        // filter bookings by current user
        const mine = all.filter((b) => b.userID === user?.userID);
        setBookings(mine);
      })
      .catch(() => {});
  }, [user]);

  const handleCancel = async (id) => {
    if (!confirm('Cancel this booking?')) return;
    try { await api.deleteBooking(id); setBookings((prev) => prev.filter((b) => b.bookingID !== id)); } catch {}
  };

  const fmt = (dt) => dt ? new Date(dt).toLocaleString() : '-';

  return (
    <div className="p-6 max-w-5xl mx-auto">
      <h2 className="text-xl font-bold mb-4">My Bookings</h2>

      <div className="overflow-x-auto">
        <table className="w-full bg-white rounded shadow text-sm">
          <thead className="bg-gray-100">
            <tr>
              <th className="p-2 text-left">#</th>
              <th className="p-2 text-left">Passenger</th>
              <th className="p-2 text-left">Route</th>
              <th className="p-2 text-left">From → To</th>
              <th className="p-2 text-left">Departure</th>
              <th className="p-2 text-left">Seat</th>
              <th className="p-2 text-left">Price</th>
              <th className="p-2 text-left">Payment</th>
              <th className="p-2 text-left">Actions</th>
            </tr>
          </thead>
          <tbody>
            {bookings.map((b) => (
              <tr key={b.bookingID} className="border-t">
                <td className="p-2">{b.bookingID}</td>
                <td className="p-2">{b.passengerName}</td>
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
                <td className="p-2">
                  <button onClick={() => handleCancel(b.bookingID)} className="text-red-600 hover:underline text-xs">Cancel</button>
                </td>
              </tr>
            ))}
            {!bookings.length && (
              <tr><td colSpan="9" className="p-4 text-center text-gray-400">No bookings yet</td></tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
