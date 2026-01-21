import { useParams, useNavigate } from 'react-router-dom';
import { usePort, useDeletePort } from '@/hooks/usePorts';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';

export function PortDetail() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const portId = Number(id);
  const { data: port, isLoading } = usePort(portId);
  const deletePort = useDeletePort();

  const handleDelete = () => {
    if (confirm('Are you sure you want to delete this port?')) {
      deletePort.mutate(portId, {
        onSuccess: () => navigate('/ports'),
      });
    }
  };

  if (isLoading) {
    return <p>Loading...</p>;
  }

  if (!port) {
    return <p>Port not found.</p>;
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-bold">Port Details</h2>
        <div className="flex gap-2">
          <Button variant="outline" onClick={() => navigate('/ports')}>
            Back to List
          </Button>
          <Button
            variant="destructive"
            onClick={handleDelete}
            disabled={deletePort.isPending}
          >
            Delete
          </Button>
        </div>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Port Information</CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          <div>
            <p className="text-sm text-muted-foreground">Name</p>
            <p className="font-medium">{port.name}</p>
          </div>
          <div>
            <p className="text-sm text-muted-foreground">Country</p>
            <p className="font-medium">{port.country}</p>
          </div>
          <div>
            <p className="text-sm text-muted-foreground">UN/LOCODE</p>
            <p className="font-medium">{port.unlocode || '-'}</p>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
