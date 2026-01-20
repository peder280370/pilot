import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { getPorts, createPort } from '@/api/ports';
import type { PortCreate } from '@/api/types';

export function usePorts() {
  return useQuery({
    queryKey: ['ports'],
    queryFn: getPorts,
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
