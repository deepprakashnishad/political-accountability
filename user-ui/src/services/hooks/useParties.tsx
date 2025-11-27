import { useQuery } from '@tanstack/react-query';
import { partyService } from '../api/partyService';
import { PoliticalParty } from '../../types';

export const useParties = () => {
  return useQuery<PoliticalParty[], Error>({
    queryKey: ['parties'],
    queryFn: () => partyService.getParties(),
    staleTime: 5 * 60 * 1000, // 5 minutes
  });
};

export const useParty = (id: string) => {
  return useQuery<PoliticalParty, Error>({
    queryKey: ['party', id],
    queryFn: () => partyService.getParty(id),
    enabled: !!id,
  });
};

export const usePartiesByState = (state: string) => {
  return useQuery<PoliticalParty[], Error>({
    queryKey: ['parties', 'state', state],
    queryFn: () => partyService.getPartiesByState(state),
    enabled: !!state,
  });
};