import { useParams, useNavigate } from 'react-router-dom';
import { useRequest, useUpdateRequest, useDeleteRequest } from '@/hooks/useRequests';
import { StatusBadge } from '@/components/StatusBadge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import type { RequestStatus } from '@/api/types';

const statusOptions: { value: RequestStatus; label: string }[] = [
  { value: 'pending', label: 'Pending' },
  { value: 'confirmed', label: 'Confirmed' },
  { value: 'completed', label: 'Completed' },
  { value: 'cancelled', label: 'Cancelled' },
];

export function RequestDetail() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { data: request, isLoading } = useRequest(id!);
  const updateRequest = useUpdateRequest();
  const deleteRequest = useDeleteRequest();

  const handleStatusChange = (status: RequestStatus) => {
    if (!id) return;
    updateRequest.mutate({ id, data: { status } });
  };

  const handleDelete = () => {
    if (!id) return;
    if (confirm('Are you sure you want to delete this request?')) {
      deleteRequest.mutate(id, {
        onSuccess: () => navigate('/'),
      });
    }
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleString();
  };

  if (isLoading) {
    return <p>Loading...</p>;
  }

  if (!request) {
    return <p>Request not found.</p>;
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-bold">Request Details</h2>
        <div className="flex gap-2">
          <Button variant="outline" onClick={() => navigate('/')}>
            Back to List
          </Button>
          <Button
            variant="destructive"
            onClick={handleDelete}
            disabled={deleteRequest.isPending}
          >
            Delete
          </Button>
        </div>
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Vessel Information</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <div>
              <p className="text-sm text-muted-foreground">Vessel Name</p>
              <p className="font-medium">{request.vessel_name}</p>
            </div>
            {request.vessel_imo && (
              <div>
                <p className="text-sm text-muted-foreground">IMO Number</p>
                <p className="font-medium">{request.vessel_imo}</p>
              </div>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Port Information</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <div>
              <p className="text-sm text-muted-foreground">Port</p>
              <p className="font-medium">{request.port_name}</p>
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Requested Date/Time</p>
              <p className="font-medium">{formatDate(request.requested_datetime)}</p>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Contact</CardTitle>
          </CardHeader>
          <CardContent>
            <div>
              <p className="text-sm text-muted-foreground">Email</p>
              <p className="font-medium">{request.contact_email}</p>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Status</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center gap-3">
              <span className="text-sm text-muted-foreground">Current:</span>
              <StatusBadge status={request.status} />
            </div>
            <div className="flex items-center gap-3">
              <span className="text-sm text-muted-foreground">Change to:</span>
              <Select
                value={request.status}
                onValueChange={(value) => handleStatusChange(value as RequestStatus)}
                disabled={updateRequest.isPending}
              >
                <SelectTrigger className="w-40">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {statusOptions.map((option) => (
                    <SelectItem key={option.value} value={option.value}>
                      {option.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Timestamps</CardTitle>
        </CardHeader>
        <CardContent className="flex gap-8">
          <div>
            <p className="text-sm text-muted-foreground">Created</p>
            <p className="font-medium">{formatDate(request.created_at)}</p>
          </div>
          <div>
            <p className="text-sm text-muted-foreground">Last Updated</p>
            <p className="font-medium">{formatDate(request.updated_at)}</p>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
