const BASE = 'http://localhost:3000/api';

async function request(path, options = {}) {
  const res = await fetch(`${BASE}${path}`, {
    credentials: 'include',
    headers: { 'Content-Type': 'application/json' },
    ...options,
  });
  const data = await res.json();
  if (!res.ok) throw { status: res.status, ...data };
  return data;
}

// Auth
export const register = (userName, password, userRole) =>
  request('/register', { method: 'POST', body: JSON.stringify({ userName, password, userRole }) });

export const login = (userName, password) =>
  request('/login', { method: 'POST', body: JSON.stringify({ userName, password }) });

export const getSession = () => request('/session');

export const logout = () => request('/logout', { method: 'POST' });

// Buses
export const getBuses = () => request('/buses');
export const createBus = (data) => request('/buses', { method: 'POST', body: JSON.stringify(data) });
export const updateBus = (id, data) => request(`/buses/${id}`, { method: 'PUT', body: JSON.stringify(data) });
export const deleteBus = (id) => request(`/buses/${id}`, { method: 'DELETE' });

// Schedules
export const getSchedules = () => request('/schedules');
export const createSchedule = (data) => request('/schedules', { method: 'POST', body: JSON.stringify(data) });
export const updateSchedule = (id, data) => request(`/schedules/${id}`, { method: 'PUT', body: JSON.stringify(data) });
export const deleteSchedule = (id) => request(`/schedules/${id}`, { method: 'DELETE' });

// Bookings
export const getBookings = () => request('/bookings');
export const createBooking = (data) => request('/bookings', { method: 'POST', body: JSON.stringify(data) });
export const deleteBooking = (id) => request(`/bookings/${id}`, { method: 'DELETE' });
export const getBookedSeats = (scheduleID) => request(`/bookings/seats/${scheduleID}`);

// Search
export const searchSchedules = (params) => {
  const q = new URLSearchParams(params).toString();
  return request(`/search?${q}`);
};

// Report
export const getReport = (scheduleID) => {
  const q = scheduleID ? `?scheduleID=${scheduleID}` : '';
  return request(`/report${q}`);
};
