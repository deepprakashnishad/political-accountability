import React, { useState } from 'react';

interface Manifesto {
  id: string;
  title: string;
  party: string;
  electionYear: number;
  level: 'local' | 'state' | 'national';
  summary: string;
  totalPromises: number;
  completedPromises: number;
  inProgress: number;
  publishedDate: string;
}

export const Manifestos: React.FC = () => {
  const [selectedParty, setSelectedParty] = useState('all');
  const [selectedLevel, setSelectedLevel] = useState('all');

  const manifestos: Manifesto[] = [
    {
      id: '1',
      title: 'Building a Better Future',
      party: 'Democratic Party',
      electionYear: 2024,
      level: 'national',
      summary: 'Comprehensive plan for economic recovery, healthcare reform, and climate action',
      totalPromises: 45,
      completedPromises: 12,
      inProgress: 18,
      publishedDate: '2024-01-15'
    },
    {
      id: '2',
      title: 'Strength and Prosperity',
      party: 'Republican Party', 
      electionYear: 2024,
      level: 'national',
      summary: 'Focus on economic growth, national security, and traditional values',
      totalPromises: 38,
      completedPromises: 8,
      inProgress: 15,
      publishedDate: '2024-01-10'
    },
    {
      id: '3',
      title: 'Green New Deal',
      party: 'Green Party',
      electionYear: 2024,
      level: 'national',
      summary: 'Ambitious environmental and social reform package',
      totalPromises: 52,
      completedPromises: 6,
      inProgress: 22,
      publishedDate: '2024-01-20'
    },
    {
      id: '4',
      title: 'California Progress Plan',
      party: 'Democratic Party',
      electionYear: 2024,
      level: 'state',
      summary: 'State-level initiatives for education, infrastructure, and technology',
      totalPromises: 28,
      completedPromises: 5,
      inProgress: 12,
      publishedDate: '2024-02-01'
    }
  ];

  const parties = ['all', 'Democratic Party', 'Republican Party', 'Green Party'];
  const levels = ['all', 'national', 'state', 'local'];

  const filteredManifestos = manifestos.filter(manifesto => {
    const matchesParty = selectedParty === 'all' || manifesto.party === selectedParty;
    const matchesLevel = selectedLevel === 'all' || manifesto.level === selectedLevel;
    return matchesParty && matchesLevel;
  });

  const getProgressPercentage = (manifesto: Manifesto) => {
    return Math.round(((manifesto.completedPromises + manifesto.inProgress) / manifesto.totalPromises) * 100);
  };

  const getLevelColor = (level: string) => {
    switch (level) {
      case 'national': return 'bg-purple-100 text-purple-800';
      case 'state': return 'bg-blue-100 text-blue-800';
      case 'local': return 'bg-green-100 text-green-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Party Manifestos</h1>
          <p className="text-gray-600 mt-2">Explore election promises and track progress</p>
        </div>
      </div>

      {/* Filters */}
      <div className="bg-white rounded-xl shadow-md p-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Filter by Party
            </label>
            <select
              value={selectedParty}
              onChange={(e) => setSelectedParty(e.target.value)}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
            >
              {parties.map(party => (
                <option key={party} value={party}>
                  {party === 'all' ? 'All Parties' : party}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Filter by Level
            </label>
            <select
              value={selectedLevel}
              onChange={(e) => setSelectedLevel(e.target.value)}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
            >
              {levels.map(level => (
                <option key={level} value={level}>
                  {level === 'all' ? 'All Levels' : level.charAt(0).toUpperCase() + level.slice(1)}
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {/* Manifestos List */}
      <div className="space-y-6">
        {filteredManifestos.map(manifesto => {
          const progressPercentage = getProgressPercentage(manifesto);
          
          return (
            <div key={manifesto.id} className="bg-white rounded-xl shadow-md hover:shadow-lg transition-shadow p-6">
              <div className="flex justify-between items-start mb-4">
                <div>
                  <h3 className="text-xl font-semibold text-gray-900 mb-2">{manifesto.title}</h3>
                  <div className="flex items-center space-x-4 text-sm text-gray-600">
                    <span className="font-medium">{manifesto.party}</span>
                    <span>•</span>
                    <span>{manifesto.electionYear} Election</span>
                    <span>•</span>
                    <span className={`px-2 py-1 rounded-full text-xs ${getLevelColor(manifesto.level)}`}>
                      {manifesto.level.toUpperCase()}
                    </span>
                  </div>
                </div>
                <span className="text-sm text-gray-500">
                  Published {new Date(manifesto.publishedDate).toLocaleDateString()}
                </span>
              </div>

              <p className="text-gray-700 mb-6">{manifesto.summary}</p>

              {/* Progress Section */}
              <div className="space-y-4">
                <div className="flex justify-between text-sm">
                  <span className="text-gray-600">Overall Progress</span>
                  <span className="font-semibold">{progressPercentage}%</span>
                </div>
                
                <div className="w-full bg-gray-200 rounded-full h-3">
                  <div 
                    className="bg-blue-600 h-3 rounded-full transition-all duration-500"
                    style={{ width: `${progressPercentage}%` }}
                  ></div>
                </div>

                <div className="grid grid-cols-3 gap-4 text-center">
                  <div>
                    <div className="text-2xl font-bold text-green-600">{manifesto.completedPromises}</div>
                    <div className="text-xs text-gray-600">Completed</div>
                  </div>
                  <div>
                    <div className="text-2xl font-bold text-yellow-600">{manifesto.inProgress}</div>
                    <div className="text-xs text-gray-600">In Progress</div>
                  </div>
                  <div>
                    <div className="text-2xl font-bold text-gray-400">
                      {manifesto.totalPromises - manifesto.completedPromises - manifesto.inProgress}
                    </div>
                    <div className="text-xs text-gray-600">Not Started</div>
                  </div>
                </div>
              </div>

              {/* Actions */}
              <div className="flex space-x-2 mt-6 pt-6 border-t border-gray-200">
                <button className="flex-1 bg-blue-600 text-white py-2 px-4 rounded-lg hover:bg-blue-700 transition-colors">
                  View Details
                </button>
                <button className="flex-1 bg-green-600 text-white py-2 px-4 rounded-lg hover:bg-green-700 transition-colors">
                  Track Promises
                </button>
                <button className="flex-1 bg-gray-200 text-gray-800 py-2 px-4 rounded-lg hover:bg-gray-300 transition-colors">
                  Compare
                </button>
              </div>
            </div>
          );
        })}
      </div>

      {filteredManifestos.length === 0 && (
        <div className="text-center py-12">
          <div className="text-gray-400 text-6xl mb-4">📋</div>
          <h3 className="text-lg font-medium text-gray-900 mb-2">No manifestos found</h3>
          <p className="text-gray-600">Try adjusting your filters</p>
        </div>
      )}
    </div>
  );
};