import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import {
  getRequests,
  getRequest,
  createRequest,
  updateRequest,
  deleteRequest,
  type GetRequestsParams,
} from '@/api/requests';
import type { PilotServiceRequestCreate, PilotServiceRequestUpdate } from '@/api/types';

export function useRequests(params?: GetRequestsParams) {
  return useQuery({
    queryKey: ['requests', params],
    queryFn: () => getRequests(params),
  });
}

export function useRequest(id: string) {
  return useQuery({
    queryKey: ['requests', id],
    queryFn: () => getRequest(id),
    enabled: !!id,
  });
}

export function useCreateRequest() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (data: PilotServiceRequestCreate) => createRequest(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['requests'] });
    },
  });
}

export function useUpdateRequest() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, data }: { id: string; data: PilotServiceRequestUpdate }) =>
      updateRequest(id, data),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ['requests'] });
      queryClient.invalidateQueries({ queryKey: ['requests', variables.id] });
    },
  });
}

export function useDeleteRequest() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: string) => deleteRequest(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['requests'] });
    },
  });
}
