"use client";

import { useState, useEffect } from 'react';
import type { Appointment, Therapist, User } from '../data/sample';

export function useAppointments() {
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [therapists, setTherapists] = useState<Therapist[]>([]);
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    async function fetchData() {
      try {
        setLoading(true);
        setError(null);

        const [appointmentsRes, therapistsRes, usersRes] = await Promise.all([
          fetch('/api/appointments'),
          fetch('/api/therapists'),
          fetch('/api/users')
        ]);

        if (!appointmentsRes.ok || !therapistsRes.ok || !usersRes.ok) {
          throw new Error('Failed to fetch data');
        }

        const [appointmentsData, therapistsData, usersData] = await Promise.all([
          appointmentsRes.json(),
          therapistsRes.json(),
          usersRes.json()
        ]);

        setAppointments(appointmentsData);
        setTherapists(therapistsData);
        setUsers(usersData);
      } catch (err) {
        setError(err instanceof Error ? err.message : 'An error occurred');
        console.error('Error fetching data:', err);
      } finally {
        setLoading(false);
      }
    }

    fetchData();
  }, []);

  return { appointments, therapists, users, loading, error };
}
