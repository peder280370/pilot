import { get, post, patch, del } from './client';
import type {
  PilotServiceRequest,
  PilotServiceRequestCreate,
  PilotServiceRequestUpdate,
  RequestStatus,
} from './types';

export interface GetRequestsParams {
  status?: RequestStatus;
  port_id?: number;
}

export function getRequests(params?: GetRequestsParams): Promise<PilotServiceRequest[]> {
  const searchParams = new URLSearchParams();
  if (params?.status) searchParams.set('status', params.status);
  if (params?.port_id) searchParams.set('port_id', String(params.port_id));
  const query = searchParams.toString();
  return get<PilotServiceRequest[]>(`/requests${query ? `?${query}` : ''}`);
}

export function getRequest(id: string): Promise<PilotServiceRequest> {
  return get<PilotServiceRequest>(`/requests/${id}`);
}

export function createRequest(data: PilotServiceRequestCreate): Promise<PilotServiceRequest> {
  return post<PilotServiceRequest>('/requests', data);
}

export function updateRequest(
  id: string,
  data: PilotServiceRequestUpdate
): Promise<PilotServiceRequest> {
  return patch<PilotServiceRequest>(`/requests/${id}`, data);
}

export function deleteRequest(id: string): Promise<void> {
  return del(`/requests/${id}`);
}
