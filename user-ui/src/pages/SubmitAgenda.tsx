import React, { useState } from 'react';
import { createUserAgenda } from '../services/api/userAgenda';

export const SubmitAgenda: React.FC = () => {
  const [formData, setFormData] = useState({
    title: '',
    category: '',
    position: 'support' as 'support' | 'oppose' | 'neutral',
    description: '',
    comment: '',
    urgency: 'medium' as 'low' | 'medium' | 'high'
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);

  const categories = [
    'Healthcare',
    'Education', 
    'Economy',
    'Environment',
    'Infrastructure',
    'Social Justice',
    'Technology',
    'Agriculture',
    'Foreign Policy',
    'Other'
  ];

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    setSuccess(false);

    try {
      // Call the backend API to create user agenda
      // Send simplified payload matching backend expectations
      const payload = {
        title: formData.title,
        category: formData.category,
        description: formData.description,
        position: formData.position,
        comment: formData.comment,
        urgency: formData.urgency
      };

      console.log('📤 Sending payload to backend:', payload);
      
      await createUserAgenda(payload as any);

      setSuccess(true);
      console.log('✅ Agenda submitted successfully!');
      
      // Reset form after success
      setFormData({
        title: '',
        category: '',
        position: 'support',
        description: '',
        comment: '',
        urgency: 'medium'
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
        {/* Title */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Agenda Title *
          </label>
          <input
            type="text"
            required
            value={formData.title}
            onChange={(e) => handleChange('title', e.target.value)}
            placeholder="e.g., Universal Healthcare Coverage"
            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
          />
        </div>

        {/* Category and Position */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Category *
            </label>
            <select
              required
              value={formData.category}
              onChange={(e) => handleChange('category', e.target.value)}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
            >
              <option value="">Select a category</option>
              {categories.map(cat => (
                <option key={cat} value={cat}>{cat}</option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Your Position *
            </label>
            <div className="flex space-x-2">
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
                      ? `bg-${pos.color}-100 border-${pos.color}-300 text-${pos.color}-800`
                      : 'bg-gray-50 border-gray-300 text-gray-700 hover:bg-gray-100'
                  }`}
                >
                  {pos.label}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Description */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Detailed Description *
          </label>
          <textarea
            required
            value={formData.description}
            onChange={(e) => handleChange('description', e.target.value)}
            placeholder="Describe your agenda in detail..."
            rows={4}
            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
          />
        </div>

        {/* Comment */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Personal Comment (Optional)
          </label>
          <textarea
            value={formData.comment}
            onChange={(e) => handleChange('comment', e.target.value)}
            placeholder="Why is this important to you?"
            rows={2}
            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
          />
        </div>

        {/* Urgency */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            How urgent is this for you?
          </label>
          <div className="flex space-x-2">
            {[
              { value: 'low', label: 'Low Priority', color: 'gray' },
              { value: 'medium', label: 'Medium Priority', color: 'blue' },
              { value: 'high', label: 'High Priority', color: 'red' }
            ].map(urgency => (
              <button
                key={urgency.value}
                type="button"
                onClick={() => handleChange('urgency', urgency.value)}
                className={`flex-1 py-2 px-3 rounded-lg border transition-colors ${
                  formData.urgency === urgency.value
                    ? `bg-${urgency.color}-100 border-${urgency.color}-300 text-${urgency.color}-800`
                    : 'bg-gray-50 border-gray-300 text-gray-700 hover:bg-gray-100'
                }`}
              >
                {urgency.label}
              </button>
            ))}
          </div>
        </div>

        {/* Submit Button */}
        <div className="flex space-x-4 pt-4">
          <button
            type="button"
            disabled={loading}
            className="flex-1 bg-gray-500 text-white py-3 px-4 rounded-lg hover:bg-gray-600 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={loading}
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
          <li>• Your agenda will be matched with party promises and manifestos</li>
          <li>• You'll see which parties support similar positions</li>
          <li>• Track progress on promises related to your agenda</li>
          <li>• Compare your priorities with other citizens</li>
        </ul>
      </div>
    </div>
  );
};