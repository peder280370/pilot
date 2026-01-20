export type RequestStatus = 'pending' | 'confirmed' | 'completed' | 'cancelled';

export interface Port {
  id: number;
  name: string;
  country: string;
  unlocode: string | null;
}

export interface PortCreate {
  name: string;
  country: string;
  unlocode?: string | null;
}

export interface PilotServiceRequest {
  id: string;
  port_id: number;
  port_name: string;
  requested_datetime: string;
  vessel_name: string;
  vessel_imo: string | null;
  contact_email: string;
  status: RequestStatus;
  created_at: string;
  updated_at: string;
}

export interface PilotServiceRequestCreate {
  port_id: number;
  port_name: string;
  requested_datetime: string;
  vessel_name: string;
  vessel_imo?: string | null;
  contact_email: string;
}

export interface PilotServiceRequestUpdate {
  status?: RequestStatus;
  requested_datetime?: string;
  contact_email?: string;
}
