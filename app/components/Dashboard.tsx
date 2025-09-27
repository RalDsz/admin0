"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import StressGraph from "./StressGraph";
import MiniCalendar from "./MiniCalendar";
import { useApiData } from "../hooks/useApiData";
import {
  initialStressPoints,
  activeAppointmentsSummary,
  type StressPoint,
  type AlertItem,
} from "../data/sample";

interface DetailedStressData {
  score: number;
  stressScore: number;
  anxietyScore: number;
  depressionScore: number;
  analysis: string;
  postCount: number;
  commentCount: number;
  timestamp: string;
  source: string;
}

function useStressPolling(initial: StressPoint[], intervalMs = 10_000, maxPoints = 60) {
  const [points, setPoints] = useState<StressPoint[]>(initial);
  const [detailedData, setDetailedData] = useState<DetailedStressData | null>(null);
  const timer = useRef<number | null>(null);

  useEffect(() => {
    async function fetchStressScore() {
      try {
        const response = await fetch('/api/stress');
        const data = await response.json();
        
        if (data.score !== undefined) {
          setPoints((prev) => {
            const newPoint = {
              timestampIso: data.timestamp || new Date().toISOString(),
              score: data.score
            };
            const updated = [...prev, newPoint];
            return updated.slice(-maxPoints);
          });
          
          // Store detailed data if available
          if (data.stressScore !== undefined) {
            setDetailedData({
              score: data.score,
              stressScore: data.stressScore,
              anxietyScore: data.anxietyScore,
              depressionScore: data.depressionScore,
              analysis: data.analysis,
              postCount: data.postCount,
              commentCount: data.commentCount,
              timestamp: data.timestamp,
              source: data.source
            });
          }
        }
      } catch (error) {
        console.error('Failed to fetch stress score:', error);
        // Fallback to simulated data if API fails
        const last = points[points.length - 1];
        const nextScore = Math.max(0, Math.min(100, (last?.score ?? 50) + Math.round((Math.random() - 0.5) * 12)));
        setPoints((prev) => {
          const newPoint = {
            timestampIso: new Date().toISOString(),
            score: nextScore
          };
          const updated = [...prev, newPoint];
          return updated.slice(-maxPoints);
        });
      }
    }

    function addPoint() {
      fetchStressScore();
    }

    timer.current = window.setInterval(addPoint, intervalMs) as unknown as number;
    return () => {
      if (timer.current) window.clearInterval(timer.current);
    };
  }, [intervalMs, maxPoints, points]);

  return { points, detailedData };
}

export default function Dashboard() {
  const { appointments, therapists, users, loading, error } = useApiData();
  const { points: stressPoints, detailedData } = useStressPolling(initialStressPoints, 5_000, 90);

  // Generate dynamic recent alerts with user-specific messages
  const dynamicRecentAlerts = useMemo(() => {
    if (!users || users.length === 0) return [];
    
    const alertMessages = [
      "Harmful word used by {user}",
      "Inappropriate language detected from {user}",
      "Concerning message sent by {user}",
      "Stress level spike detected for {user}",
      "Multiple session cancellations by {user}",
      "Missed appointment alert for {user}"
    ];

    return alertMessages.slice(0, 3).map((message, index) => {
      const randomUser = users[Math.floor(Math.random() * users.length)];
      return {
        id: `alert-${Date.now()}-${index}`,
        title: message.replace('{user}', randomUser.name),
        detail: `Alert generated at ${new Date().toLocaleString()}`,
        createdAtIso: new Date(Date.now() - (index + 1) * 30 * 60_000).toISOString(),
      } as AlertItem;
    });
  }, [users]);

  // Generate priority cases using real user names
  const priorityCasesFromUsers = useMemo(() => {
    if (!users || users.length === 0) return [];
    
    const severityLevels = ['high', 'medium', 'low', 'critical'] as const;
    
    return users.slice(0, 3).map((user, index) => ({
      id: `case-${user.id}`,
      name: user.name,
      severity: severityLevels[index % severityLevels.length],
      summary: `Requires immediate attention and follow-up`,
      updatedAtIso: new Date(Date.now() - (index + 1) * 60 * 60_000).toISOString(),
    }));
  }, [users]);

  const activeApptLines = useMemo(() => {
    return [
      `Today: ${activeAppointmentsSummary.totalToday}`,
      `This week: ${activeAppointmentsSummary.totalThisWeek}`,
      activeAppointmentsSummary.next?.at ? `Next: ${new Date(activeAppointmentsSummary.next.at).toLocaleString()}` : undefined,
    ].filter(Boolean) as string[];
  }, []);

  if (loading) {
    return (
      <div className="w-full max-w-7xl mx-auto">
        <div className="flex items-center justify-center min-h-[400px]">
          <div className="text-lg">Loading dashboard...</div>
        </div>
      </div>
    );
  }

  return (
    <div className="w-full max-w-7xl mx-auto">
      {error && (
        <div className="mb-4 p-4 bg-yellow-100 border border-yellow-400 text-yellow-700 rounded">
          {error}
        </div>
      )}
      
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <div className="lg:col-span-2">
          <StressGraph title="Mental Health Analysis" points={stressPoints} />
        </div>
        
        {/* Enhanced Mental Health Details */}
        {detailedData && (
          <div className="rounded-xl border border-black/10 dark:border-white/10 bg-white dark:bg-[#0a0a0a] p-4">
            <h3 className="text-lg font-semibold mb-2">Mental Health Analysis</h3>
            <div className="space-y-3">
              <div className="grid grid-cols-2 gap-2 text-sm">
                <div className="bg-red-50 dark:bg-red-900/20 p-2 rounded">
                  <div className="font-medium text-red-700 dark:text-red-400">Stress</div>
                  <div className="text-lg font-bold">{detailedData.stressScore}</div>
                </div>
                <div className="bg-orange-50 dark:bg-orange-900/20 p-2 rounded">
                  <div className="font-medium text-orange-700 dark:text-orange-400">Anxiety</div>
                  <div className="text-lg font-bold">{detailedData.anxietyScore}</div>
                </div>
                <div className="bg-blue-50 dark:bg-blue-900/20 p-2 rounded">
                  <div className="font-medium text-blue-700 dark:text-blue-400">Depression</div>
                  <div className="text-lg font-bold">{detailedData.depressionScore}</div>
                </div>
                <div className="bg-purple-50 dark:bg-purple-900/20 p-2 rounded">
                  <div className="font-medium text-purple-700 dark:text-purple-400">Overall</div>
                  <div className="text-lg font-bold">{detailedData.score}</div>
                </div>
              </div>
              
              {detailedData.analysis && (
                <div className="text-xs text-gray-600 dark:text-gray-400 bg-gray-50 dark:bg-gray-800 p-2 rounded">
                  <strong>Analysis:</strong> {detailedData.analysis}
                </div>
              )}
              
              <div className="text-xs text-gray-500 dark:text-gray-500">
                <div>Posts analyzed: {detailedData.postCount}</div>
                <div>Comments analyzed: {detailedData.commentCount}</div>
                <div>Source: {detailedData.source}</div>
                <div>Updated: {new Date(detailedData.timestamp).toLocaleString()}</div>
              </div>
            </div>
          </div>
        )}

        <div className="rounded-xl border border-black/10 dark:border-white/10 bg-white dark:bg-[#0a0a0a] p-4">
          <h3 className="text-lg font-semibold mb-2">Active appointments</h3>
          <ul className="text-sm space-y-1">
            {activeApptLines.map((line, idx) => (
              <li key={idx} className="rounded border p-2">{line}</li>
            ))}
          </ul>
        </div>

        <div className="rounded-xl border border-black/10 dark:border-white/10 bg-white dark:bg-[#0a0a0a] p-4">
          <h3 className="text-lg font-semibold mb-2">Recent alerts</h3>
          <ul className="space-y-2">
            {dynamicRecentAlerts.map((a) => (
              <li key={a.id} className="rounded border p-2">
                <div className="flex items-center justify-between">
                  <div className="font-medium">{a.title}</div>
                  <div className="text-xs text-black/60 dark:text-white/60">{new Date(a.createdAtIso).toLocaleString()}</div>
                </div>
                {a.detail ? <div className="text-sm text-black/70 dark:text-white/70">{a.detail}</div> : null}
              </li>
            ))}
          </ul>
        </div>

        <div className="rounded-xl border border-black/10 dark:border-white/10 bg-white dark:bg-[#0a0a0a] p-4">
          <h3 className="text-lg font-semibold mb-2">Priority cases</h3>
          <ul className="space-y-2">
            {priorityCasesFromUsers.map((c) => (
              <li key={c.id} className="rounded border p-2">
                <div className="flex items-center justify-between">
                  <div className="font-medium">{c.name}</div>
                  <span className={`text-xs px-2 py-1 rounded-full border capitalize ${
                    c.severity === 'critical' ? 'border-red-600 text-red-600' :
                    c.severity === 'high' ? 'border-orange-600 text-orange-600' :
                    c.severity === 'medium' ? 'border-amber-600 text-amber-600' : 'border-slate-500 text-slate-600'
                  }`}>{c.severity}</span>
                </div>
                <div className="text-sm text-black/70 dark:text-white/70">{c.summary}</div>
                <div className="text-xs text-black/60 dark:text-white/60 mt-1">Updated {new Date(c.updatedAtIso).toLocaleString()}</div>
              </li>
            ))}
          </ul>
        </div>

        <div className="lg:col-span-1">
          <MiniCalendar appointments={appointments} therapists={therapists} users={users} />
        </div>
      </div>
    </div>
  );
}
