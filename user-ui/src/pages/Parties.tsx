import React, { useState } from 'react';

interface PoliticalParty {
  id: string;
  name: string;
  symbol: string;
  description: string;
  foundedYear: number;
  state?: string;
  ideology: string;
  currentSeats: number;
  manifestoCount: number;
  promiseCompletion: number;
}

export const Parties: React.FC = () => {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedState, setSelectedState] = useState('all');

  const parties: PoliticalParty[] = [
    {
      id: '1',
      name: 'Democratic Party',
      symbol: '🐴',
      description: 'Progressive party focusing on social equality and environmental protection',
      foundedYear: 1828,
      ideology: 'Social Liberalism',
      currentSeats: 45,
      manifestoCount: 8,
      promiseCompletion: 72
    },
    {
      id: '2', 
      name: 'Republican Party',
      symbol: '🐘',
      description: 'Conservative party emphasizing free markets and traditional values',
      foundedYear: 1854,
      ideology: 'Conservatism',
      currentSeats: 52,
      manifestoCount: 7,
      promiseCompletion: 68
    },
    {
      id: '3',
      name: 'Green Party',
      symbol: '🌻',
      description: 'Environmentalist party advocating for sustainability and social justice',
      foundedYear: 2001,
      ideology: 'Green Politics',
      currentSeats: 3,
      manifestoCount: 4,
      promiseCompletion: 85
    },
    {
      id: '4',
      name: 'Libertarian Party',
      symbol: '🏴',
      description: 'Party promoting individual liberty and minimal government intervention',
      foundedYear: 1971,
      state: 'National',
      ideology: 'Libertarianism',
      currentSeats: 1,
      manifestoCount: 3,
      promiseCompletion: 60
    }
  ];

  const states = ['all', 'National', 'California', 'Texas', 'New York', 'Florida'];

  const filteredParties = parties.filter(party => {
    const matchesSearch = party.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         party.description.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesState = selectedState === 'all' || party.state === selectedState;
    return matchesSearch && matchesState;
  });

  const getCompletionColor = (percentage: number) => {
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

      {/* Parties Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {filteredParties.map(party => (
          <div key={party.id} className="bg-white rounded-xl shadow-md hover:shadow-lg transition-shadow p-6">
            <div className="flex items-start justify-between mb-4">
              <div className="flex items-center space-x-4">
                <div className="text-4xl">{party.symbol}</div>
                <div>
                  <h3 className="text-xl font-semibold text-gray-900">{party.name}</h3>
                  <p className="text-sm text-gray-600">Founded {party.foundedYear}</p>
                </div>
              </div>
              <span className="px-3 py-1 bg-blue-100 text-blue-800 text-sm rounded-full">
                {party.ideology}
              </span>
            </div>

            <p className="text-gray-700 mb-4">{party.description}</p>

            {/* Stats */}
            <div className="grid grid-cols-3 gap-4 mb-4">
              <div className="text-center">
                <div className="text-2xl font-bold text-gray-900">{party.currentSeats}</div>
                <div className="text-xs text-gray-600">Seats</div>
              </div>
              <div className="text-center">
                <div className="text-2xl font-bold text-gray-900">{party.manifestoCount}</div>
                <div className="text-xs text-gray-600">Manifestos</div>
              </div>
              <div className="text-center">
                <div className={`text-2xl font-bold ${getCompletionColor(party.promiseCompletion)} px-2 py-1 rounded`}>
                  {party.promiseCompletion}%
                </div>
                <div className="text-xs text-gray-600">Completion</div>
              </div>
            </div>

            {/* Actions */}
            <div className="flex space-x-2">
              <button className="flex-1 bg-blue-600 text-white py-2 px-4 rounded-lg hover:bg-blue-700 transition-colors">
                View Manifestos
              </button>
              <button className="flex-1 bg-gray-200 text-gray-800 py-2 px-4 rounded-lg hover:bg-gray-300 transition-colors">
                Compare
              </button>
            </div>
          </div>
        ))}
      </div>

      {filteredParties.length === 0 && (
        <div className="text-center py-12">
          <div className="text-gray-400 text-6xl mb-4">🏛️</div>
          <h3 className="text-lg font-medium text-gray-900 mb-2">No parties found</h3>
          <p className="text-gray-600">Try adjusting your search or filters</p>
        </div>
      )}
    </div>
  );
};