import React, { useState } from 'react';

export const CompareNeeds: React.FC = () => {
  const [selectedAgenda, setSelectedAgenda] = useState('all');

  const comparisonData = {
    userAgendas: [
      { id: '1', title: 'Universal Healthcare Coverage', category: 'Healthcare' },
      { id: '2', title: 'Free College Education', category: 'Education' },
      { id: '3', title: 'Carbon Tax Implementation', category: 'Environment' },
    ],
    partyMatches: [
      {
        party: 'Democratic Party',
        matches: [
          { agendaId: '1', alignment: 95, status: 'promised' },
          { agendaId: '2', alignment: 85, status: 'in_progress' },
          { agendaId: '3', alignment: 90, status: 'promised' },
        ]
      },
      {
        party: 'Republican Party',
        matches: [
          { agendaId: '1', alignment: 25, status: 'opposed' },
          { agendaId: '2', alignment: 30, status: 'opposed' },
          { agendaId: '3', alignment: 40, status: 'neutral' },
        ]
      },
      {
        party: 'Green Party',
        matches: [
          { agendaId: '1', alignment: 100, status: 'completed' },
          { agendaId: '2', alignment: 95, status: 'promised' },
          { agendaId: '3', alignment: 100, status: 'in_progress' },
        ]
      }
    ]
  };

  const getAlignmentColor = (alignment: number) => {
    if (alignment >= 80) return 'text-green-600 bg-green-100';
    if (alignment >= 60) return 'text-yellow-600 bg-yellow-100';
    if (alignment >= 40) return 'text-orange-600 bg-orange-100';
    return 'text-red-600 bg-red-100';
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'completed': return '✅';
      case 'in_progress': return '🔄';
      case 'promised': return '📋';
      case 'opposed': return '❌';
      case 'neutral': return '➖';
      default: return '📊';
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Compare Your Needs</h1>
          <p className="text-gray-600 mt-2">See how party promises align with your agendas</p>
        </div>
        <select
          value={selectedAgenda}
          onChange={(e) => setSelectedAgenda(e.target.value)}
          className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
        >
          <option value="all">All Agendas</option>
          {comparisonData.userAgendas.map(agenda => (
            <option key={agenda.id} value={agenda.id}>{agenda.title}</option>
          ))}
        </select>
      </div>

      {/* Comparison Table */}
      <div className="bg-white rounded-xl shadow-md overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-4 text-left text-sm font-semibold text-gray-900">
                  Political Party
                </th>
                {comparisonData.userAgendas.map(agenda => (
                  <th key={agenda.id} className="px-6 py-4 text-center text-sm font-semibold text-gray-900">
                    <div className="max-w-xs">
                      <div className="font-medium">{agenda.title}</div>
                      <div className="text-xs text-gray-600 mt-1">{agenda.category}</div>
                    </div>
                  </th>
                ))}
                <th className="px-6 py-4 text-center text-sm font-semibold text-gray-900">
                  Overall Match
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200">
              {comparisonData.partyMatches.map(party => {
                const overallMatch = Math.round(
                  party.matches.reduce((sum, match) => sum + match.alignment, 0) / party.matches.length
                );

                return (
                  <tr key={party.party} className="hover:bg-gray-50">
                    <td className="px-6 py-4">
                      <div className="flex items-center">
                        <div className="text-2xl mr-3">🏛️</div>
                        <div>
                          <div className="font-medium text-gray-900">{party.party}</div>
                          <div className="text-sm text-gray-600">{overallMatch}% match</div>
                        </div>
                      </div>
                    </td>
                    
                    {party.matches.map(match => (
                      <td key={match.agendaId} className="px-6 py-4 text-center">
                        <div className="flex flex-col items-center space-y-2">
                          <span className={`px-3 py-1 rounded-full text-sm font-medium ${getAlignmentColor(match.alignment)}`}>
                            {match.alignment}%
                          </span>
                          <div className="flex items-center space-x-1 text-sm text-gray-600">
                            <span>{getStatusIcon(match.status)}</span>
                            <span>
                              {match.status.replace('_', ' ').replace(/\b\w/g, l => l.toUpperCase())}
                            </span>
                          </div>
                        </div>
                      </td>
                    ))}
                    
                    <td className="px-6 py-4 text-center">
                      <div className={`inline-flex items-center px-4 py-2 rounded-full text-lg font-bold ${getAlignmentColor(overallMatch)}`}>
                        {overallMatch}%
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Legend */}
      <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
        <h3 className="font-semibold text-blue-900 mb-3">How to read this table</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
          <div>
            <p className="text-blue-800 font-medium mb-2">Alignment Scores:</p>
            <div className="space-y-1">
              <div className="flex items-center space-x-2">
                <span className="w-3 h-3 bg-green-100 border border-green-300 rounded"></span>
                <span>80-100%: Strong alignment</span>
              </div>
              <div className="flex items-center space-x-2">
                <span className="w-3 h-3 bg-yellow-100 border border-yellow-300 rounded"></span>
                <span>60-79%: Moderate alignment</span>
              </div>
              <div className="flex items-center space-x-2">
                <span className="w-3 h-3 bg-red-100 border border-red-300 rounded"></span>
                <span>Below 60%: Weak alignment</span>
              </div>
            </div>
          </div>
          <div>
            <p className="text-blue-800 font-medium mb-2">Status Icons:</p>
            <div className="space-y-1">
              <div className="flex items-center space-x-2">
                <span>✅</span>
                <span>Promise completed</span>
              </div>
              <div className="flex items-center space-x-2">
                <span>🔄</span>
                <span>Work in progress</span>
              </div>
              <div className="flex items-center space-x-2">
                <span>📋</span>
                <span>Promise made</span>
              </div>
              <div className="flex items-center space-x-2">
                <span>❌</span>
                <span>Position opposed</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};