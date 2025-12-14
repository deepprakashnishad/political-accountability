import React, { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { manifestoService } from '../services/api/manifestoService';
import { manifestoPointService } from '../services/api/manifestoPointService';
import type { Manifesto, ManifestoPoint } from '../types';

const ManifestoDetail: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const [manifesto, setManifesto] = useState<Manifesto | null>(null);
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [selectedLanguage, setSelectedLanguage] = useState<string>('original');
  const [translated, setTranslated] = useState<any>(null);

  useEffect(() => {
    if (!id) return;
    const load = async () => {
      setLoading(true);
      setError(null);
      try {
        const data = await manifestoService.getManifesto(id);
        setManifesto(data);
      } catch (err: any) {
        console.error('Failed to load manifesto', err);
        setError(err?.message || 'Failed to load manifesto');
      } finally {
        setLoading(false);
      }
    };

    load();
  }, [id]);

  useEffect(() => {
    if (!id) return;
    if (selectedLanguage === 'original') {
      setTranslated(null);
      return;
    }

    let cancelled = false;
    const loadTranslation = async () => {
      try {
        const t = await manifestoService.getTranslatedContent(id, selectedLanguage);
        if (!cancelled) setTranslated(t);
      } catch (err) {
        console.warn('Failed to fetch translation', err);
        if (!cancelled) setTranslated(null);
      }
    };

    loadTranslation();

    return () => {
      cancelled = true;
    };
  }, [id, selectedLanguage]);

  const computeProgress = (points?: ManifestoPoint[]) => {
    const total = (points || []).length;
    const completed = (points || []).filter(p => p.status === 'completed').length;
    const inProgress = (points || []).filter(p => p.status === 'in_progress').length;
    const notStarted = total - completed - inProgress;
    const percent = total === 0 ? 0 : Math.round(((completed + inProgress) / total) * 100);
    return { total, completed, inProgress, notStarted, percent };
  };

  if (loading) return <div className="p-6">Loading manifesto...</div>;
  if (error) return <div className="p-6 text-red-600">{error}</div>;
  if (!manifesto) return <div className="p-6">No manifesto found.</div>;

  const points: ManifestoPoint[] = translated?.points || manifesto.points || [];
  const summary: string | undefined = translated?.summary || manifesto.summary;
  const { percent, completed, inProgress, notStarted } = computeProgress(points);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">{manifesto.title}</h1>
          <p className="text-gray-600 mt-1">{typeof manifesto.party === 'string' ? manifesto.party : (manifesto.party as any)?.name || (manifesto.party as any)?.id}</p>
        </div>
        <div className="flex items-center space-x-3">
          <Link to="/manifestos">
            <button className="px-4 py-2 rounded border">Back</button>
          </Link>
        </div>
      </div>

      <div className="bg-white rounded-xl shadow p-6">
        <div className="flex justify-between items-start">
          <div className="max-w-3xl">
            <div className="text-sm text-gray-500 mb-2">Published: {manifesto.publishedDate ? new Date(manifesto.publishedDate).toLocaleDateString() : '—'}</div>
            <p className="text-gray-700 mb-4">{summary}</p>
          </div>

          <div className="w-64">
            <label className="block text-xs text-gray-600 mb-2">Language</label>
            <select value={selectedLanguage} onChange={(e) => setSelectedLanguage(e.target.value)} className="w-full border rounded px-3 py-2">
              <option value="original">Original</option>
              {manifesto.primaryLanguage && manifesto.primaryLanguage !== '' && (
                <option value={manifesto.primaryLanguage}>{manifesto.primaryLanguage}</option>
              )}
              {(manifesto.supportedLanguages || []).map(lang => (
                <option key={lang} value={lang}>{lang}</option>
              ))}
            </select>
            <div className="mt-4 text-sm text-gray-600">
              <div className="mb-1">Progress</div>
              <div className="w-full bg-gray-200 rounded-full h-3 mb-2">
                <div className="bg-blue-600 h-3 rounded-full" style={{ width: `${percent}%` }} />
              </div>
              <div className="text-xs text-gray-600">{percent}% — {completed} completed, {inProgress} in progress, {notStarted} not started</div>
            </div>
          </div>
        </div>
      </div>

      <div className="bg-white rounded-xl shadow p-6">
        <h2 className="text-xl font-semibold mb-4">Manifesto Points</h2>
        {points.length === 0 && <div className="text-gray-500">No points published for this manifesto.</div>}

        <div className="space-y-4">
          {points.map(point => (
            <div key={point.id} className="p-4 border rounded-lg">
              <div className="flex justify-between items-start">
                <div className="max-w-3xl">
                  <h3 className="font-medium text-gray-900">{point.title}</h3>
                  <p className="text-sm text-gray-600 mt-1">{point.description}</p>
                </div>
                <div className="flex flex-col items-end space-y-2">
                  <select
                    value={point.status}
                    onChange={async (e) => {
                      const newStatus = e.target.value as ManifestoPoint['status'];
                      // optimistic update: update local state immediately
                      const updateLocal = (updatedPoints: ManifestoPoint[]) => {
                        if (translated) {
                          setTranslated({ ...translated, points: updatedPoints });
                        } else if (manifesto) {
                          setManifesto({ ...manifesto, points: updatedPoints });
                        }
                      };

                      const currentPoints: ManifestoPoint[] = translated?.points || manifesto?.points || [];
                      const updatedPoints = currentPoints.map(p => p.id === point.id ? { ...p, status: newStatus } : p);
                      updateLocal(updatedPoints);

                      try {
                        await manifestoPointService.update(point.id, { status: newStatus });
                      } catch (err: any) {
                        console.error('Failed to update point status', err);
                        // revert on failure
                        updateLocal(currentPoints);
                        setError(err?.message || 'Failed to update point status');
                      }
                    }}
                    className="border rounded px-2 py-1 bg-white"
                  >
                    <option value="not_started">Not Started</option>
                    <option value="in_progress">In Progress</option>
                    <option value="completed">Completed</option>
                    <option value="delayed">Delayed</option>
                  </select>

                  <span className={`px-2 py-1 text-xs rounded ${point.status === 'completed' ? 'bg-green-100 text-green-800' : point.status === 'in_progress' ? 'bg-yellow-100 text-yellow-800' : point.status === 'delayed' ? 'bg-orange-100 text-orange-800' : 'bg-gray-100 text-gray-800'}`}>{point.status.replace('_', ' ')}</span>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="flex space-x-2">
        <Link to="/manifestos">
          <button className="px-4 py-2 rounded bg-gray-100">Back to manifestos</button>
        </Link>
        <button className="px-4 py-2 rounded bg-blue-600 text-white">Track Promises</button>
      </div>
    </div>
  );
};

export default ManifestoDetail;
