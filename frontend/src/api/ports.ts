import { get, post } from './client';
import type { Port, PortCreate } from './types';

export function getPorts(): Promise<Port[]> {
  return get<Port[]>('/ports');
}

export function createPort(data: PortCreate): Promise<Port> {
  return post<Port>('/ports', data);
}
