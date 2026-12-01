import { useCallback, useEffect, useState } from 'react';
import { toast } from 'sonner';
import { Plus, Pencil, Trash2, Loader2, ImageIcon } from 'lucide-react';
import api, { errMsg, imageUrl } from '@/lib/api';
import { useAuth } from '@/context/AuthContext';
import PageHeader from '@/components/PageHeader';
import { LoadingState, EmptyState, ErrorState } from '@/components/States';
import Field from '@/components/Field';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import { Card } from '@/components/ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';

const STATUSES = ['Pending', 'In Progress', 'Resolved'];
const statusVariant = { Pending: 'warning', 'In Progress': 'info', Resolved: 'success' };
const emptyCitizen = { title: '', description: '', tole: '', ward: '' };

export default function Complaints() {
  const { user } = useAuth();
  const isAdmin = user.role === 'admin';
  const [items, setItems] = useState([]);
  const [wards, setWards] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [statusFilter, setStatusFilter] = useState('all');
  const [wardFilter, setWardFilter] = useState('all');
  const [dateFilter, setDateFilter] = useState('');
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(emptyCitizen);
  const [file, setFile] = useState(null);
  const [admin, setAdmin] = useState({ status: 'Pending', adminNote: '' });
  const [busy, setBusy] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const params = { status: statusFilter === 'all' ? undefined : statusFilter };
      if (isAdmin && wardFilter !== 'all') params.ward = wardFilter;
      if (isAdmin && dateFilter) {
        // The whole selected day in the browser's local time
        const start = new Date(`${dateFilter}T00:00:00`);
        params.from = start.toISOString();
        params.to = new Date(start.getTime() + 24 * 60 * 60 * 1000 - 1).toISOString();
      }
      const { data } = await api.get('/complaints', { params });
      setItems(data);
    } catch (err) {
      setError(errMsg(err));
    } finally {
      setLoading(false);
    }
  }, [statusFilter, wardFilter, dateFilter, isAdmin]);

  useEffect(() => { load(); }, [load]);
  useEffect(() => { api.get('/wards').then((r) => setWards(r.data)).catch((err) => toast.error(errMsg(err))); }, []);

  const openCreate = () => {
    setEditing(null);
    setFile(null);
    setForm({ ...emptyCitizen, ward: user.ward ? String(user.ward._id || user.ward) : '', tole: user.tole || '' });
    setOpen(true);
  };

  const openEdit = (c) => {
    setEditing(c);
    setFile(null);
    if (isAdmin) setAdmin({ status: c.status, adminNote: c.adminNote || '' });
    else setForm({ title: c.title, description: c.description, tole: c.tole || '', ward: c.ward?._id || '' });
    setOpen(true);
  };

  const save = async (e) => {
    e.preventDefault();
    setBusy(true);
    try {
      if (isAdmin) {
        await api.put(`/complaints/${editing._id}`, admin);
      } else {
        const fd = new FormData();
        Object.entries(form).forEach(([k, v]) => v && fd.append(k, v));
        if (file) fd.append('image', file);
        if (editing) await api.put(`/complaints/${editing._id}`, fd);
        else await api.post('/complaints', fd);
      }
      toast.success('Saved');
      setOpen(false);
      load();
    } catch (err) {
      toast.error(errMsg(err));
    } finally {
      setBusy(false);
    }
  };

  const remove = async (c) => {
    if (!confirm(isAdmin ? 'Delete this complaint?' : 'Cancel this complaint?')) return;
    try {
      await api.delete(`/complaints/${c._id}`);
      toast.success('Complaint removed');
      load();
    } catch (err) {
      toast.error(errMsg(err));
    }
  };

  const canCitizenModify = (c) => !isAdmin && c.status === 'Pending';

  return (
    <>
      <PageHeader
        title={isAdmin ? 'Complaints' : 'My complaints'}
        description={isAdmin ? 'Review resident reports and update their status.' : 'Report uncollected waste and follow the response.'}
      >
        {!isAdmin && <Button onClick={openCreate}><Plus /> New complaint</Button>}
      </PageHeader>

      <div className="mb-4 flex flex-wrap items-center gap-3">
        <Select value={statusFilter} onValueChange={setStatusFilter}>
          <SelectTrigger className="w-44"><SelectValue /></SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All statuses</SelectItem>
            {STATUSES.map((s) => <SelectItem key={s} value={s}>{s}</SelectItem>)}
          </SelectContent>
        </Select>
        {isAdmin && (
          <>
            <Select value={wardFilter} onValueChange={setWardFilter}>
              <SelectTrigger className="w-52"><SelectValue /></SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All wards</SelectItem>
                {wards.map((w) => <SelectItem key={w._id} value={w._id}>{w.name}</SelectItem>)}
              </SelectContent>
            </Select>
            <Input type="date" className="w-40" value={dateFilter} onChange={(e) => setDateFilter(e.target.value)} aria-label="Filed on" />
            {(wardFilter !== 'all' || dateFilter || statusFilter !== 'all') && (
              <Button variant="ghost" size="sm" onClick={() => { setStatusFilter('all'); setWardFilter('all'); setDateFilter(''); }}>Clear filters</Button>
            )}
          </>
        )}
      </div>

      {error ? <ErrorState message={error} onRetry={load} /> : (
      <Card>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Complaint</TableHead>
              {isAdmin && <TableHead>Resident</TableHead>}
              <TableHead>Ward</TableHead>
              <TableHead>Status</TableHead>
              <TableHead className="text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {loading ? (
              <TableRow><TableCell colSpan={5}><LoadingState /></TableCell></TableRow>
            ) : items.length === 0 ? (
              <TableRow><TableCell colSpan={5}><EmptyState title="No complaints found" description={isAdmin ? 'Nothing matches these filters.' : 'Use "New complaint" to report uncollected waste.'} /></TableCell></TableRow>
            ) : (
              items.map((c) => (
                <TableRow key={c._id}>
                  <TableCell>
                    <div className="flex items-start gap-3">
                      {c.image ? (
                        <a href={imageUrl(c.image)} target="_blank" rel="noreferrer">
                          <img src={imageUrl(c.image)} alt="" className="h-12 w-12 rounded-md border object-cover" />
                        </a>
                      ) : (
                        <div className="flex h-12 w-12 items-center justify-center rounded-md border bg-muted text-muted-foreground"><ImageIcon className="h-4 w-4" /></div>
                      )}
                      <div className="min-w-0">
                        <div className="font-medium">{c.title}</div>
                        <div className="max-w-xs truncate text-xs text-muted-foreground">{c.description}</div>
                        <div className="text-xs text-muted-foreground">Filed {new Date(c.createdAt).toLocaleDateString()}</div>
                        {c.adminNote && <div className="mt-1 text-xs">Office note: {c.adminNote}</div>}
                      </div>
                    </div>
                  </TableCell>
                  {isAdmin && <TableCell>{c.citizen?.name}</TableCell>}
                  <TableCell>
                    {c.ward?.name}
                    {c.tole && <div className="text-xs text-muted-foreground">{c.tole}</div>}
                  </TableCell>
                  <TableCell><Badge variant={statusVariant[c.status]}>{c.status}</Badge></TableCell>
                  <TableCell className="text-right">
                    {(isAdmin || canCitizenModify(c)) && (
                      <Button variant="ghost" size="icon" onClick={() => openEdit(c)} aria-label="Edit"><Pencil /></Button>
                    )}
                    {(isAdmin || canCitizenModify(c)) && (
                      <Button variant="ghost" size="icon" onClick={() => remove(c)} aria-label="Delete"><Trash2 /></Button>
                    )}
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </Card>
      )}

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{isAdmin ? 'Update complaint' : editing ? 'Edit complaint' : 'New complaint'}</DialogTitle>
          </DialogHeader>
          <form onSubmit={save} className="space-y-4">
            {isAdmin ? (
              <>
                <div className="rounded-md border bg-muted/40 p-3 text-sm">
                  <p className="font-medium">{editing?.title}</p>
                  <p className="mt-1 text-muted-foreground">{editing?.description}</p>
                </div>
                <Field label="Status">
                  <Select value={admin.status} onValueChange={(v) => setAdmin({ ...admin, status: v })}>
                    <SelectTrigger><SelectValue /></SelectTrigger>
                    <SelectContent>{STATUSES.map((s) => <SelectItem key={s} value={s}>{s}</SelectItem>)}</SelectContent>
                  </Select>
                </Field>
                <Field label="Note to resident" htmlFor="c-note">
                  <Textarea id="c-note" maxLength={500} value={admin.adminNote} onChange={(e) => setAdmin({ ...admin, adminNote: e.target.value })} />
                </Field>
              </>
            ) : (
              <>
                <Field label="Title" htmlFor="c-title">
                  <Input id="c-title" required maxLength={120} value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} placeholder="Garbage not collected on Main Road" />
                </Field>
                <Field label="Description" htmlFor="c-desc">
                  <Textarea id="c-desc" required maxLength={2000} value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} />
                </Field>
                <div className="grid gap-4 sm:grid-cols-2">
                  <Field label="Ward">
                    <Select value={form.ward} onValueChange={(v) => setForm({ ...form, ward: v })} disabled={!!editing}>
                      <SelectTrigger><SelectValue placeholder="Select ward" /></SelectTrigger>
                      <SelectContent>{wards.map((w) => <SelectItem key={w._id} value={w._id}>{w.name}</SelectItem>)}</SelectContent>
                    </Select>
                  </Field>
                  <Field label="Tole / street" htmlFor="c-tole">
                    <Input id="c-tole" maxLength={80} value={form.tole} onChange={(e) => setForm({ ...form, tole: e.target.value })} />
                  </Field>
                </div>
                <Field label="Photo" htmlFor="c-img" hint="JPG, PNG or WEBP, up to 3 MB.">
                  <Input id="c-img" type="file" accept="image/jpeg,image/png,image/webp" onChange={(e) => setFile(e.target.files?.[0] || null)} />
                </Field>
              </>
            )}
            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => setOpen(false)}>Cancel</Button>
              <Button type="submit" disabled={busy}>{busy && <Loader2 className="animate-spin" />} Save</Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </>
  );
}
