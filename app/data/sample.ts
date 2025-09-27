export type StressPoint = {
  timestampIso: string;
  score: number; // 0-100
};

export type AlertItem = {
  id: string;
  title: string;
  detail?: string;
  createdAtIso: string;
};

export type PriorityCase = {
  id: string;
  name: string;
  severity: 'low' | 'medium' | 'high' | 'critical';
  summary: string;
  updatedAtIso: string;
};

// MongoDB appointment structure
export type Appointment = {
  id: string;
  child: string; // user ID
  therapist: string; // therapist ID
  date: string; // YYYY-MM-DD
  startTime: string; // "11:00 AM"
  endTime: string; // "11:30 AM"
  duration: number; // minutes
  status: 'scheduled' | 'completed' | 'cancelled' | 'rescheduled';
  mode: 'virtual' | 'in-person';
  meetingLink?: string;
  notes?: string;
  reminderSent: boolean;
  createdAt: string; // ISO string
  updatedAt: string; // ISO string
};

// MongoDB therapist structure
export type Therapist = {
  id: string;
  name: string;
  profilePicture: string;
  speciality: string;
  availableSlots: string[];
};

// MongoDB user structure
export type User = {
  id: string;
  name: string;
  email: string;
  profilePicture: string;
};

// Initial stress points to render a graph before live updates start
export const initialStressPoints: StressPoint[] = Array.from({ length: 20 }, (_, index) => {
  const now = new Date();
  const time = new Date(now.getTime() - (19 - index) * 60_000);
  // Create a gentle wavy pattern between 35 and 75
  const base = 55 + Math.round(20 * Math.sin(index / 2));
  const noise = Math.round((Math.random() - 0.5) * 10);
  return { timestampIso: time.toISOString(), score: Math.max(0, Math.min(100, base + noise)) };
});

export const recentAlerts: AlertItem[] = [
  {
    id: 'alrt-101',
    title: 'Unusual spike detected',
    detail: 'Stress score spiked above threshold for 5 min',
    createdAtIso: new Date(Date.now() - 15 * 60_000).toISOString(),
  },
  {
    id: 'alrt-102',
    title: 'Missed check-in',
    detail: 'Team did not submit daily standup note',
    createdAtIso: new Date(Date.now() - 2 * 60 * 60_000).toISOString(),
  },
  {
    id: 'alrt-103',
    title: 'Service latency elevated',
    detail: '95th percentile above SLO for 20 min',
    createdAtIso: new Date(Date.now() - 5 * 60 * 60_000).toISOString(),
  },
];

export const priorityCases: PriorityCase[] = [
  {
    id: 'case-901',
    name: 'On-call rota burnout',
    severity: 'high',
    summary: 'Multiple overnight pages in the last week; review coverage',
    updatedAtIso: new Date(Date.now() - 42 * 60_000).toISOString(),
  },
  {
    id: 'case-902',
    name: 'Vendor incident follow-up',
    severity: 'medium',
    summary: 'Coordinate retro with vendor; integrate new playbook steps',
    updatedAtIso: new Date(Date.now() - 6 * 60 * 60_000).toISOString(),
  },
  {
    id: 'case-903',
    name: 'Quarterly wellness survey',
    severity: 'low',
    summary: 'Draft questions focusing on load and recovery time',
    updatedAtIso: new Date(Date.now() - 26 * 60 * 60_000).toISOString(),
  },
];

// Sample appointments matching your MongoDB structure
export const appointments: Appointment[] = [
  {
    id: '68bf084d1ebfdeed5aa5c974',
    child: '68bf01457ab9c4dd27914017',
    therapist: '68bf17854d4a2d757622f02d',
    date: '2025-09-09',
    startTime: '09:00 AM',
    endTime: '09:30 AM',
    duration: 30,
    status: 'scheduled',
    mode: 'virtual',
    meetingLink: 'https://zoom.us/j/123456789',
    notes: 'Weekly check-in session',
    reminderSent: true,
    createdAt: '2025-09-08T16:46:05.007+00:00',
    updatedAt: '2025-09-08T16:46:05.008+00:00'
  },
  {
    id: '68bf084d1ebfdeed5aa5c975',
    child: '68bf01457ab9c4dd27914017',
    therapist: '68bf17854d4a2d757622f02d',
    date: '2025-09-09',
    startTime: '02:30 PM',
    endTime: '03:00 PM',
    duration: 30,
    status: 'scheduled',
    mode: 'virtual',
    meetingLink: 'https://zoom.us/j/987654321',
    notes: 'Therapy session focusing on anxiety management',
    reminderSent: true,
    createdAt: '2025-09-08T16:46:05.007+00:00',
    updatedAt: '2025-09-08T16:46:05.008+00:00'
  },
  {
    id: '68bf084d1ebfdeed5aa5c976',
    child: '68bf01457ab9c4dd27914017',
    therapist: '68bf17854d4a2d757622f02d',
    date: '2025-09-10',
    startTime: '11:00 AM',
    endTime: '11:30 AM',
    duration: 30,
    status: 'cancelled',
    mode: 'virtual',
    meetingLink: '',
    notes: 'Need to talk about school stress',
    reminderSent: false,
    createdAt: '2025-09-08T16:46:05.007+00:00',
    updatedAt: '2025-09-08T16:46:05.008+00:00'
  },
  {
    id: '68bf084d1ebfdeed5aa5c977',
    child: '68bf01457ab9c4dd27914017',
    therapist: '68bf17854d4a2d757622f02d',
    date: '2025-09-12',
    startTime: '04:00 PM',
    endTime: '04:30 PM',
    duration: 30,
    status: 'scheduled',
    mode: 'in-person',
    notes: 'In-person session at clinic',
    reminderSent: false,
    createdAt: '2025-09-08T16:46:05.007+00:00',
    updatedAt: '2025-09-08T16:46:05.008+00:00'
  },
  {
    id: '68bf084d1ebfdeed5aa5c978',
    child: '68bf01457ab9c4dd27914017',
    therapist: '68bf17854d4a2d757622f02d',
    date: '2025-09-16',
    startTime: '10:00 AM',
    endTime: '10:30 AM',
    duration: 30,
    status: 'scheduled',
    mode: 'virtual',
    meetingLink: 'https://zoom.us/j/456789123',
    notes: 'Follow-up session',
    reminderSent: false,
    createdAt: '2025-09-08T16:46:05.007+00:00',
    updatedAt: '2025-09-08T16:46:05.008+00:00'
  },
  {
    id: '68bf084d1ebfdeed5aa5c979',
    child: '68bf01457ab9c4dd27914017',
    therapist: '68bf17854d4a2d757622f02d',
    date: '2025-09-21',
    startTime: '01:30 PM',
    endTime: '02:00 PM',
    duration: 30,
    status: 'scheduled',
    mode: 'virtual',
    meetingLink: 'https://zoom.us/j/789123456',
    notes: 'Progress review session',
    reminderSent: false,
    createdAt: '2025-09-08T16:46:05.007+00:00',
    updatedAt: '2025-09-08T16:46:05.008+00:00'
  },
  {
    id: '68bf084d1ebfdeed5aa5c980',
    child: '68bf01457ab9c4dd27914017',
    therapist: '68bf17854d4a2d757622f02d',
    date: '2025-09-21',
    startTime: '03:00 PM',
    endTime: '03:30 PM',
    duration: 30,
    status: 'scheduled',
    mode: 'in-person',
    notes: 'Group therapy session',
    reminderSent: false,
    createdAt: '2025-09-08T16:46:05.007+00:00',
    updatedAt: '2025-09-08T16:46:05.008+00:00'
  },
  {
    id: '68bf084d1ebfdeed5aa5c981',
    child: '68bf01457ab9c4dd27914017',
    therapist: '68bf17854d4a2d757622f02d',
    date: '2025-09-28',
    startTime: '09:30 AM',
    endTime: '10:00 AM',
    duration: 30,
    status: 'scheduled',
    mode: 'virtual',
    meetingLink: 'https://zoom.us/j/321654987',
    notes: 'Monthly assessment',
    reminderSent: false,
    createdAt: '2025-09-08T16:46:05.007+00:00',
    updatedAt: '2025-09-08T16:46:05.008+00:00'
  }
];

// Sample therapists matching your MongoDB structure
export const therapists: Therapist[] = [
  {
    id: '68bf17854d4a2d757622f02d',
    name: 'Dr. Hannibal Lecter',
    profilePicture: 'https://api.dicebear.com/9.x/dylan/svg?seed=HannibalLecter',
    speciality: 'Complex Mind Games & Gourmet Psychology',
    availableSlots: ['11:00 AM', '2:00 PM', '5:00 PM']
  },
  {
    id: '68bf17854d4a2d757622f02e',
    name: 'Dr. Sarah Johnson',
    profilePicture: 'https://api.dicebear.com/9.x/dylan/svg?seed=SarahJohnson',
    speciality: 'Child Psychology & Family Therapy',
    availableSlots: ['09:00 AM', '1:00 PM', '4:00 PM']
  }
];

// Sample users matching your MongoDB structure
export const users: User[] = [
  {
    id: '68bf01457ab9c4dd27914017',
    name: 'joey Danz',
    email: 'joeisfound@joeysharedfood.com',
    profilePicture: 'https://api.dicebear.com/9.x/dylan/svg?seed=joey Danz'
  }
];

export const activeAppointmentsSummary = {
  totalToday: 2,
  totalThisWeek: 5,
  next: { label: 'Next', at: '2025-09-09T09:00:00.000Z' },
};
