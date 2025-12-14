import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { partyService } from '../services/api/partyService';
import type { PoliticalParty } from '../types';

export const Parties: React.FC = () => {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedState, setSelectedState] = useState('all');
  const [parties, setParties] = useState<PoliticalParty[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const states = ['all', 'National', 'California', 'Texas', 'New York', 'Florida'];

  useEffect(() => {
    const fetchParties = async () => {
      setLoading(true);
      setError(null);
      try {
        // Fetch all parties initially
        const data = await partyService.getParties();
        setParties(data || []);
      } catch (err: any) {
        console.error('Failed to fetch parties:', err);
        setError(err?.message || 'Failed to load parties');
      } finally {
        setLoading(false);
      }
    };

    fetchParties();
  }, []);

  // When a specific state is selected, fetch server-side for accurate results
  useEffect(() => {
    if (selectedState === 'all') return; // already have all

    let mounted = true;
    const fetchByState = async () => {
      setLoading(true);
      setError(null);
      try {
        const data = await partyService.getPartiesByState(selectedState);
        if (mounted) setParties(data || []);
      } catch (err: any) {
        console.error('Failed to fetch parties by state:', err);
        if (mounted) setError(err?.message || 'Failed to load parties for state');
      } finally {
        if (mounted) setLoading(false);
      }
    };

    fetchByState();
    return () => { mounted = false };
  }, [selectedState]);

  const filteredParties = parties.filter((party) => {
    const matchesSearch = (party.name || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
      (party.description || '').toLowerCase().includes(searchTerm.toLowerCase());
    return matchesSearch;
  });

  const getCompletionColor = (percentage: number | undefined) => {
    if (!percentage) return 'text-gray-700 bg-gray-100';
    if (percentage >= 80) return 'text-green-600 bg-green-100';
    if (percentage >= 60) return 'text-yellow-600 bg-yellow-100';
    return 'text-red-600 bg-red-100';
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Political Parties</h1>
          <p className="text-gray-600 mt-2">Explore parties and their track records</p>
        </div>
      </div>

      {/* Filters */}
      <div className="bg-white rounded-xl shadow-md p-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Search Parties
            </label>
            <input
              type="text"
              placeholder="Search by name or description..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Filter by State
            </label>
            <select
              value={selectedState}
              onChange={(e) => setSelectedState(e.target.value)}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
            >
              {states.map(state => (
                <option key={state} value={state}>
                  {state === 'all' ? 'All States' : state}
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {/* Loading / Error */}
      {loading && (
        <div className="p-6 bg-white rounded-xl text-center">Loading parties...</div>
      )}
      {error && (
        <div className="p-4 bg-red-50 border border-red-200 text-red-700 rounded">{error}</div>
      )}

      {/* Parties Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {filteredParties.map(party => (
          <div key={party.id} className="bg-white rounded-xl shadow-md hover:shadow-lg transition-shadow p-6">
            <div className="flex items-start justify-between mb-4">
              <div className="flex items-center space-x-4">
                <div className="text-4xl">{party.symbol || '🏛️'}</div>
                <div>
                  <h3 className="text-xl font-semibold text-gray-900">{party.name}</h3>
                  <p className="text-sm text-gray-600">Founded {party.foundedYear}</p>
                </div>
              </div>
              <span className="px-3 py-1 bg-blue-100 text-blue-800 text-sm rounded-full">
                {(party as any).primaryLanguage || party.state || '—'}
              </span>
            </div>

            <p className="text-gray-700 mb-4">{party.description}</p>

            {/* Stats (some fields may not exist in backend model, provide sensible defaults) */}
            <div className="grid grid-cols-3 gap-4 mb-4">
              <div className="text-center">
                <div className="text-2xl font-bold text-gray-900">{(party as any).currentSeats ?? '—'}</div>
                <div className="text-xs text-gray-600">Seats</div>
              </div>
              <div className="text-center">
                <div className="text-2xl font-bold text-gray-900">{((party as any).manifestos || []).length ?? '—'}</div>
                <div className="text-xs text-gray-600">Manifestos</div>
              </div>
              <div className="text-center">
                <div className={`text-2xl font-bold ${getCompletionColor((party as any).promiseCompletion)} px-2 py-1 rounded`}>
                  {(party as any).promiseCompletion ?? '—'}
                </div>
                <div className="text-xs text-gray-600">Completion</div>
              </div>
            </div>

            {/* Actions */}
            <div className="flex space-x-2">
              <Link to={`/parties/${party.id}`} className="flex-1">
                <button className="w-full bg-blue-600 text-white py-2 px-4 rounded-lg hover:bg-blue-700 transition-colors">
                  View Manifestos
                </button>
              </Link>
              <button className="flex-1 bg-gray-200 text-gray-800 py-2 px-4 rounded-lg hover:bg-gray-300 transition-colors">
                Compare
              </button>
            </div>
          </div>
        ))}
      </div>

      {filteredParties.length === 0 && !loading && (
        <div className="text-center py-12">
          <div className="text-gray-400 text-6xl mb-4">🏛️</div>
          <h3 className="text-lg font-medium text-gray-900 mb-2">No parties found</h3>
          <p className="text-gray-600">Try adjusting your search or filters</p>
        </div>
      )}
    </div>
  );
};