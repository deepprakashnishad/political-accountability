import React from 'react';
import { useAnalytics } from './../../services/hooks/useAnalytics';

interface TrackPartyButtonProps {
  partyId: string;
}

export const TrackPartyButton: React.FC<TrackPartyButtonProps> = ({ partyId }) => {
  const { trackParty, untrackParty, isPartyTracked } = useAnalytics();
  const [isTracking, setIsTracking] = React.useState(isPartyTracked(partyId));
  const [isLoading, setIsLoading] = React.useState(false);

  const handleClick = async () => {
    setIsLoading(true);
    if (isTracking) {
      await untrackParty(partyId);
      setIsTracking(false);
    } else {
      await trackParty(partyId);
      setIsTracking(true);
    }
    setIsLoading(false);
  };

  return (
    <button
      onClick={handleClick}
      disabled={isLoading}
      className={`px-4 py-2 rounded-lg transition-colors ${
        isTracking
          ? 'bg-red-100 text-red-800 hover:bg-red-200'
          : 'bg-blue-100 text-blue-800 hover:bg-blue-200'
      }`}
    >
      {isLoading ? '...' : isTracking ? '✓ Tracked' : 'Track Party'}
    </button>
  );
};