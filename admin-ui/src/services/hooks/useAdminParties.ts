import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { partyService, CreatePartyRequest, UpdatePartyRequest } from '../api/partyService';

// Query keys for caching
export const partyKeys = {
  all: ['parties'] as const,
  lists: () => [...partyKeys.all, 'list'] as const,
  list: (filters: any) => [...partyKeys.lists(), { filters }] as const,
  details: () => [...partyKeys.all, 'detail'] as const,
  detail: (id: string) => [...partyKeys.details(), id] as const,
};

// Get all parties
export const useParties = () => {
  return useQuery({
    queryKey: partyKeys.lists(),
    queryFn: () => partyService.getParties(),
    staleTime: 5 * 60 * 1000, // 5 minutes
    retry: (failureCount, error: any) => {
      console.log(`Retry attempt #${failureCount} for fetching parties due to error:`, error);
      // Don't retry on 4xx errors
      if (error?.response?.status >= 400 && error?.response?.status < 500) {
        return false;
      }
      return failureCount < 3;
    },
  });
};

// Get single party
export const useParty = (id: string) => {
  return useQuery({
    queryKey: partyKeys.detail(id),
    queryFn: () => partyService.getParty(id),
    enabled: !!id,
    staleTime: 5 * 60 * 1000,
  });
};

// Create party mutation
export const useCreateParty = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (data: CreatePartyRequest) => partyService.createParty(data),
    onSuccess: () => {
      // Invalidate and refetch parties list
      queryClient.invalidateQueries({ queryKey: partyKeys.lists() });
    },
    onError: (error: any) => {
      console.error('Failed to create party:', error);
    },
  });
};

// Update party mutation
export const useUpdateParty = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, data }: { id: string; data: UpdatePartyRequest }) => 
      partyService.updateParty(id, data),
    onSuccess: (_, variables) => {
      // Invalidate both list and specific party
      queryClient.invalidateQueries({ queryKey: partyKeys.lists() });
      queryClient.invalidateQueries({ queryKey: partyKeys.detail(variables.id) });
    },
  });
};

// Delete party mutation
export const useDeleteParty = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: string) => partyService.deleteParty(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: partyKeys.lists() });
    },
  });
};

export const useDashboardStats = () => {
  return useQuery({
    queryKey:['dashboard-stats'],
    queryFn: partyService.getDashboardStats,
    staleTime: 60 * 1000, // 1 minute
    refetchOnWindowFocus: true,
  });
};

export const usePartyHealthCheck = () => {
  return useQuery({
    queryKey: ['health-check'],
    queryFn: partyService.healthCheck,
    refetchOnWindowFocus: true,
    refetchInterval: 30 * 1000, // Check every 30 seconds
  });
};