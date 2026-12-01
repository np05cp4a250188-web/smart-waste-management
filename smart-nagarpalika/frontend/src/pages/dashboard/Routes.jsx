import { useCallback, useEffect, useState } from 'react';
import { toast } from 'sonner';
import { Plus, Pencil, Trash2, Loader2, Truck, Clock } from 'lucide-react';
import api, { errMsg } from '@/lib/api';
import { useAuth } from '@/context/AuthContext';
import PageHeader from '@/components/PageHeader';
import { LoadingState, EmptyState, ErrorState } from '@/components/States';
import Field from '@/components/Field';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { cn } from '@/lib/utils';

const DAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
const WASTE = ['organic', 'dry', 'mixed'];
const wasteVariant = { organic: 'success', dry: 'info', mixed: 'secondary' };
const empty = { name: '', ward: '', streets: '', collectionDays: [], wasteType: 'mixed', startTime: '', vehicle: '', driver: 'none' };

const DayChips = ({ days }) => (
  <div className="flex flex-wrap gap-1">
    {days.length ? days.map((d) => <Badge key={d} variant="outline">{d.slice(0, 3)}</Badge>) : '—'}
  </div>
);

export default function RoutesPage() {
  const { user } = useAuth();
  const isAdmin = user.role === 'admin';
  const [routes, setRoutes] = useState([]);
  const [wards, setWards] = useState([]);
  const [drivers, setDrivers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [wardFilter, setWardFilter] = useState(user.role === 'citizen' && user.ward ? String(user.ward._id || user.ward) : 'all');
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(empty);
  const [busy, setBusy] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const { data } = await api.get('/routes', { params: { ward: wardFilter === 'all' ? undefined : wardFilter } });
      setRoutes(data);
    } catch (err) {
      setError(errMsg(err));
    } finally {
      setLoading(false);
    }
  }, [wardFilter]);

  useEffect(() => { load(); }, [load]);
  useEffect(() => {
    api.get('/wards').then((r) => setWards(r.data)).catch((err) => toast.error(errMsg(err)));
    if (isAdmin) api.get('/users', { params: { role: 'driver' } }).then((r) => setDrivers(r.data)).catch((err) => toast.error(errMsg(err)));
  }, [isAdmin]);

  const openCreate = () => { setEditing(null); setForm(empty); setOpen(true); };
  const openEdit = (r) => {
    setEditing(r);
    setForm({
      name: r.name,
      ward: r.ward?._id || '',
      streets: (r.streets || []).join(', '),
      collectionDays: r.collectionDays || [],
      wasteType: r.wasteType || 'mixed',
      startTime: r.startTime || '',
      vehicle: r.vehicle || '',
      driver: r.driver?._id || 'none',
    });
    setOpen(true);
  };

  const toggleDay = (d) =>
    setForm((f) => ({
      ...f,
      collectionDays: f.collectionDays.includes(d) ? f.collectionDays.filter((x) => x !== d) : [...f.collectionDays, d],
    }));

  const save = async (e) => {
    e.preventDefault();
    if (!form.ward) return toast.error('Please select a ward');
    setBusy(true);
    const payload = {
      ...form,
      streets: form.streets.split(',').map((s) => s.trim()).filter(Boolean),
      driver: form.driver === 'none' ? '' : form.driver,
    };
    try {
      if (editing) await api.put(`/routes/${editing._id}`, payload);
      else await api.post('/routes', payload);
      toast.success(editing ? 'Route updated' : 'Route created');
      setOpen(false);
      load();
    } catch (err) {
      toast.error(errMsg(err));
    } finally {
      setBusy(false);
    }
  };

  const remove = async (r) => {
    if (!confirm(`Delete route "${r.name}"?`)) return;
    try {
      await api.delete(`/routes/${r._id}`);
      toast.success('Route deleted');
      load();
    } catch (err) {
      toast.error(errMsg(err));
    }
  };

  const title = user.role === 'admin' ? 'Routes' : user.role === 'driver' ? 'My routes' : 'Collection schedule';
  const description =
    user.role === 'admin'
      ? 'Routes, streets, collection days and driver assignments.'
      : user.role === 'driver'
        ? 'Routes assigned to you.'
        : 'Pick your ward to see when each street is collected.';

  return (
    <>
      <PageHeader title={title} description={description}>
        {isAdmin && <Button onClick={openCreate}><Plus /> Add route</Button>}
      </PageHeader>

      {user.role !== 'driver' && (
        <div className="mb-4">
          <Select value={wardFilter} onValueChange={setWardFilter}>
            <SelectTrigger className="w-56"><SelectValue /></SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All wards</SelectItem>
              {wards.map((w) => <SelectItem key={w._id} value={w._id}>{w.name}</SelectItem>)}
            </SelectContent>
          </Select>
        </div>
      )}

      {error ? (
        <ErrorState message={error} onRetry={load} />
      ) : loading ? (
        <LoadingState />
      ) : routes.length === 0 ? (
        <EmptyState
          title="No routes to show"
          description={
            isAdmin
              ? 'Add a route to publish a collection schedule.'
              : user.role === 'driver'
                ? 'No route has been assigned to you yet.'
                : 'No collection route is published for this ward yet.'
          }
        />
      ) : isAdmin ? (
        <Card>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Route</TableHead>
                <TableHead>Ward</TableHead>
                <TableHead>Days</TableHead>
                <TableHead>Waste</TableHead>
                <TableHead>Driver</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {routes.map((r) => (
                <TableRow key={r._id}>
                  <TableCell>
                    <div className="font-medium">{r.name}</div>
                    <div className="max-w-[220px] truncate text-xs text-muted-foreground">{r.streets.join(', ') || 'No streets listed'}</div>
                  </TableCell>
                  <TableCell>{r.ward?.name}</TableCell>
                  <TableCell><DayChips days={r.collectionDays} /></TableCell>
                  <TableCell><Badge variant={wasteVariant[r.wasteType]} className="capitalize">{r.wasteType}</Badge></TableCell>
                  <TableCell>{r.driver?.name || '—'}</TableCell>
                  <TableCell className="text-right">
                    <Button variant="ghost" size="icon" onClick={() => openEdit(r)} aria-label="Edit"><Pencil /></Button>
                    <Button variant="ghost" size="icon" onClick={() => remove(r)} aria-label="Delete"><Trash2 /></Button>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </Card>
      ) : (
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {routes.map((r) => (
            <Card key={r._id}>
              <CardHeader>
                <div className="flex items-start justify-between gap-2">
                  <CardTitle className="text-base">{r.name}</CardTitle>
                  <Badge variant={wasteVariant[r.wasteType]} className="capitalize">{r.wasteType}</Badge>
                </div>
                <CardDescription>{r.ward?.name}</CardDescription>
              </CardHeader>
              <CardContent className="space-y-3 text-sm">
                <DayChips days={r.collectionDays} />
                {r.streets.length > 0 && <p className="text-muted-foreground">{r.streets.join(' · ')}</p>}
                <div className="flex flex-wrap gap-4 text-xs text-muted-foreground">
                  {r.startTime && <span className="flex items-center gap-1"><Clock className="h-3.5 w-3.5" />{r.startTime}</span>}
                  {r.vehicle && <span className="flex items-center gap-1"><Truck className="h-3.5 w-3.5" />{r.vehicle}</span>}
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {isAdmin && (
        <Dialog open={open} onOpenChange={setOpen}>
          <DialogContent>
            <DialogHeader><DialogTitle>{editing ? 'Edit route' : 'Add route'}</DialogTitle></DialogHeader>
            <form onSubmit={save} className="space-y-4">
              <Field label="Route name" htmlFor="r-name">
                <Input id="r-name" required maxLength={80} value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
              </Field>
              <div className="grid gap-4 sm:grid-cols-2">
                <Field label="Ward">
                  <Select value={form.ward} onValueChange={(v) => setForm({ ...form, ward: v })}>
                    <SelectTrigger><SelectValue placeholder="Select ward" /></SelectTrigger>
                    <SelectContent>{wards.map((w) => <SelectItem key={w._id} value={w._id}>{w.name}</SelectItem>)}</SelectContent>
                  </Select>
                </Field>
                <Field label="Waste type">
                  <Select value={form.wasteType} onValueChange={(v) => setForm({ ...form, wasteType: v })}>
                    <SelectTrigger><SelectValue /></SelectTrigger>
                    <SelectContent>{WASTE.map((w) => <SelectItem key={w} value={w} className="capitalize">{w}</SelectItem>)}</SelectContent>
                  </Select>
                </Field>
              </div>
              <Field label="Streets / toles" htmlFor="r-streets" hint="Separate with commas.">
                <Input id="r-streets" value={form.streets} onChange={(e) => setForm({ ...form, streets: e.target.value })} />
              </Field>
              <Field label="Collection days">
                <div className="flex flex-wrap gap-2">
                  {DAYS.map((d) => (
                    <button
                      type="button"
                      key={d}
                      onClick={() => toggleDay(d)}
                      className={cn(
                        'rounded-md border px-3 py-1 text-xs font-medium transition-colors',
                        form.collectionDays.includes(d) ? 'border-primary bg-primary text-primary-foreground' : 'hover:bg-accent'
                      )}
                    >
                      {d.slice(0, 3)}
                    </button>
                  ))}
                </div>
              </Field>
              <div className="grid gap-4 sm:grid-cols-2">
                <Field label="Start time" htmlFor="r-time">
                  <Input id="r-time" type="time" value={form.startTime} onChange={(e) => setForm({ ...form, startTime: e.target.value })} />
                </Field>
                <Field label="Vehicle" htmlFor="r-veh">
                  <Input id="r-veh" maxLength={40} value={form.vehicle} onChange={(e) => setForm({ ...form, vehicle: e.target.value })} />
                </Field>
              </div>
              <Field label="Driver">
                <Select value={form.driver} onValueChange={(v) => setForm({ ...form, driver: v })}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="none">Unassigned</SelectItem>
                    {drivers.map((d) => <SelectItem key={d._id} value={d._id}>{d.name}</SelectItem>)}
                  </SelectContent>
                </Select>
              </Field>
              <DialogFooter>
                <Button type="button" variant="outline" onClick={() => setOpen(false)}>Cancel</Button>
                <Button type="submit" disabled={busy}>{busy && <Loader2 className="animate-spin" />} Save</Button>
              </DialogFooter>
            </form>
          </DialogContent>
        </Dialog>
      )}
    </>
  );
}
