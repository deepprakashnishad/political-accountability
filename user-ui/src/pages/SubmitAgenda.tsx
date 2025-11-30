import React, { useState, useEffect } from 'react';
import { createUserAgenda } from '../services/api/userAgenda';
import { getPredefinedAgendas } from '../services/api/predefinedAgendaService';
import type { PredefinedAgenda } from '../types/index';

export const SubmitAgenda: React.FC = () => {
  const [formData, setFormData] = useState({
    agenda: '', // ID of predefined agenda
    position: 'support' as 'support' | 'oppose' | 'neutral',
    comment: ''
  });

  const [agendas, setAgendas] = useState<PredefinedAgenda[]>([]);
  const [loading, setLoading] = useState(false);
  const [fetchingAgendas, setFetchingAgendas] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);

  // Fetch predefined agendas on component mount
  useEffect(() => {
    const fetchAgendas = async () => {
      try {
        setFetchingAgendas(true);
        const data = await getPredefinedAgendas();
        setAgendas(data);
        setError(null);
      } catch (err) {
        console.error('Failed to fetch agendas:', err);
        setError('Failed to load available agendas. Please refresh the page.');
      } finally {
        setFetchingAgendas(false);
      }
    };

    fetchAgendas();
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    setSuccess(false);

    try {
      // Backend model expects: user (from auth), agenda (ID), position, comment
      const payload = {
        agenda: formData.agenda,        // ID of predefined agenda
        position: formData.position,    // 'support' | 'oppose' | 'neutral'
        comment: formData.comment       // optional user comment
      };

      console.log('📤 Sending payload to backend:', payload);
      
      await createUserAgenda(payload as any);

      setSuccess(true);
      console.log('✅ Agenda submitted successfully!');
      
      // Reset form after success
      setFormData({
        agenda: '',
        position: 'support',
        comment: ''
      });

      // Clear success message after 3 seconds
      setTimeout(() => setSuccess(false), 3000);
    } catch (err: any) {
      let message = 'Failed to submit agenda';
      
      // Extract error message from backend response if available
      if (err?.response?.data?.message) {
        message = err.response.data.message;
      } else if (err?.response?.data?.error) {
        message = err.response.data.error;
      } else if (err?.message) {
        message = err.message;
      }
      
      setError(message);
      console.error('❌ Error submitting agenda:', {
        status: err?.response?.status,
        message: message,
        fullError: err
      });
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (field: string, value: string) => {
    setFormData(prev => ({
      ...prev,
      [field]: value
    }));
  };

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <div className="text-center">
        <h1 className="text-3xl font-bold text-gray-900">Submit Your Agenda</h1>
        <p className="text-gray-600 mt-2">
          Share what matters to you. We'll match it with party promises.
        </p>
      </div>

      <form onSubmit={handleSubmit} className="bg-white rounded-xl shadow-md p-6 space-y-6">
        {/* Success Message */}
        {success && (
          <div className="bg-green-50 border border-green-200 rounded-lg p-4">
            <p className="text-green-800 font-medium">✅ Agenda submitted successfully!</p>
          </div>
        )}

        {/* Error Message */}
        {error && (
          <div className="bg-red-50 border border-red-200 rounded-lg p-4">
            <p className="text-red-800 font-medium">❌ {error}</p>
          </div>
        )}

        {/* Loading state for agendas */}
        {fetchingAgendas && (
          <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
            <p className="text-blue-800">Loading available agendas...</p>
          </div>
        )}

        {/* Select Predefined Agenda */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Select an Agenda *
          </label>
          <select
            required
            disabled={fetchingAgendas}
            value={formData.agenda}
            onChange={(e) => handleChange('agenda', e.target.value)}
            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 disabled:opacity-50"
          >
            <option value="">
              {fetchingAgendas ? 'Loading agendas...' : 'Select an agenda'}
            </option>
            {agendas.map((agenda) => (
              <option key={agenda.id} value={agenda.id}>
                {agenda.title}
              </option>
            ))}
          </select>
          <p className="text-xs text-gray-500 mt-1">
            Choose from predefined agendas that align with your concerns
          </p>
        </div>

        {/* Your Position */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-3">
            Your Position *
          </label>
          <div className="flex space-x-3">
            {[
              { value: 'support', label: 'Support', color: 'green' },
              { value: 'oppose', label: 'Oppose', color: 'red' },
              { value: 'neutral', label: 'Neutral', color: 'blue' }
            ].map(pos => (
              <button
                key={pos.value}
                type="button"
                onClick={() => handleChange('position', pos.value)}
                className={`flex-1 py-2 px-3 rounded-lg border transition-colors ${
                  formData.position === pos.value
                    ? `bg-${pos.color}-100 border-${pos.color}-500 text-${pos.color}-900 font-medium`
                    : 'bg-gray-50 border-gray-300 text-gray-700 hover:bg-gray-100'
                }`}
              >
                {pos.label}
              </button>
            ))}
          </div>
        </div>

        {/* Comment */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Personal Comment (Optional)
          </label>
          <textarea
            value={formData.comment}
            onChange={(e) => handleChange('comment', e.target.value)}
            placeholder="Share your thoughts or reasoning (max 500 characters)"
            rows={3}
            maxLength={500}
            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
          />
          <p className="text-xs text-gray-500 mt-1">
            {formData.comment.length}/500 characters
          </p>
        </div>

        {/* Submit Button */}
        <div className="flex space-x-4 pt-4">
          <button
            type="button"
            disabled={loading || fetchingAgendas}
            className="flex-1 bg-gray-500 text-white py-3 px-4 rounded-lg hover:bg-gray-600 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={loading || fetchingAgendas}
            className="flex-1 bg-blue-600 text-white py-3 px-4 rounded-lg hover:bg-blue-700 transition-colors font-medium disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {loading ? 'Submitting...' : 'Submit Agenda'}
          </button>
        </div>
      </form>

      {/* Info Box */}
      <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
        <h3 className="font-semibold text-blue-900 mb-2">How it works</h3>
        <ul className="text-blue-800 space-y-1 text-sm">
          <li>• Select a predefined agenda that matches your concern</li>
          <li>• Choose your position: Support, Oppose, or Neutral</li>
          <li>• Add a personal comment to explain your stance (optional)</li>
          <li>• Your vote will be matched with party positions</li>
          <li>• Track progress and compare with other citizens</li>
        </ul>
      </div>
    </div>
  );
};