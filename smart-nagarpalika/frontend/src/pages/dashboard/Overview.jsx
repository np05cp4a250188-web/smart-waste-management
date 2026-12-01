import { useCallback, useEffect, useState } from 'react';
import { toast } from 'sonner';
import { Users, UserCheck, Truck, MapPinned, Route, MessageSquareWarning, Clock, CheckCircle2, ClipboardCheck, BellRing, Mail, Loader2 } from 'lucide-react';
import api, { errMsg } from '@/lib/api';
import { useAuth } from '@/context/AuthContext';
import PageHeader from '@/components/PageHeader';
import { LoadingState, EmptyState, ErrorState } from '@/components/States';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';

const wasteVariant = { organic: 'success', dry: 'info', mixed: 'secondary' };

function Stat({ icon: Icon, label, value, hint }) {
  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
        <CardTitle className="text-sm font-medium text-muted-foreground">{label}</CardTitle>
        <Icon className="h-4 w-4 text-muted-foreground" />
      </CardHeader>
      <CardContent>
        <div className="text-2xl font-bold">{value}</div>
        {hint && <p className="mt-1 text-xs text-muted-foreground">{hint}</p>}
      </CardContent>
    </Card>
  );
}

export default function Overview() {
  const { user } = useAuth();
  const [data, setData] = useState(null);
  const [error, setError] = useState(null);
  const [sending, setSending] = useState(false);

  const load = useCallback(() => {
    setError(null);
    api
      .get('/stats/overview')
      .then((r) => setData(r.data))
      .catch((err) => setError(errMsg(err)));
  }, []);

  useEffect(() => { load(); }, [load]);

  const sendReminders = async () => {
    setSending(true);
    try {
      const { data: r } = await api.post('/notifications/pickup-reminders');
      if (!r.emailConfigured) toast.warning('Email is not configured on the server, so no reminders were sent.');
      else if (r.recipients === 0) toast.info(`No residents to remind: ${r.routes} route(s) collect on ${r.day}.`);
      else toast.success(`Sending ${r.recipients} reminder${r.recipients === 1 ? '' : 's'} for ${r.day}`);
    } catch (err) {
      toast.error(errMsg(err));
    } finally {
      setSending(false);
    }
  };

  if (error) return <ErrorState message={error} onRetry={load} />;
  if (!data) return <LoadingState />;

  const totalComplaints = data.complaints ? Object.values(data.complaints).reduce((a, b) => a + b, 0) : 0;

  return (
    <>
      <PageHeader title={`Welcome, ${user.name.split(' ')[0]}`} description="Here is where things stand.">
        {data.role === 'admin' && (
          <Button variant="outline" onClick={sendReminders} disabled={sending}>
            {sending ? <Loader2 className="animate-spin" /> : <Mail />} Send pickup reminders
          </Button>
        )}
      </PageHeader>

      {data.role === 'admin' && (
        <div className="space-y-6">
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <Stat icon={Users} label="Total users" value={Object.values(data.users).reduce((a, b) => a + b, 0)} />
            <Stat icon={UserCheck} label="Citizens" value={data.users.citizen} />
            <Stat icon={Truck} label="Drivers" value={data.users.driver} />
            <Stat icon={Users} label="Admins" value={data.users.admin} />
            <Stat icon={MapPinned} label="Wards" value={data.wards} />
            <Stat icon={Route} label="Routes" value={data.routes} />
            <Stat icon={Clock} label="Open complaints" value={data.complaints.Pending + data.complaints['In Progress']} />
            <Stat icon={CheckCircle2} label="Resolved" value={data.complaints.Resolved} />
            <Stat icon={ClipboardCheck} label="Task completion today" value={`${data.tasks.percent}%`} hint={`${data.tasks.completed} of ${data.tasks.blocks} blocks on ${data.tasks.routes} route${data.tasks.routes === 1 ? '' : 's'}`} />
          </div>

          <Card>
            <CardHeader>
              <CardTitle className="text-base">Complaints by ward</CardTitle>
              <CardDescription>Open means Pending or In Progress.</CardDescription>
            </CardHeader>
            <CardContent>
              {data.perWard.length === 0 ? (
                <EmptyState title="No complaints yet" description="Complaints filed by residents will be counted here per ward." />
              ) : (
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Ward</TableHead>
                      <TableHead>Total</TableHead>
                      <TableHead>Open</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {data.perWard.map((w) => (
                      <TableRow key={w.number}>
                        <TableCell>{w.name}</TableCell>
                        <TableCell>{w.total}</TableCell>
                        <TableCell>{w.open}</TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              )}
            </CardContent>
          </Card>
        </div>
      )}

      {data.role === 'driver' && (
        <div className="space-y-6">
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <Stat icon={Route} label="Assigned routes" value={data.routes} />
            <Stat icon={ClipboardCheck} label="Today's progress" value={`${data.tasks.percent}%`} hint={`${data.tasks.completed} of ${data.tasks.blocks} blocks done`} />
          </div>
          {data.nextRoutes.length === 0 ? (
            <EmptyState title="No routes assigned" description="The office has not assigned you a collection route yet." />
          ) : (
            <Card>
              <CardHeader><CardTitle className="text-base">Your routes</CardTitle></CardHeader>
              <CardContent className="space-y-2 text-sm">
                {data.nextRoutes.map((r) => (
                  <div key={r._id} className="flex justify-between border-b pb-2 last:border-0">
                    <span>{r.name}</span>
                    <span className="text-muted-foreground">{r.collectionDays.map((d) => d.slice(0, 3)).join(', ')}</span>
                  </div>
                ))}
              </CardContent>
            </Card>
          )}
        </div>
      )}

      {data.role === 'citizen' && (
        <div className="space-y-6">
          <Card className={data.upcoming.length > 0 ? 'border-primary/40 bg-primary/5' : undefined}>
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-base"><BellRing className="h-4 w-4" /> Pickup reminders</CardTitle>
              <CardDescription>Collections in your ward today and tomorrow.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-2 text-sm">
              {!data.hasWard ? (
                <p className="text-muted-foreground">Choose your ward on the Profile page to get pickup reminders.</p>
              ) : data.upcoming.length === 0 ? (
                <p className="text-muted-foreground">No collection is scheduled in your ward today or tomorrow.</p>
              ) : (
                data.upcoming.map((r) => (
                  <div key={`${r._id}-${r.when}`} className="flex flex-wrap items-center justify-between gap-2 border-b pb-2 last:border-0 last:pb-0">
                    <div>
                      <span className="font-medium">{r.when} ({r.day})</span>
                      <span className="text-muted-foreground"> · {r.name}{r.startTime ? ` from ${r.startTime}` : ''}</span>
                      {r.streets.length > 0 && <div className="text-xs text-muted-foreground">{r.streets.join(' · ')}</div>}
                    </div>
                    <Badge variant={wasteVariant[r.wasteType]} className="capitalize">{r.wasteType}</Badge>
                  </div>
                ))
              )}
            </CardContent>
          </Card>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <Stat icon={MessageSquareWarning} label="My complaints" value={totalComplaints} />
            <Stat icon={Clock} label="Pending" value={data.complaints.Pending} />
            <Stat icon={Loader2} label="In progress" value={data.complaints['In Progress']} />
            <Stat icon={CheckCircle2} label="Resolved" value={data.complaints.Resolved} />
          </div>
        </div>
      )}
    </>
  );
}
