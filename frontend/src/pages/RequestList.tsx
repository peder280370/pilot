import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useRequests, useDeleteRequest } from '@/hooks/useRequests';
import { StatusBadge } from '@/components/StatusBadge';
import { Button } from '@/components/ui/button';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import type { RequestStatus } from '@/api/types';

const statusOptions: { value: RequestStatus | 'all'; label: string }[] = [
  { value: 'all', label: 'All Statuses' },
  { value: 'pending', label: 'Pending' },
  { value: 'confirmed', label: 'Confirmed' },
  { value: 'completed', label: 'Completed' },
  { value: 'cancelled', label: 'Cancelled' },
];

export function RequestList() {
  const [statusFilter, setStatusFilter] = useState<RequestStatus | 'all'>('all');
  const { data: requests, isLoading } = useRequests(
    statusFilter === 'all' ? undefined : { status: statusFilter }
  );
  const deleteRequest = useDeleteRequest();

  const handleDelete = (id: string) => {
    if (confirm('Are you sure you want to delete this request?')) {
      deleteRequest.mutate(id);
    }
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleString();
  };

  return (
    <div>
      <div className="mb-6 flex items-center justify-between">
        <h2 className="text-2xl font-bold">Pilot Requests</h2>
        <div className="flex items-center gap-4">
          <Select
            value={statusFilter}
            onValueChange={(value) => setStatusFilter(value as RequestStatus | 'all')}
          >
            <SelectTrigger className="w-40">
              <SelectValue placeholder="Filter by status" />
            </SelectTrigger>
            <SelectContent>
              {statusOptions.map((option) => (
                <SelectItem key={option.value} value={option.value}>
                  {option.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          <Button asChild>
            <Link to="/requests/new">New Request</Link>
          </Button>
        </div>
      </div>

      {isLoading ? (
        <p>Loading...</p>
      ) : requests?.length === 0 ? (
        <p className="text-muted-foreground">No requests found.</p>
      ) : (
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Vessel</TableHead>
              <TableHead>Port</TableHead>
              <TableHead>Requested Time</TableHead>
              <TableHead>Status</TableHead>
              <TableHead>Contact</TableHead>
              <TableHead className="w-32">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {requests?.map((request) => (
              <TableRow key={request.id}>
                <TableCell className="font-medium">
                  {request.vessel_name}
                  {request.vessel_imo && (
                    <span className="ml-2 text-xs text-muted-foreground">
                      IMO: {request.vessel_imo}
                    </span>
                  )}
                </TableCell>
                <TableCell>{request.port_name}</TableCell>
                <TableCell>{formatDate(request.requested_datetime)}</TableCell>
                <TableCell>
                  <StatusBadge status={request.status} />
                </TableCell>
                <TableCell>{request.contact_email}</TableCell>
                <TableCell>
                  <div className="flex gap-2">
                    <Button variant="outline" size="sm" asChild>
                      <Link to={`/requests/${request.id}`}>View</Link>
                    </Button>
                    <Button
                      variant="destructive"
                      size="sm"
                      onClick={() => handleDelete(request.id)}
                      disabled={deleteRequest.isPending}
                    >
                      Delete
                    </Button>
                  </div>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      )}
    </div>
  );
}
