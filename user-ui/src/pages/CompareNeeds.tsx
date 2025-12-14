import React, { useEffect, useState } from 'react';
import { userAgendaService } from '../services/api/userAgendaService';
import { partyService } from '../services/api/partyService';
import { manifestoService } from '../services/api/manifestoService';
import type { UserAgenda, PoliticalParty, ManifestoPoint } from '../types';

type PartyMatch = {
  party: string;
  partyId?: string;
  matches: Array<{ agendaId: string; alignment: number; status: string }>;
};

export const CompareNeeds: React.FC = () => {
  const [selectedAgenda, setSelectedAgenda] = useState('all');
  const [userAgendas, setUserAgendas] = useState<UserAgenda[]>([]);
  const [partyMatches, setPartyMatches] = useState<PartyMatch[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const load = async () => {
      setLoading(true);
      setError(null);
      try {
        const agendas = await userAgendaService.getAll();
        setUserAgendas(agendas || []);

        const parties = await partyService.getParties();

        // For each party, fetch manifestos and compute simple alignment
        const partyMatchPromises = parties.map(async (p: PoliticalParty) => {
          // fetch manifestos for this party
          let manifestos = [] as any[];
          try {
            manifestos = await manifestoService.getByParty((p as any).id || (p as any)._id || (p as any).id);
          } catch (e) {
            // ignore manifesto fetch errors per-party
            manifestos = [];
          }

          // Flatten points across manifestos
          const points: ManifestoPoint[] = (manifestos || []).flatMap(m => (m.points || []).map((pt: any) => ({ ...pt })));

          const matches = (agendas || []).map(a => {
            const keywords = (a.agenda?.title || a.agenda?.description || a.agenda || a.comment || '')
              .toString()
              .toLowerCase()
              .split(/\W+/)
              .filter(Boolean);

            if (points.length === 0 || keywords.length === 0) {
              return { agendaId: (a as any).id || '', alignment: 0, status: 'neutral' };
            }

            let matchedPoints = 0;
            const statusCounts: Record<string, number> = {};

            for (const pt of points) {
              const hay = ((pt.title || '') + ' ' + (pt.description || '')).toLowerCase();
              for (const kw of keywords) {
                if (hay.includes(kw)) {
                  matchedPoints++;
                  statusCounts[pt.status || 'not_started'] = (statusCounts[pt.status || 'not_started'] || 0) + 1;
                  break;
                }
              }
            }

            const alignment = points.length === 0 ? 0 : Math.min(100, Math.round((matchedPoints / points.length) * 100));

            // pick status by majority among matched points
            let chosenStatus = 'neutral';
            if (matchedPoints > 0) {
              const ordered = Object.entries(statusCounts).sort((a, b) => b[1] - a[1]);
              chosenStatus = ordered[0][0] || 'promised';
            }

            return { agendaId: (a as any).id || '', alignment, status: chosenStatus };
          });

          return { party: p.name || (p as any).title || 'Unknown', partyId: (p as any).id || (p as any)._id, matches } as PartyMatch;
        });

        const results = await Promise.all(partyMatchPromises);
        setPartyMatches(results || []);
      } catch (err: any) {
        console.error('Compare load failed', err);
        setError(err?.message || 'Failed to compute comparisons');
      } finally {
        setLoading(false);
      }
    };

    load();
  }, []);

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

  if (loading) return <div className="p-6 text-center">Loading comparisons...</div>;
  if (error) return <div className="p-6 text-red-600">{error}</div>;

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
          {userAgendas.map(agenda => (
            <option key={(agenda as any).id} value={(agenda as any).id}>{agenda.agenda?.title || agenda.comment || 'Agenda'}</option>
          ))}
        </select>
      </div>

      {/* Comparison Table */}
      <div className="bg-white rounded-xl shadow-md overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-4 text-left text-sm font-semibold text-gray-900">Political Party</th>
                {userAgendas.map(agenda => (
                  <th key={(agenda as any).id} className="px-6 py-4 text-center text-sm font-semibold text-gray-900">
                    <div className="max-w-xs">
                      <div className="font-medium">{agenda.agenda?.title || agenda.comment}</div>
                      <div className="text-xs text-gray-600 mt-1">{(agenda.agenda as any)?.category?.name || ''}</div>
                    </div>
                  </th>
                ))}
                <th className="px-6 py-4 text-center text-sm font-semibold text-gray-900">Overall Match</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200">
              {partyMatches.map(party => {
                const overallMatch = Math.round(
                  party.matches.reduce((sum, match) => sum + match.alignment, 0) / (party.matches.length || 1)
                );

                // optionally filter by selectedAgenda
                const displayedMatches = selectedAgenda === 'all' ? party.matches : party.matches.filter(m => m.agendaId === selectedAgenda);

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

                    {displayedMatches.map(match => (
                      <td key={match.agendaId} className="px-6 py-4 text-center">
                        <div className="flex flex-col items-center space-y-2">
                          <span className={`px-3 py-1 rounded-full text-sm font-medium ${getAlignmentColor(match.alignment)}`}>{match.alignment}%</span>
                          <div className="flex items-center space-x-1 text-sm text-gray-600">
                            <span>{getStatusIcon(match.status)}</span>
                            <span>{match.status.replace('_', ' ').replace(/\b\w/g, l => l.toUpperCase())}</span>
                          </div>
                        </div>
                      </td>
                    ))}

                    <td className="px-6 py-4 text-center">
                      <div className={`inline-flex items-center px-4 py-2 rounded-full text-lg font-bold ${getAlignmentColor(overallMatch)}`}>{overallMatch}%</div>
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
              <div className="flex items-center space-x-2"><span>✅</span><span>Promise completed</span></div>
              <div className="flex items-center space-x-2"><span>🔄</span><span>Work in progress</span></div>
              <div className="flex items-center space-x-2"><span>📋</span><span>Promise made</span></div>
              <div className="flex items-center space-x-2"><span>❌</span><span>Position opposed</span></div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};