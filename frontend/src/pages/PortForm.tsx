import { useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useCreatePort } from '@/hooks/usePorts';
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
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';

const formSchema = z.object({
  name: z.string().min(1, 'Port name is required'),
  country: z.string().min(1, 'Country is required'),
  unlocode: z.string().optional(),
});

type FormData = z.infer<typeof formSchema>;

export function PortForm() {
  const navigate = useNavigate();
  const createPort = useCreatePort();

  const form = useForm<FormData>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      name: '',
      country: '',
      unlocode: '',
    },
  });

  const onSubmit = (data: FormData) => {
    createPort.mutate(
      {
        name: data.name,
        country: data.country,
        unlocode: data.unlocode || null,
      },
      {
        onSuccess: () => {
          navigate('/ports');
        },
      }
    );
  };

  return (
    <Card className="mx-auto max-w-lg">
      <CardHeader>
        <CardTitle>New Port</CardTitle>
      </CardHeader>
      <CardContent>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
            <FormField
              control={form.control}
              name="name"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Port Name</FormLabel>
                  <FormControl>
                    <Input placeholder="e.g. Rotterdam" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="country"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Country</FormLabel>
                  <FormControl>
                    <Input placeholder="e.g. Netherlands" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="unlocode"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>UN/LOCODE (optional)</FormLabel>
                  <FormControl>
                    <Input placeholder="e.g. NLRTM" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <div className="flex gap-2 pt-4">
              <Button type="submit" disabled={createPort.isPending}>
                {createPort.isPending ? 'Creating...' : 'Create Port'}
              </Button>
              <Button type="button" variant="outline" onClick={() => navigate('/ports')}>
                Cancel
              </Button>
            </div>
          </form>
        </Form>
      </CardContent>
    </Card>
  );
}
