import { useState, useEffect } from 'react';
import * as api from '../api.js';

const emptyForm = {
  busID: '', routeName: '', departurePoint: '', destination: '',
  departureTime: '', estimatedArrivalTime: '', ticketPrice: '', scheduleStatus: 'active'
};

export default function SchedulesPage() {
  const [schedules, setSchedules] = useState([]);
  const [buses, setBuses] = useState([]);
  const [form, setForm] = useState({ ...emptyForm });
  const [editId, setEditId] = useState(null);
  const [error, setError] = useState('');
  const [msg, setMsg] = useState('');

  const load = () => {
    api.getSchedules().then(setSchedules).catch(() => {});
    api.getBuses().then(setBuses).catch(() => {});
  };

  useEffect(() => { load(); }, []);

  const reset = () => { setForm({ ...emptyForm }); setEditId(null); };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(''); setMsg('');
    try {
      if (editId) {
        await api.updateSchedule(editId, form);
        setMsg('Schedule updated');
      } else {
        await api.createSchedule(form);
        setMsg('Schedule added');
      }
      reset();
      load();
    } catch (err) {
      setError(err.error || 'Failed');
    }
  };

  const handleEdit = (s) => {
    setEditId(s.scheduleID);
    setForm({
      busID: s.busID,
      routeName: s.routeName,
      departurePoint: s.departurePoint,
      destination: s.destination,
      departureTime: s.departureTime ? s.departureTime.slice(0, 16) : '',
      estimatedArrivalTime: s.estimatedArrivalTime ? s.estimatedArrivalTime.slice(0, 16) : '',
      ticketPrice: s.ticketPrice,
      scheduleStatus: s.scheduleStatus
    });
  };

  const handleDelete = async (id) => {
    if (!confirm('Delete this schedule?')) return;
    try { await api.deleteSchedule(id); load(); } catch (err) { setError(err.error || 'Failed'); }
  };

  const fmt = (dt) => dt ? new Date(dt).toLocaleString() : '-';

  return (
    <div className="p-6 max-w-6xl mx-auto">
      <h2 className="text-xl font-bold mb-4">Manage Schedules</h2>
      {error && <p className="text-red-600 text-sm mb-2">{error}</p>}
      {msg && <p className="text-green-600 text-sm mb-2">{msg}</p>}

      <form onSubmit={handleSubmit} className="bg-white p-4 rounded shadow mb-6 grid grid-cols-1 sm:grid-cols-4 gap-3 items-end">
        <div>
          <label className="block text-xs font-medium mb-1">Bus</label>
          <select value={form.busID} onChange={(e) => setForm({ ...form, busID: e.target.value })}
            className="w-full border rounded px-2 py-1 text-sm" required>
            <option value="">-- select --</option>
            {buses.map((b) => <option key={b.BusID} value={b.BusID}>{b.plateNumber} ({b.busType})</option>)}
          </select>
        </div>
        <div>
          <label className="block text-xs font-medium mb-1">Route Name</label>
          <input value={form.routeName} onChange={(e) => setForm({ ...form, routeName: e.target.value })}
            className="w-full border rounded px-2 py-1 text-sm" required />
        </div>
        <div>
          <label className="block text-xs font-medium mb-1">Departure Point</label>
          <input value={form.departurePoint} onChange={(e) => setForm({ ...form, departurePoint: e.target.value })}
            className="w-full border rounded px-2 py-1 text-sm" required />
        </div>
        <div>
          <label className="block text-xs font-medium mb-1">Destination</label>
          <input value={form.destination} onChange={(e) => setForm({ ...form, destination: e.target.value })}
            className="w-full border rounded px-2 py-1 text-sm" required />
        </div>
        <div>
          <label className="block text-xs font-medium mb-1">Departure Time</label>
          <input type="datetime-local" value={form.departureTime} onChange={(e) => setForm({ ...form, departureTime: e.target.value })}
            className="w-full border rounded px-2 py-1 text-sm" required />
        </div>
        <div>
          <label className="block text-xs font-medium mb-1">Est. Arrival</label>
          <input type="datetime-local" value={form.estimatedArrivalTime} onChange={(e) => setForm({ ...form, estimatedArrivalTime: e.target.value })}
            className="w-full border rounded px-2 py-1 text-sm" required />
        </div>
        <div>
          <label className="block text-xs font-medium mb-1">Ticket Price</label>
          <input type="number" step="0.01" value={form.ticketPrice} onChange={(e) => setForm({ ...form, ticketPrice: e.target.value })}
            className="w-full border rounded px-2 py-1 text-sm" required />
        </div>
        <div>
          <label className="block text-xs font-medium mb-1">Status</label>
          <select value={form.scheduleStatus} onChange={(e) => setForm({ ...form, scheduleStatus: e.target.value })}
            className="w-full border rounded px-2 py-1 text-sm">
            <option value="active">Active</option>
            <option value="cancelled">Cancelled</option>
            <option value="completed">Completed</option>
          </select>
        </div>
        <div className="flex gap-2 sm:col-span-4">
          <button className="bg-blue-700 text-white px-4 py-1 rounded text-sm hover:bg-blue-800">
            {editId ? 'Update' : 'Add'}
          </button>
          {editId && <button type="button" onClick={reset} className="bg-gray-400 text-white px-3 py-1 rounded text-sm">Cancel</button>}
        </div>
      </form>

      <div className="overflow-x-auto">
        <table className="w-full bg-white rounded shadow text-sm">
          <thead className="bg-gray-100">
            <tr>
              <th className="p-2 text-left">ID</th>
              <th className="p-2 text-left">Bus</th>
              <th className="p-2 text-left">Route</th>
              <th className="p-2 text-left">From</th>
              <th className="p-2 text-left">To</th>
              <th className="p-2 text-left">Departure</th>
              <th className="p-2 text-left">Arrival</th>
              <th className="p-2 text-left">Price</th>
              <th className="p-2 text-left">Status</th>
              <th className="p-2 text-left">Actions</th>
            </tr>
          </thead>
          <tbody>
            {schedules.map((s) => (
              <tr key={s.scheduleID} className="border-t">
                <td className="p-2">{s.scheduleID}</td>
                <td className="p-2">{s.plateNumber || s.busID}</td>
                <td className="p-2">{s.routeName}</td>
                <td className="p-2">{s.departurePoint}</td>
                <td className="p-2">{s.destination}</td>
                <td className="p-2 whitespace-nowrap">{fmt(s.departureTime)}</td>
                <td className="p-2 whitespace-nowrap">{fmt(s.estimatedArrivalTime)}</td>
                <td className="p-2">{s.ticketPrice}</td>
                <td className="p-2">
                  <span className={`px-2 py-0.5 rounded text-xs font-medium ${
                    s.scheduleStatus === 'active' ? 'bg-green-100 text-green-700' :
                    s.scheduleStatus === 'cancelled' ? 'bg-red-100 text-red-700' :
                    'bg-gray-100 text-gray-700'
                  }`}>{s.scheduleStatus}</span>
                </td>
                <td className="p-2 flex gap-2">
                  <button onClick={() => handleEdit(s)} className="text-blue-700 hover:underline text-xs">Edit</button>
                  <button onClick={() => handleDelete(s.scheduleID)} className="text-red-600 hover:underline text-xs">Delete</button>
                </td>
              </tr>
            ))}
            {!schedules.length && (
              <tr><td colSpan="10" className="p-4 text-center text-gray-400">No schedules found</td></tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
