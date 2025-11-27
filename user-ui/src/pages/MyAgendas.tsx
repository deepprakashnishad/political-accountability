import React, { useState } from 'react';

interface UserAgenda {
  id: string;
  title: string;
  category: string;
  position: 'support' | 'oppose' | 'neutral';
  comment?: string;
  createdAt: string;
  matchedPromises: number;
}

export const MyAgendas: React.FC = () => {
  const [selectedPosition, setSelectedPosition] = useState<string>('all');

  const userAgendas: UserAgenda[] = [
    {
      id: '1',
      title: 'Universal Healthcare Coverage',
      category: 'Healthcare',
      position: 'support',
      comment: 'Essential for public welfare and economic stability',
      createdAt: '2024-01-15',
      matchedPromises: 3
    },
    {
      id: '2',
      title: 'Free College Education',
      category: 'Education',
      position: 'support',
      comment: 'Should be accessible to all qualified students',
      createdAt: '2024-01-10',
      matchedPromises: 2
    },
    {
      id: '3',
      title: 'Carbon Tax Implementation',
      category: 'Environment',
      position: 'support',
      createdAt: '2024-01-08',
      matchedPromises: 1
    },
    {
      id: '4',
      title: 'Privatization of Public Utilities',
      category: 'Infrastructure',
      position: 'oppose',
      comment: 'Public services should remain under public control',
      createdAt: '2024-01-05',
      matchedPromises: 2
    }
  ];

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

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">My Agendas</h1>
          <p className="text-gray-600 mt-2">Your political positions and priorities</p>
        </div>
        <button className="bg-blue-600 text-white px-6 py-3 rounded-lg hover:bg-blue-700 transition-colors font-medium">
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
                  <h3 className="text-xl font-semibold text-gray-900 mb-2">{agenda.title}</h3>
                  <div className="flex items-center space-x-4 text-sm text-gray-600 mb-2">
                    <span className="bg-gray-100 px-2 py-1 rounded">#{agenda.category}</span>
                    <span>Added {new Date(agenda.createdAt).toLocaleDateString()}</span>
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
                  <strong>{agenda.matchedPromises}</strong> matching party promises
                </span>
              </div>
              <div className="flex space-x-2">
                <button className="px-4 py-2 text-blue-600 hover:bg-blue-50 rounded-lg transition-colors">
                  Compare
                </button>
                <button className="px-4 py-2 text-gray-600 hover:bg-gray-50 rounded-lg transition-colors">
                  Edit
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