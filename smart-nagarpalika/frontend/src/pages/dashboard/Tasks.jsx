import { useCallback, useEffect, useState } from 'react';
import { toast } from 'sonner';
import { ListChecks, Trash2, Loader2, Truck, Clock } from 'lucide-react';
import api, { errMsg } from '@/lib/api';
import { useAuth } from '@/context/AuthContext';
import PageHeader from '@/components/PageHeader';
import { LoadingState, EmptyState, ErrorState } from '@/components/States';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Checkbox } from '@/components/ui/checkbox';
import { Progress } from '@/components/ui/progress';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { cn } from '@/lib/utils';

const today = () => new Date().toLocaleDateString('en-CA');
const progressOf = (task) => {
  const done = task.blocks.filter((b) => b.completed).length;
  return { done, total: task.blocks.length, percent: task.blocks.length ? Math.round((done / task.blocks.length) * 100) : 0 };
};
const timeOf = (iso) => new Date(iso).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

function StatusBadge({ percent }) {
  if (percent === 100) return <Badge variant="success">Completed</Badge>;
  if (percent > 0) return <Badge variant="info">In progress</Badge>;
  return <Badge variant="warning">Not started</Badge>;
}

function DriverTasks({ tasks, onToggle, pending }) {
  return (
    <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
      {tasks.map((t) => {
        const p = progressOf(t);
        return (
          <Card key={t._id}>
            <CardHeader>
              <div className="flex items-start justify-between gap-2">
                <CardTitle className="text-base">{t.route?.name || 'Deleted route'}</CardTitle>
                <StatusBadge percent={p.percent} />
              </div>
              <CardDescription>{t.route?.ward?.name}</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4 text-sm">
              <div className="space-y-1.5">
                <div className="flex justify-between text-xs text-muted-foreground">
                  <span>{p.done} of {p.total} blocks done</span>
                  <span>{p.percent}%</span>
                </div>
                <Progress value={p.percent} />
              </div>
              <ul className="space-y-1">
                {t.blocks.map((b) => (
                  <li key={b._id}>
                    <label className="flex cursor-pointer items-center gap-3 rounded-md px-2 py-2 hover:bg-accent">
                      <Checkbox
                        checked={b.completed}
                        disabled={pending === b._id}
                        onCheckedChange={(v) => onToggle(t, b, v === true)}
                      />
                      <span className={cn('flex-1', b.completed && 'text-muted-foreground line-through')}>{b.name}</span>
                      {b.completed && b.completedAt && <span className="text-xs text-muted-foreground">{timeOf(b.completedAt)}</span>}
                    </label>
                  </li>
                ))}
              </ul>
              <div className="flex flex-wrap gap-4 text-xs text-muted-foreground">
                {t.route?.startTime && <span className="flex items-center gap-1"><Clock className="h-3.5 w-3.5" />{t.route.startTime}</span>}
                {t.route?.vehicle && <span className="flex items-center gap-1"><Truck className="h-3.5 w-3.5" />{t.route.vehicle}</span>}
              </div>
            </CardContent>
          </Card>
        );
      })}
    </div>
  );
}

function AdminTasks({ tasks, onDelete }) {
  return (
    <Card>
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Route</TableHead>
            <TableHead>Driver</TableHead>
            <TableHead className="w-56">Completion</TableHead>
            <TableHead>Blocks</TableHead>
            <TableHead>Status</TableHead>
            <TableHead className="text-right">Actions</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {tasks.map((t) => {
            const p = progressOf(t);
            return (
              <TableRow key={t._id}>
                <TableCell>
                  <div className="font-medium">{t.route?.name || 'Deleted route'}</div>
                  <div className="text-xs text-muted-foreground">{t.route?.ward?.name}</div>
                </TableCell>
                <TableCell>{t.driver?.name || '—'}</TableCell>
                <TableCell>
                  <div className="flex items-center gap-3">
                    <Progress value={p.percent} className="w-28" />
                    <span className="text-xs text-muted-foreground">{p.done}/{p.total} ({p.percent}%)</span>
                  </div>
                </TableCell>
                <TableCell>
                  <div className="flex max-w-xs flex-wrap gap-1">
                    {t.blocks.map((b) => (
                      <Badge key={b._id} variant={b.completed ? 'success' : 'outline'}>{b.name}</Badge>
                    ))}
                  </div>
                </TableCell>
                <TableCell><StatusBadge percent={p.percent} /></TableCell>
                <TableCell className="text-right">
                  <Button variant="ghost" size="icon" onClick={() => onDelete(t)} aria-label="Delete"><Trash2 /></Button>
                </TableCell>
              </TableRow>
            );
          })}
        </TableBody>
      </Table>
    </Card>
  );
}

export default function Tasks() {
  const { user } = useAuth();
  const isAdmin = user.role === 'admin';
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [date, setDate] = useState(today());
  const [busy, setBusy] = useState(false);
  const [pending, setPending] = useState(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      // Drivers always get today's tasks (the server decides the date); admins pick a date.
      const { data } = await api.get('/tasks', { params: isAdmin ? { date } : undefined });
      setTasks(data);
    } catch (err) {
      setError(errMsg(err));
    } finally {
      setLoading(false);
    }
  }, [isAdmin, date]);

  useEffect(() => { load(); }, [load]);

  const generate = async () => {
    setBusy(true);
    try {
      const { data } = await api.post('/tasks/generate', { date });
      if (data.created) toast.success(`${data.created} task${data.created === 1 ? '' : 's'} generated`);
      else toast.info(data.skipped.length ? 'No new tasks to generate' : 'No routes are scheduled for this day');
      data.skipped.forEach((s) => toast.warning(`${s.route}: ${s.reason}`));
      load();
    } catch (err) {
      toast.error(errMsg(err));
    } finally {
      setBusy(false);
    }
  };

  const toggle = async (task, block, completed) => {
    setPending(block._id);
    try {
      const { data } = await api.patch(`/tasks/${task._id}/blocks/${block._id}`, { completed });
      setTasks((list) => list.map((t) => (t._id === data._id ? data : t)));
    } catch (err) {
      toast.error(errMsg(err));
    } finally {
      setPending(null);
    }
  };

  const remove = async (t) => {
    if (!confirm(`Delete the task for "${t.route?.name || 'this route'}" on ${t.date}?`)) return;
    try {
      await api.delete(`/tasks/${t._id}`);
      toast.success('Task deleted');
      load();
    } catch (err) {
      toast.error(errMsg(err));
    }
  };

  const totals = tasks.reduce(
    (acc, t) => {
      const p = progressOf(t);
      return { done: acc.done + p.done, total: acc.total + p.total };
    },
    { done: 0, total: 0 }
  );
  const overall = totals.total ? Math.round((totals.done / totals.total) * 100) : 0;

  return (
    <>
      <PageHeader
        title={isAdmin ? 'Tasks' : "Today's tasks"}
        description={isAdmin ? 'Block-by-block completion logged by drivers, per route and date.' : 'Tick each block as you finish collecting it.'}
      >
        {isAdmin && (
          <>
            <Input type="date" className="w-40" value={date} onChange={(e) => setDate(e.target.value || today())} aria-label="Date" />
            <Button onClick={generate} disabled={busy}>
              {busy ? <Loader2 className="animate-spin" /> : <ListChecks />} Generate tasks
            </Button>
          </>
        )}
      </PageHeader>

      {error ? (
        <ErrorState message={error} onRetry={load} />
      ) : loading ? (
        <LoadingState />
      ) : tasks.length === 0 ? (
        <EmptyState
          icon={ListChecks}
          title={isAdmin ? 'No tasks for this date' : 'No tasks today'}
          description={
            isAdmin
              ? 'Use "Generate tasks" to create them from the routes scheduled on this day.'
              : 'The office has not generated a task for your routes today.'
          }
        />
      ) : (
        <div className="space-y-4">
          <Card>
            <CardContent className="space-y-2 p-4">
              <div className="flex justify-between text-sm">
                <span className="font-medium">Overall completion</span>
                <span className="text-muted-foreground">{totals.done} of {totals.total} blocks ({overall}%)</span>
              </div>
              <Progress value={overall} />
            </CardContent>
          </Card>
          {isAdmin ? <AdminTasks tasks={tasks} onDelete={remove} /> : <DriverTasks tasks={tasks} onToggle={toggle} pending={pending} />}
        </div>
      )}
    </>
  );
}
