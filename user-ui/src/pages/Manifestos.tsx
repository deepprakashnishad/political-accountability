import React, { useEffect, useState } from 'react';
import { manifestoService } from '../services/api/manifestoService';
import type { Manifesto, ManifestoPoint } from '../types';
import { Link } from 'react-router-dom';

export const Manifestos: React.FC = () => {
  const [selectedParty, setSelectedParty] = useState('all');
  const [selectedLanguage, setSelectedLanguage] = useState('all');
  const [manifestos, setManifestos] = useState<Manifesto[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetch = async () => {
      setLoading(true);
      setError(null);
      try {
        const data = await manifestoService.getManifestos();
        console.log(data);
        setManifestos(data || []);
      } catch (err: any) {
        console.error('Failed to fetch manifestos:', err);
        setError(err?.message || 'Failed to load manifestos');
      } finally {
        setLoading(false);
      }
    };

    fetch();
  }, []);

  const parties = Array.from(new Set(manifestos.map(m => typeof m.party === 'string' ? m.party : (m.party as any)?.name || (m.party as any)?.id || 'Unknown')));
  parties.unshift('all');

  const languages = Array.from(new Set(manifestos.flatMap(m => m.supportedLanguages || []).concat(manifestos.map(m => m.primaryLanguage || '')).filter(Boolean)));
  languages.unshift('all');

  const filtered = manifestos.filter(m => {
    const matchesParty = selectedParty === 'all' || (typeof m.party === 'string' ? m.party === selectedParty : (m.party as any)?.name === selectedParty || (m.party as any)?.id === selectedParty);
    const matchesLang = selectedLanguage === 'all' || m.primaryLanguage === selectedLanguage || (m.supportedLanguages || []).includes(selectedLanguage);
    return matchesParty && matchesLang;
  });

  const computeProgress = (points?: ManifestoPoint[]) => {
    const total = (points || []).length;
    const completed = (points || []).filter(p => p.status === 'completed').length;
    const inProgress = (points || []).filter(p => p.status === 'in_progress').length;
    const notStarted = total - completed - inProgress;
    const percent = total === 0 ? 0 : Math.round(((completed + inProgress) / total) * 100);
    return { total, completed, inProgress, notStarted, percent };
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
              Filter by Language
            </label>
            <select
              value={selectedLanguage}
              onChange={(e) => setSelectedLanguage(e.target.value)}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
            >
              {languages.map(lang => (
                <option key={lang} value={lang}>
                  {lang === 'all' ? 'All Languages' : lang}
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {loading && <div className="p-6 bg-white rounded-xl text-center">Loading manifestos...</div>}
      {error && <div className="p-4 bg-red-50 border border-red-200 text-red-700 rounded">{error}</div>}

      <div className="space-y-6">
        {filtered.map(manifesto => {
          const { completed, inProgress, notStarted, percent } = computeProgress(manifesto.points);
          const level = (manifesto as any).level || 'national';
          return (
            <div key={manifesto.id} className="bg-white rounded-xl shadow-md hover:shadow-lg transition-shadow p-6">
              <div className="flex justify-between items-start mb-4">
                <div>
                  <h3 className="text-xl font-semibold text-gray-900 mb-2">{manifesto.title}</h3>
                  <div className="flex items-center space-x-4 text-sm text-gray-600">
                    <span className="font-medium">{typeof manifesto.party === 'string' ? manifesto.party : (manifesto.party as any)?.name || (manifesto.party as any)?.id}</span>
                    <span>•</span>
                    <span>{new Date(manifesto.publishedDate || manifesto.createdAt || Date.now()).getFullYear()} Manifesto</span>
                    <span>•</span>
                    <span className={`px-2 py-1 rounded-full text-xs ${getLevelColor(level)}`}>
                      {level.toUpperCase()}
                    </span>
                  </div>
                </div>
                <span className="text-sm text-gray-500">
                  Published {manifesto.publishedDate ? new Date(manifesto.publishedDate).toLocaleDateString() : '—'}
                </span>
              </div>

              <p className="text-gray-700 mb-6">{manifesto.summary}</p>

              <div className="space-y-4">
                <div className="flex justify-between text-sm">
                  <span className="text-gray-600">Overall Progress</span>
                  <span className="font-semibold">{percent}%</span>
                </div>

                <div className="w-full bg-gray-200 rounded-full h-3">
                  <div className="bg-blue-600 h-3 rounded-full transition-all duration-500" style={{ width: `${percent}%` }}></div>
                </div>

                <div className="grid grid-cols-3 gap-4 text-center">
                  <div>
                    <div className="text-2xl font-bold text-green-600">{completed}</div>
                    <div className="text-xs text-gray-600">Completed</div>
                  </div>
                  <div>
                    <div className="text-2xl font-bold text-yellow-600">{inProgress}</div>
                    <div className="text-xs text-gray-600">In Progress</div>
                  </div>
                  <div>
                    <div className="text-2xl font-bold text-gray-400">{notStarted}</div>
                    <div className="text-xs text-gray-600">Not Started</div>
                  </div>
                </div>
              </div>

              <div className="flex space-x-2 mt-6 pt-6 border-t border-gray-200">
                <Link to={`/manifestos/${manifesto.id}`} className="flex-1">
                  <button className="w-full bg-blue-600 text-white py-2 px-4 rounded-lg hover:bg-blue-700 transition-colors">View Details</button>
                </Link>
                <button className="flex-1 bg-green-600 text-white py-2 px-4 rounded-lg hover:bg-green-700 transition-colors">Track Promises</button>
                <button className="flex-1 bg-gray-200 text-gray-800 py-2 px-4 rounded-lg hover:bg-gray-300 transition-colors">Compare</button>
              </div>
            </div>
          );
        })}
      </div>

      {!loading && filtered.length === 0 && (
        <div className="text-center py-12">
          <div className="text-gray-400 text-6xl mb-4">📋</div>
          <h3 className="text-lg font-medium text-gray-900 mb-2">No manifestos found</h3>
          <p className="text-gray-600">Try adjusting your filters</p>
        </div>
      )}
    </div>
  );
};