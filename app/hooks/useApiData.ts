import { useState, useEffect } from 'react';
import type { Appointment, Therapist, User } from '../data/sample';

export function useApiData() {
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [therapists, setTherapists] = useState<Therapist[]>([]);
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    async function fetchData() {
      try {
        setLoading(true);
        const [appointmentsRes, therapistsRes, usersRes] = await Promise.all([
          fetch('/api/appointments'),
          fetch('/api/therapists'),
          fetch('/api/users')
        ]);

        if (!appointmentsRes.ok || !therapistsRes.ok || !usersRes.ok) {
          throw new Error('Failed to fetch data from API');
        }

        const [appointmentsData, therapistsData, usersData] = await Promise.all([
          appointmentsRes.json(),
          therapistsRes.json(),
          usersRes.json()
        ]);

        setAppointments(appointmentsData);
        setTherapists(therapistsData);
        setUsers(usersData);
        setError(null);
      } catch (err) {
        console.error('Error fetching data:', err);
        setError('Failed to load data. Using sample data instead.');
        // Fallback to sample data
        const { appointments: sampleAppointments, therapists: sampleTherapists, users: sampleUsers } = await import('../data/sample');
        setAppointments(sampleAppointments);
        setTherapists(sampleTherapists);
        setUsers(sampleUsers);
      } finally {
        setLoading(false);
      }
    }

    fetchData();
  }, []);

  return { appointments, therapists, users, loading, error };
}
