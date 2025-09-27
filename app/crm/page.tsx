"use client";

import { useState, useEffect } from 'react';

type Notice = {
  id: string;
  title: string;
  body: string;
  createdAt: string;
  updatedAt: string;
};

export default function CRMPage() {
  const [notices, setNotices] = useState<Notice[]>([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  
  const [formData, setFormData] = useState({
    title: '',
    body: ''
  });

  useEffect(() => {
    fetchNotices();
  }, []);

  const fetchNotices = async () => {
    try {
      setLoading(true);
      const response = await fetch('/api/notices');
      if (!response.ok) {
        throw new Error('Failed to fetch notices');
      }
      const data = await response.json();
      setNotices(data);
    } catch (err) {
      console.error('Error fetching notices:', err);
      setError('Failed to load notices');
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!formData.title.trim() || !formData.body.trim()) {
      setError('Please fill in both title and body');
      return;
    }

    try {
      setSubmitting(true);
      setError(null);
      setSuccess(null);
      
      const response = await fetch('/api/notices', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(formData),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Failed to create notice');
      }

      const result = await response.json();
      setSuccess('Notice created successfully!');
      setFormData({ title: '', body: '' });
      
      // Refresh the notices list
      await fetchNotices();
    } catch (err) {
      console.error('Error creating notice:', err);
      setError(err instanceof Error ? err.message : 'Failed to create notice');
    } finally {
      setSubmitting(false);
    }
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  return (
    <div className="font-sans min-h-screen p-6 sm:p-10 bg-gradient-to-b from-white to-slate-50 dark:from-black dark:to-[#0b0b0b]">
      <div className="max-w-4xl mx-auto">
        <h1 className="text-3xl font-bold mb-8 text-center">Content Management System</h1>
        
        {/* Create Notice Form */}
        <div className="bg-white dark:bg-[#0a0a0a] rounded-xl border border-black/10 dark:border-white/10 p-6 mb-8">
          <h2 className="text-xl font-semibold mb-4">Create New Notice</h2>
          
          {error && (
            <div className="mb-4 p-4 bg-red-100 border border-red-400 text-red-700 rounded">
              {error}
            </div>
          )}
          
          {success && (
            <div className="mb-4 p-4 bg-green-100 border border-green-400 text-green-700 rounded">
              {success}
            </div>
          )}
          
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label htmlFor="title" className="block text-sm font-medium mb-2">
                Title
              </label>
              <input
                type="text"
                id="title"
                name="title"
                value={formData.title}
                onChange={handleInputChange}
                className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 dark:bg-gray-800 dark:text-white"
                placeholder="Enter notice title"
                required
              />
            </div>
            
            <div>
              <label htmlFor="body" className="block text-sm font-medium mb-2">
                Body
              </label>
              <textarea
                id="body"
                name="body"
                value={formData.body}
                onChange={handleInputChange}
                rows={6}
                className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 dark:bg-gray-800 dark:text-white"
                placeholder="Enter notice content"
                required
              />
            </div>
            
            <button
              type="submit"
              disabled={submitting}
              className="w-full bg-blue-600 text-white py-2 px-4 rounded-md hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {submitting ? 'Creating...' : 'Create Notice'}
            </button>
          </form>
        </div>

        {/* Notices List */}
        <div className="bg-white dark:bg-[#0a0a0a] rounded-xl border border-black/10 dark:border-white/10 p-6">
          <h2 className="text-xl font-semibold mb-4">Recent Notices</h2>
          
          {loading ? (
            <div className="text-center py-8">
              <div className="text-lg">Loading notices...</div>
            </div>
          ) : notices.length === 0 ? (
            <div className="text-center py-8 text-gray-500">
              No notices found. Create your first notice above.
            </div>
          ) : (
            <div className="space-y-4">
              {notices.map((notice) => (
                <div key={notice.id} className="border border-gray-200 dark:border-gray-700 rounded-lg p-4">
                  <h3 className="text-lg font-semibold mb-2">{notice.title}</h3>
                  <p className="text-gray-700 dark:text-gray-300 mb-3 whitespace-pre-wrap">{notice.body}</p>
                  <div className="text-sm text-gray-500 dark:text-gray-400">
                    Created: {new Date(notice.createdAt).toLocaleString()}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
