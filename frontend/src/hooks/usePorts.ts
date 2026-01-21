import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { getPorts, getPort, createPort, deletePort } from '@/api/ports';
import type { PortCreate } from '@/api/types';

export function usePorts() {
  return useQuery({
    queryKey: ['ports'],
    queryFn: getPorts,
  });
}

export function usePort(id: number) {
  return useQuery({
    queryKey: ['ports', id],
    queryFn: () => getPort(id),
    enabled: !!id,
  });
}

export function useCreatePort() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (data: PortCreate) => createPort(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['ports'] });
    },
  });
}

export function useDeletePort() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: number) => deletePort(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['ports'] });
    },
  });
}
