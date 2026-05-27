import { useState, useEffect } from 'react';
import * as api from '../api.js';

export default function BusesPage() {
  const [buses, setBuses] = useState([]);
  const [form, setForm] = useState({ plateNumber: '', totalSeats: '', busType: '' });
  const [editId, setEditId] = useState(null);
  const [error, setError] = useState('');
  const [msg, setMsg] = useState('');

  const load = () => api.getBuses().then(setBuses).catch(() => {});

  useEffect(() => { load(); }, []);

  const reset = () => { setForm({ plateNumber: '', totalSeats: '', busType: '' }); setEditId(null); };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(''); setMsg('');
    try {
      if (editId) {
        await api.updateBus(editId, form);
        setMsg('Bus updated');
      } else {
        await api.createBus(form);
        setMsg('Bus added');
      }
      reset();
      load();
    } catch (err) {
      setError(err.error || 'Failed');
    }
  };

  const handleEdit = (bus) => {
    setEditId(bus.BusID);
    setForm({ plateNumber: bus.plateNumber, totalSeats: bus.totalSeats, busType: bus.busType });
  };

  const handleDelete = async (id) => {
    if (!confirm('Delete this bus?')) return;
    try { await api.deleteBus(id); load(); } catch (err) { setError(err.error || 'Failed'); }
  };

  return (
    <div className="p-6 max-w-4xl mx-auto">
      <h2 className="text-xl font-bold mb-4">Manage Buses</h2>
      {error && <p className="text-red-600 text-sm mb-2">{error}</p>}
      {msg && <p className="text-green-600 text-sm mb-2">{msg}</p>}

      <form onSubmit={handleSubmit} className="bg-white p-4 rounded shadow mb-6 grid grid-cols-1 sm:grid-cols-4 gap-3 items-end">
        <div>
          <label className="block text-xs font-medium mb-1">Plate Number</label>
          <input value={form.plateNumber} onChange={(e) => setForm({ ...form, plateNumber: e.target.value })}
            className="w-full border rounded px-2 py-1 text-sm" required />
        </div>
        <div>
          <label className="block text-xs font-medium mb-1">Total Seats</label>
          <input type="number" value={form.totalSeats} onChange={(e) => setForm({ ...form, totalSeats: e.target.value })}
            className="w-full border rounded px-2 py-1 text-sm" required />
        </div>
        <div>
          <label className="block text-xs font-medium mb-1">Bus Type</label>
          <input value={form.busType} onChange={(e) => setForm({ ...form, busType: e.target.value })}
            placeholder="e.g. Coaster, Express" className="w-full border rounded px-2 py-1 text-sm" required />
        </div>
        <div className="flex gap-2">
          <button className="bg-blue-700 text-white px-4 py-1 rounded text-sm hover:bg-blue-800">
            {editId ? 'Update' : 'Add'}
          </button>
          {editId && <button type="button" onClick={reset} className="bg-gray-400 text-white px-3 py-1 rounded text-sm">Cancel</button>}
        </div>
      </form>

      <table className="w-full bg-white rounded shadow text-sm">
        <thead className="bg-gray-100">
          <tr>
            <th className="p-2 text-left">ID</th>
            <th className="p-2 text-left">Plate</th>
            <th className="p-2 text-left">Seats</th>
            <th className="p-2 text-left">Type</th>
            <th className="p-2 text-left">Actions</th>
          </tr>
        </thead>
        <tbody>
          {buses.map((b) => (
            <tr key={b.BusID} className="border-t">
              <td className="p-2">{b.BusID}</td>
              <td className="p-2">{b.plateNumber}</td>
              <td className="p-2">{b.totalSeats}</td>
              <td className="p-2">{b.busType}</td>
              <td className="p-2 flex gap-2">
                <button onClick={() => handleEdit(b)} className="text-blue-700 hover:underline text-xs">Edit</button>
                <button onClick={() => handleDelete(b.BusID)} className="text-red-600 hover:underline text-xs">Delete</button>
              </td>
            </tr>
          ))}
          {!buses.length && (
            <tr><td colSpan="5" className="p-4 text-center text-gray-400">No buses found</td></tr>
          )}
        </tbody>
      </table>
    </div>
  );
}
