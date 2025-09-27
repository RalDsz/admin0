"use client";

import { useMemo, useState } from "react";
import type { Appointment, Therapist, User } from "../data/sample";

function formatDateKey(date: Date): string {
  return date.toISOString().slice(0, 10);
}

function getDaysInMonth(year: number, monthIndexZeroBased: number): number {
  return new Date(year, monthIndexZeroBased + 1, 0).getDate();
}

type Props = {
  appointments: Appointment[];
  therapists: Therapist[];
  users: User[];
};

export default function MiniCalendar({ appointments, therapists, users }: Props) {
  const today = new Date();
  const [cursor, setCursor] = useState<Date>(new Date(today.getFullYear(), today.getMonth(), 1));
  const [selected, setSelected] = useState<string>(formatDateKey(today));

  const apptsByDate = useMemo(() => {
    const map = new Map<string, Appointment[]>();
    for (const a of appointments) {
      const list = map.get(a.date) ?? [];
      list.push(a);
      map.set(a.date, list);
    }
    return map;
  }, [appointments]);

  // Create lookup maps for therapists and users
  const therapistMap = useMemo(() => {
    const map = new Map<string, Therapist>();
    therapists.forEach(t => map.set(t.id, t));
    return map;
  }, [therapists]);

  const userMap = useMemo(() => {
    const map = new Map<string, User>();
    users.forEach(u => map.set(u.id, u));
    return map;
  }, [users]);

  const year = cursor.getFullYear();
  const month = cursor.getMonth();
  const firstDay = new Date(year, month, 1).getDay();
  const days = getDaysInMonth(year, month);

  const cells: { label: string; key: string | null }[] = [];
  for (let i = 0; i < firstDay; i++) cells.push({ label: "", key: null });
  for (let d = 1; d <= days; d++) {
    const dateStr = `${year}-${String(month + 1).padStart(2, "0")}-${String(d).padStart(2, "0")}`;
    cells.push({ label: String(d), key: dateStr });
  }

  const selectedAppts = apptsByDate.get(selected) || [];

  return (
    <div className="w-full h-full rounded-xl border border-black/10 dark:border-white/10 bg-white dark:bg-[#0a0a0a] p-4">
      <div className="flex items-center justify-between mb-2">
        <h3 className="text-lg font-semibold">Grid calendar</h3>
        <div className="flex items-center gap-2">
          <button className="rounded border px-2 py-1 text-sm" onClick={() => setCursor(new Date(year, month - 1, 1))}>&larr;</button>
          <div className="text-sm font-medium">
            {cursor.toLocaleString(undefined, { month: "long", year: "numeric" })}
          </div>
          <button className="rounded border px-2 py-1 text-sm" onClick={() => setCursor(new Date(year, month + 1, 1))}>&rarr;</button>
        </div>
      </div>

      <div className="grid grid-cols-7 gap-1 text-xs mb-2 text-black/60 dark:text-white/60">
        {['Sun','Mon','Tue','Wed','Thu','Fri','Sat'].map((d) => (
          <div key={d} className="text-center">{d}</div>
        ))}
      </div>

      <div className="grid grid-cols-7 gap-1">
        {cells.map((c, idx) => {
          const has = c.key ? apptsByDate.has(c.key) : false;
          const isSelected = c.key === selected;
          return (
            <button
              key={idx}
              className={`aspect-square rounded border text-sm flex items-center justify-center transition-colors ${
                isSelected ? 'bg-blue-600 text-white border-blue-600' : 'hover:bg-black/5 dark:hover:bg-white/10'
              } ${has ? 'relative after:content-["•"] after:absolute after:bottom-1 after:text-blue-600 after:text-base' : ''}`}
              disabled={!c.key}
              onClick={() => c.key && setSelected(c.key)}
            >
              {c.label}
            </button>
          );
        })}
      </div>

      <div className="mt-4">
        <div className="text-sm font-semibold mb-1">Appointments on {selected}</div>
        {selectedAppts.length === 0 ? (
          <div className="text-sm text-black/60 dark:text-white/60">No appointments</div>
        ) : (
          <ul className="space-y-2">
            {selectedAppts.map((a) => {
              const therapist = therapistMap.get(a.therapist);
              const user = userMap.get(a.child);
              return (
                <li key={a.id} className="rounded border p-2 text-sm">
                  <div className="flex items-center justify-between mb-1">
                    <div className="font-medium">{a.startTime} - {a.endTime}</div>
                    <span className={`text-xs px-2 py-1 rounded-full border capitalize ${
                      a.status === 'scheduled' ? 'border-green-600 text-green-600' :
                      a.status === 'completed' ? 'border-blue-600 text-blue-600' :
                      a.status === 'cancelled' ? 'border-red-600 text-red-600' :
                      'border-yellow-600 text-yellow-600'
                    }`}>
                      {a.status}
                    </span>
                  </div>
                  <div className="text-black/70 dark:text-white/70">
                    {a.mode === 'virtual' ? '🌐 Virtual' : '🏥 In-person'}
                    {a.meetingLink && a.mode === 'virtual' && (
                      <a href={a.meetingLink} target="_blank" rel="noopener noreferrer" className="ml-2 text-blue-600 hover:underline">
                        Join Meeting
                      </a>
                    )}
                  </div>
                  <div className="text-black/60 dark:text-white/60">
                    with {therapist?.name || 'Unknown Therapist'}
                  </div>
                  {a.notes && (
                    <div className="text-black/60 dark:text-white/60 text-xs mt-1">
                      Note: {a.notes}
                    </div>
                  )}
                </li>
              );
            })}
          </ul>
        )}
      </div>
    </div>
  );
}
