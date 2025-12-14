import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import type { UserAgenda } from '../types';
import { userAgendaService } from '../services/api/userAgendaService';

export const MyAgendas: React.FC = () => {
  const [selectedPosition, setSelectedPosition] = useState<string>('all');
  const [userAgendas, setUserAgendas] = useState<UserAgenda[]>([]);
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const navigate = useNavigate();

  useEffect(() => {
    const load = async () => {
      setLoading(true);
      setError(null);
      try {
        const data = await userAgendaService.getAll();
        setUserAgendas(data || []);
      } catch (err: any) {
        console.error('Failed to load user agendas', err);
        setError(err?.message || 'Failed to load agendas');
      } finally {
        setLoading(false);
      }
    };

    load();
  }, []);

  const positions = [
    { value: 'all', label: 'All Positions', color: 'gray' },
    { value: 'support', label: 'Support', color: 'green' },
    { value: 'oppose', label: 'Oppose', color: 'red' },
    { value: 'neutral', label: 'Neutral', color: 'blue' }
  ];

  const filteredAgendas = selectedPosition === 'all'
    ? userAgendas
    : userAgendas.filter(agenda => agenda.position === selectedPosition);

  const getPositionColor = (position: string) => {
    switch (position) {
      case 'support': return 'bg-green-100 text-green-800 border-green-200';
      case 'oppose': return 'bg-red-100 text-red-800 border-red-200';
      case 'neutral': return 'bg-blue-100 text-blue-800 border-blue-200';
      default: return 'bg-gray-100 text-gray-800 border-gray-200';
    }
  };

  const getPositionIcon = (position: string) => {
    switch (position) {
      case 'support': return '✅';
      case 'oppose': return '❌';
      case 'neutral': return '➖';
      default: return '📋';
    }
  };
  const handleDelete = async (id: string) => {
    if (!confirm('Delete this agenda?')) return;
    try {
      await userAgendaService.delete(id);
      setUserAgendas(prev => prev.filter(a => (a as any).id !== id));
    } catch (err: any) {
      console.error('Delete failed', err);
      setError(err?.message || 'Failed to delete agenda');
    }
  };

  const handleUpdatePosition = async (id: string, newPosition: UserAgenda['position']) => {
    // optimistic update
    const prev = userAgendas;
    setUserAgendas(prevState => prevState.map(a => (a as any).id === id ? { ...a, position: newPosition } : a));
    try {
      await userAgendaService.update(id, { position: newPosition });
    } catch (err: any) {
      console.error('Update failed', err);
      setError(err?.message || 'Failed to update agenda');
      setUserAgendas(prev);
    }
  };

  return (
    <div className="space-y-6">
      {loading && (
        <div className="p-6 text-center">
          <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <div className="text-gray-600">Loading your agendas...</div>
        </div>
      )}

      {error && (
        <div className="p-4 bg-red-50 border border-red-200 text-red-700 rounded">{error}</div>
      )}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">My Agendas</h1>
          <p className="text-gray-600 mt-2">Your political positions and priorities</p>
        </div>
        <button onClick={() => navigate('/submit-agenda')} className="bg-blue-600 text-white px-6 py-3 rounded-lg hover:bg-blue-700 transition-colors font-medium">
          + Add New Agenda
        </button>
      </div>

      {/* Position Filters */}
      <div className="flex space-x-2 overflow-x-auto pb-2">
        {positions.map(position => (
          <button
            key={position.value}
            onClick={() => setSelectedPosition(position.value)}
            className={`px-4 py-2 rounded-lg whitespace-nowrap transition-colors ${
              selectedPosition === position.value
                ? 'bg-blue-600 text-white'
                : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
            }`}
          >
            {position.label}
          </button>
        ))}
      </div>

      {/* Agendas List */}
      <div className="space-y-4">
        {filteredAgendas.map(agenda => (
          <div key={agenda.id} className="bg-white rounded-xl shadow-md hover:shadow-lg transition-shadow p-6">
            <div className="flex justify-between items-start mb-4">
              <div className="flex items-start space-x-4 flex-1">
                <div className={`p-3 rounded-lg ${getPositionColor(agenda.position)} border`}>
                  <span className="text-xl">{getPositionIcon(agenda.position)}</span>
                </div>
                <div className="flex-1">
                  <h3 className="text-xl font-semibold text-gray-900 mb-2">{agenda.agenda?.title || 'Untitled'}</h3>
                  <div className="flex items-center space-x-4 text-sm text-gray-600 mb-2">
                    <span className="bg-gray-100 px-2 py-1 rounded">#{(agenda.agenda?.category as any)?.name || (agenda.agenda?.category as any) || 'General'}</span>
                    <span>Added {new Date(agenda.createdAt || Date.now()).toLocaleDateString()}</span>
                  </div>
                  {agenda.comment && (
                    <p className="text-gray-700 bg-gray-50 p-3 rounded-lg">{agenda.comment}</p>
                  )}
                </div>
              </div>
            </div>

            <div className="flex justify-between items-center pt-4 border-t border-gray-200">
              <div className="flex items-center space-x-4">
                <span className="text-sm text-gray-600">
                  <strong>{agenda.matchedPromises || 0}</strong> matching party promises
                </span>
              </div>
              <div className="flex space-x-2">
                <button onClick={() => { /* TODO: implement compare */ }} className="px-4 py-2 text-blue-600 hover:bg-blue-50 rounded-lg transition-colors">
                  Compare
                </button>
                <select value={agenda.position} onChange={(e) => handleUpdatePosition((agenda as any).id, e.target.value as any)} className="px-3 py-2 border rounded">
                  <option value="support">Support</option>
                  <option value="oppose">Oppose</option>
                  <option value="neutral">Neutral</option>
                </select>
                <button onClick={() => handleDelete((agenda as any).id)} className="px-4 py-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors">
                  Delete
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>

      {filteredAgendas.length === 0 && (
        <div className="text-center py-12">
          <div className="text-gray-400 text-6xl mb-4">📋</div>
          <h3 className="text-lg font-medium text-gray-900 mb-2">No agendas found</h3>
          <p className="text-gray-600 mb-4">
            {selectedPosition !== 'all' 
              ? `You don't have any agendas with position "${selectedPosition}"`
              : "You haven't created any agendas yet"
            }
          </p>
          <button className="bg-blue-600 text-white px-6 py-3 rounded-lg hover:bg-blue-700 transition-colors">
            Create Your First Agenda
          </button>
        </div>
      )}
    </div>
  );
};