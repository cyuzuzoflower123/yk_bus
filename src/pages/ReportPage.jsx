import { useState, useEffect, useRef } from 'react';
import * as api from '../api.js';

export default function ReportPage() {
  const [schedules, setSchedules] = useState([]);
  const [selectedSchedule, setSelectedSchedule] = useState('');
  const [reportData, setReportData] = useState([]);
  const [loaded, setLoaded] = useState(false);
  const printRef = useRef();

  useEffect(() => {
    api.getSchedules().then(setSchedules).catch(() => {});
  }, []);

  const handleGenerate = async () => {
    setLoaded(false);
    try {
      const data = await api.getReport(selectedSchedule || undefined);
      setReportData(data);
      setLoaded(true);
    } catch {
      setReportData([]);
      setLoaded(true);
    }
  };

  const handlePrint = () => {
    const content = printRef.current;
    const win = window.open('', '_blank');
    win.document.write(`
      <html><head><title>YK Company - Passenger Report</title>
      <style>
        body { font-family: Arial, sans-serif; padding: 20px; font-size: 13px; }
        h1 { font-size: 20px; margin-bottom: 4px; }
        h2 { font-size: 15px; color: #444; margin: 20px 0 6px 0; border-bottom: 1px solid #ccc; padding-bottom: 4px; }
        table { width: 100%; border-collapse: collapse; margin-bottom: 16px; }
        th, td { border: 1px solid #ccc; padding: 5px 8px; text-align: left; }
        th { background: #f3f3f3; }
        .meta { color: #666; font-size: 12px; }
      </style></head><body>
      ${content.innerHTML}
      </body></html>
    `);
    win.document.close();
    win.print();
  };

  const fmt = (dt) => dt ? new Date(dt).toLocaleString() : '-';

  // Group report by schedule
  const grouped = {};
  reportData.forEach((row) => {
    const key = row.scheduleID;
    if (!grouped[key]) {
      grouped[key] = {
        scheduleID: row.scheduleID,
        routeName: row.routeName,
        departurePoint: row.departurePoint,
        destination: row.destination,
        departureTime: row.departureTime,
        estimatedArrivalTime: row.estimatedArrivalTime,
        ticketPrice: row.ticketPrice,
        plateNumber: row.plateNumber,
        busType: row.busType,
        passengers: []
      };
    }
    grouped[key].passengers.push(row);
  });

  const groups = Object.values(grouped);

  return (
    <div className="p-6 max-w-5xl mx-auto">
      <h2 className="text-xl font-bold mb-4">Passenger Report</h2>

      <div className="bg-white p-4 rounded shadow mb-6 flex flex-wrap items-end gap-3">
        <div className="flex-1 min-w-[200px]">
          <label className="block text-xs font-medium mb-1">Filter by Schedule</label>
          <select value={selectedSchedule} onChange={(e) => setSelectedSchedule(e.target.value)}
            className="w-full border rounded px-2 py-1 text-sm">
            <option value="">All Schedules</option>
            {schedules.map((s) => (
              <option key={s.scheduleID} value={s.scheduleID}>
                {s.routeName} — {s.departurePoint} → {s.destination} ({fmt(s.departureTime)})
              </option>
            ))}
          </select>
        </div>
        <button onClick={handleGenerate} className="bg-blue-700 text-white px-4 py-1 rounded text-sm hover:bg-blue-800">
          Generate Report
        </button>
        {loaded && reportData.length > 0 && (
          <button onClick={handlePrint} className="bg-green-700 text-white px-4 py-1 rounded text-sm hover:bg-green-800">
            🖨 Print
          </button>
        )}
      </div>

      {loaded && (
        <div ref={printRef}>
          <h1 style={{ fontSize: '18px', fontWeight: 'bold', marginBottom: '2px' }}>YK Company — Booked Passengers Report</h1>
          <p className="meta" style={{ color: '#666', fontSize: '12px', marginBottom: '16px' }}>
            Generated: {new Date().toLocaleString()} | Total passengers: {reportData.length}
          </p>

          {groups.length === 0 && (
            <p className="text-gray-400 text-center py-8">No bookings found for the selected filter.</p>
          )}

          {groups.map((g) => (
            <div key={g.scheduleID} className="mb-6">
              <h2 style={{ fontSize: '15px', fontWeight: 'bold', borderBottom: '1px solid #ccc', paddingBottom: '4px', marginBottom: '6px' }}>
                {g.routeName}: {g.departurePoint} → {g.destination}
              </h2>
              <p className="meta" style={{ color: '#666', fontSize: '12px', marginBottom: '8px' }}>
                Bus: {g.plateNumber} ({g.busType}) | Departure: {fmt(g.departureTime)} | Arrival: {fmt(g.estimatedArrivalTime)} | Price: {g.ticketPrice}
              </p>
              <table className="w-full bg-white text-sm" style={{ borderCollapse: 'collapse' }}>
                <thead>
                  <tr className="bg-gray-100">
                    <th style={{ border: '1px solid #ccc', padding: '5px 8px', textAlign: 'left' }}>#</th>
                    <th style={{ border: '1px solid #ccc', padding: '5px 8px', textAlign: 'left' }}>Passenger Name</th>
                    <th style={{ border: '1px solid #ccc', padding: '5px 8px', textAlign: 'left' }}>Gender</th>
                    <th style={{ border: '1px solid #ccc', padding: '5px 8px', textAlign: 'left' }}>Phone</th>
                    <th style={{ border: '1px solid #ccc', padding: '5px 8px', textAlign: 'left' }}>Seat #</th>
                    <th style={{ border: '1px solid #ccc', padding: '5px 8px', textAlign: 'left' }}>Payment</th>
                    <th style={{ border: '1px solid #ccc', padding: '5px 8px', textAlign: 'left' }}>Booking Date</th>
                  </tr>
                </thead>
                <tbody>
                  {g.passengers.map((p, idx) => (
                    <tr key={p.bookingID}>
                      <td style={{ border: '1px solid #ccc', padding: '5px 8px' }}>{idx + 1}</td>
                      <td style={{ border: '1px solid #ccc', padding: '5px 8px' }}>{p.passengerName}</td>
                      <td style={{ border: '1px solid #ccc', padding: '5px 8px' }}>{p.passengerGender}</td>
                      <td style={{ border: '1px solid #ccc', padding: '5px 8px' }}>{p.passengerPhone}</td>
                      <td style={{ border: '1px solid #ccc', padding: '5px 8px' }}>{p.seatNumber}</td>
                      <td style={{ border: '1px solid #ccc', padding: '5px 8px' }}>{p.paymentStatus}</td>
                      <td style={{ border: '1px solid #ccc', padding: '5px 8px' }}>{fmt(p.bookingDate)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
              <p style={{ fontSize: '12px', color: '#666', marginTop: '4px' }}>
                Total passengers for this schedule: {g.passengers.length}
              </p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
