import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { partyService } from '../services/api/partyService';
import type { PoliticalParty } from '../types';

export const PartyDetail: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [party, setParty] = useState<PoliticalParty | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!id) return;
    let mounted = true;
    const fetchParty = async () => {
      setLoading(true);
      setError(null);
      try {
        const data = await partyService.getParty(id!);
        if (mounted) setParty(data as PoliticalParty);
      } catch (err: any) {
        console.error('Failed to fetch party:', err);
        if (mounted) setError(err?.message || 'Failed to load party');
      } finally {
        if (mounted) setLoading(false);
      }
    };

    fetchParty();
    return () => { mounted = false };
  }, [id]);

  if (!id) return <div className="p-6">Invalid party</div>;

  return (
    <div className="max-w-4xl mx-auto space-y-6 p-6">
      <button
        onClick={() => navigate(-1)}
        className="text-sm text-blue-600 hover:underline"
      >
        ← Back
      </button>

      {loading && (
        <div className="p-6 bg-white rounded">Loading party...</div>
      )}

      {error && (
        <div className="p-4 bg-red-50 border border-red-200 text-red-700 rounded">{error}</div>
      )}

      {party && (
        <div className="bg-white rounded-xl shadow p-6">
          <div className="flex items-start justify-between mb-4">
            <div className="flex items-center space-x-4">
              <div className="text-5xl">{party.symbol || '🏛️'}</div>
              <div>
                <h1 className="text-2xl font-bold">{party.name}</h1>
                <p className="text-sm text-gray-600">Founded {party.foundedYear}</p>
              </div>
            </div>
            <div className="text-right text-sm text-gray-600">
              <div>{party.state || '—'}</div>
              <div>{party.primaryLanguage || '—'}</div>
            </div>
          </div>

          <p className="text-gray-700 mb-4">{party.description}</p>

          {party.categories && party.categories.length > 0 && (
            <div className="mb-4">
              <h3 className="font-semibold mb-2">Categories</h3>
              <div className="flex flex-wrap gap-2">
                {party.categories.map(c => (
                  <span key={c.id} className="px-2 py-1 bg-gray-100 rounded text-sm">{c.name}</span>
                ))}
              </div>
            </div>
          )}

          {party.campaigns && party.campaigns.length > 0 && (
            <div className="mb-4">
              <h3 className="font-semibold mb-2">Campaigns</h3>
              <ul className="list-disc pl-6 space-y-2">
                {party.campaigns.map(c => (
                  <li key={c.id}>
                    <div className="font-medium">{c.title || 'Untitled'}</div>
                    {c.summary && <div className="text-sm text-gray-600">{c.summary}</div>}
                  </li>
                ))}
              </ul>
            </div>
          )}

          {party.manifestos && party.manifestos.length > 0 && (
            <div className="mb-4">
              <h3 className="font-semibold mb-2">Manifestos</h3>
              <ul className="space-y-3">
                {party.manifestos.map(m => (
                  <li key={m.id} className="border p-3 rounded">
                    <div className="font-medium">{m.title || 'Untitled'}</div>
                    {m.summary && <div className="text-sm text-gray-600">{m.summary}</div>}
                  </li>
                ))}
              </ul>
            </div>
          )}

          <div className="mt-4 text-sm text-gray-500">Updated: {party.updatedAt || party.createdAt}</div>
        </div>
      )}
    </div>
  );
};

export default PartyDetail;
