import { useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { usePorts } from '@/hooks/usePorts';
import { useCreateRequest } from '@/hooks/useRequests';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';

const formSchema = z.object({
  port_id: z.string().min(1, 'Port is required'),
  requested_datetime: z.string().min(1, 'Requested date/time is required'),
  vessel_name: z.string().min(1, 'Vessel name is required'),
  vessel_imo: z.string().optional(),
  contact_email: z.string().email('Invalid email address'),
});

type FormData = z.infer<typeof formSchema>;

export function RequestForm() {
  const navigate = useNavigate();
  const { data: ports, isLoading: portsLoading } = usePorts();
  const createRequest = useCreateRequest();

  const form = useForm<FormData>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      port_id: '',
      requested_datetime: '',
      vessel_name: '',
      vessel_imo: '',
      contact_email: '',
    },
  });

  const onSubmit = (data: FormData) => {
    const port = ports?.find((p) => p.id === Number(data.port_id));
    if (!port) return;

    createRequest.mutate(
      {
        port_id: port.id,
        port_name: port.name,
        requested_datetime: new Date(data.requested_datetime).toISOString(),
        vessel_name: data.vessel_name,
        vessel_imo: data.vessel_imo || null,
        contact_email: data.contact_email,
      },
      {
        onSuccess: () => {
          navigate('/');
        },
      }
    );
  };

  return (
    <Card className="mx-auto max-w-lg">
      <CardHeader>
        <CardTitle>New Pilot Request</CardTitle>
      </CardHeader>
      <CardContent>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
            <FormField
              control={form.control}
              name="port_id"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Port</FormLabel>
                  <Select onValueChange={field.onChange} defaultValue={field.value}>
                    <FormControl>
                      <SelectTrigger>
                        <SelectValue placeholder="Select a port" />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      {portsLoading ? (
                        <SelectItem value="" disabled>
                          Loading...
                        </SelectItem>
                      ) : ports?.length === 0 ? (
                        <SelectItem value="" disabled>
                          No ports available
                        </SelectItem>
                      ) : (
                        ports?.map((port) => (
                          <SelectItem key={port.id} value={String(port.id)}>
                            {port.name}, {port.country}
                          </SelectItem>
                        ))
                      )}
                    </SelectContent>
                  </Select>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="requested_datetime"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Requested Date/Time</FormLabel>
                  <FormControl>
                    <Input type="datetime-local" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="vessel_name"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Vessel Name</FormLabel>
                  <FormControl>
                    <Input placeholder="e.g. MV Ocean Star" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="vessel_imo"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Vessel IMO (optional)</FormLabel>
                  <FormControl>
                    <Input placeholder="e.g. 1234567" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="contact_email"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Contact Email</FormLabel>
                  <FormControl>
                    <Input type="email" placeholder="contact@example.com" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <div className="flex gap-2 pt-4">
              <Button type="submit" disabled={createRequest.isPending}>
                {createRequest.isPending ? 'Creating...' : 'Create Request'}
              </Button>
              <Button type="button" variant="outline" onClick={() => navigate('/')}>
                Cancel
              </Button>
            </div>
          </form>
        </Form>
      </CardContent>
    </Card>
  );
}
