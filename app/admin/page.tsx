"use client";

import { useState, useEffect } from 'react';

interface SchedulerStatus {
  isRunning: boolean;
  nextRun?: string;
}

interface CacheStatus {
  hasCache: boolean;
  expiresAt?: string;
  lastUpdated?: string;
}

export default function AdminPage() {
  const [schedulerStatus, setSchedulerStatus] = useState<SchedulerStatus | null>(null);
  const [cacheStatus, setCacheStatus] = useState<CacheStatus | null>(null);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState<string | null>(null);

  const fetchStatus = async () => {
    try {
      const [schedulerRes, cacheRes] = await Promise.all([
        fetch('/api/scheduler'),
        fetch('/api/forum-analysis', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ action: 'cache-status' }) })
      ]);
      
      const schedulerData = await schedulerRes.json();
      const cacheData = await cacheRes.json();
      
      if (schedulerData.success) setSchedulerStatus(schedulerData.data);
      if (cacheData.success) setCacheStatus(cacheData.data);
    } catch (error) {
      console.error('Error fetching status:', error);
    }
  };

  const handleAction = async (action: string) => {
    setLoading(true);
    setMessage(null);
    
    try {
      let response;
      if (action === 'run-now') {
        response = await fetch('/api/scheduler', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ action: 'run-now' })
        });
      } else if (action === 'clear-cache') {
        response = await fetch('/api/forum-analysis', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ action: 'clear-cache' })
        });
      } else {
        response = await fetch('/api/scheduler', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ action })
        });
      }
      
      const data = await response.json();
      setMessage(data.message || (data.success ? 'Action completed successfully' : 'Action failed'));
      
      // Refresh status after action
      setTimeout(fetchStatus, 1000);
    } catch (err) {
      console.error('Error executing action:', err);
      setMessage('Error executing action');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchStatus();
    const interval = setInterval(fetchStatus, 30000); // Refresh every 30 seconds
    return () => clearInterval(interval);
  }, []);

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 p-6">
      <div className="max-w-4xl mx-auto">
        <h1 className="text-3xl font-bold mb-8">Forum Analysis Admin</h1>
        
        {message && (
          <div className={`mb-6 p-4 rounded-lg ${
            message.includes('successfully') ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'
          }`}>
            {message}
          </div>
        )}

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Scheduler Status */}
          <div className="bg-white dark:bg-gray-800 rounded-lg shadow p-6">
            <h2 className="text-xl font-semibold mb-4">Scheduler Status</h2>
            {schedulerStatus ? (
              <div className="space-y-3">
                <div className="flex items-center">
                  <span className="font-medium">Status:</span>
                  <span className={`ml-2 px-2 py-1 rounded text-sm ${
                    schedulerStatus.isRunning ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'
                  }`}>
                    {schedulerStatus.isRunning ? 'Running' : 'Stopped'}
                  </span>
                </div>
                {schedulerStatus.nextRun && (
                  <div>
                    <span className="font-medium">Next Run:</span>
                    <span className="ml-2 text-gray-600 dark:text-gray-400">{schedulerStatus.nextRun}</span>
                  </div>
                )}
              </div>
            ) : (
              <div className="text-gray-500">Loading...</div>
            )}
            
            <div className="mt-4 space-x-2">
              <button
                onClick={() => handleAction('start')}
                disabled={loading}
                className="px-4 py-2 bg-green-600 text-white rounded hover:bg-green-700 disabled:opacity-50"
              >
                Start
              </button>
              <button
                onClick={() => handleAction('stop')}
                disabled={loading}
                className="px-4 py-2 bg-red-600 text-white rounded hover:bg-red-700 disabled:opacity-50"
              >
                Stop
              </button>
              <button
                onClick={() => handleAction('run-now')}
                disabled={loading}
                className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700 disabled:opacity-50"
              >
                Run Now
              </button>
            </div>
          </div>

          {/* Cache Status */}
          <div className="bg-white dark:bg-gray-800 rounded-lg shadow p-6">
            <h2 className="text-xl font-semibold mb-4">Cache Status</h2>
            {cacheStatus ? (
              <div className="space-y-3">
                <div className="flex items-center">
                  <span className="font-medium">Has Cache:</span>
                  <span className={`ml-2 px-2 py-1 rounded text-sm ${
                    cacheStatus.hasCache ? 'bg-green-100 text-green-800' : 'bg-gray-100 text-gray-800'
                  }`}>
                    {cacheStatus.hasCache ? 'Yes' : 'No'}
                  </span>
                </div>
                {cacheStatus.lastUpdated && (
                  <div>
                    <span className="font-medium">Last Updated:</span>
                    <span className="ml-2 text-gray-600 dark:text-gray-400">
                      {new Date(cacheStatus.lastUpdated).toLocaleString()}
                    </span>
                  </div>
                )}
                {cacheStatus.expiresAt && (
                  <div>
                    <span className="font-medium">Expires:</span>
                    <span className="ml-2 text-gray-600 dark:text-gray-400">
                      {new Date(cacheStatus.expiresAt).toLocaleString()}
                    </span>
                  </div>
                )}
              </div>
            ) : (
              <div className="text-gray-500">Loading...</div>
            )}
            
            <div className="mt-4">
              <button
                onClick={() => handleAction('clear-cache')}
                disabled={loading}
                className="px-4 py-2 bg-orange-600 text-white rounded hover:bg-orange-700 disabled:opacity-50"
              >
                Clear Cache
              </button>
            </div>
          </div>
        </div>

        {/* Analysis Info */}
        <div className="mt-8 bg-white dark:bg-gray-800 rounded-lg shadow p-6">
          <h2 className="text-xl font-semibold mb-4">Analysis Information</h2>
          <div className="text-sm text-gray-600 dark:text-gray-400 space-y-2">
            <p>• The system analyzes posts and comments from the forum database every hour</p>
            <p>• Analysis results are cached for 1 hour to improve performance</p>
            <p>• The AI analyzes content for stress, anxiety, and depression indicators</p>
            <p>• Results are displayed on the main dashboard</p>
            <p>• Only posts and comments from the last 24 hours are analyzed</p>
          </div>
        </div>
      </div>
    </div>
  );
}
