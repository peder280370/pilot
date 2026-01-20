import { Link } from 'react-router-dom';
import { usePorts } from '@/hooks/usePorts';
import { Button } from '@/components/ui/button';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';

export function PortList() {
  const { data: ports, isLoading } = usePorts();

  return (
    <div>
      <div className="mb-6 flex items-center justify-between">
        <h2 className="text-2xl font-bold">Ports</h2>
        <Button asChild>
          <Link to="/ports/new">New Port</Link>
        </Button>
      </div>

      {isLoading ? (
        <p>Loading...</p>
      ) : ports?.length === 0 ? (
        <p className="text-muted-foreground">No ports found.</p>
      ) : (
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Name</TableHead>
              <TableHead>Country</TableHead>
              <TableHead>UN/LOCODE</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {ports?.map((port) => (
              <TableRow key={port.id}>
                <TableCell className="font-medium">{port.name}</TableCell>
                <TableCell>{port.country}</TableCell>
                <TableCell>{port.unlocode || '-'}</TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      )}
    </div>
  );
}
