import { get, post, del } from './client';
import type { Port, PortCreate } from './types';

export function getPorts(): Promise<Port[]> {
  return get<Port[]>('/ports');
}

export function getPort(id: number): Promise<Port> {
  return get<Port>(`/ports/${id}`);
}

export function createPort(data: PortCreate): Promise<Port> {
  return post<Port>('/ports', data);
}

export function deletePort(id: number): Promise<void> {
  return del(`/ports/${id}`);
}
