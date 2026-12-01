import { useCallback, useEffect, useState } from 'react';
import { toast } from 'sonner';
import { Plus, Pencil, Trash2, Loader2 } from 'lucide-react';
import api, { errMsg } from '@/lib/api';
import PageHeader from '@/components/PageHeader';
import { LoadingState, EmptyState, ErrorState } from '@/components/States';
import Field from '@/components/Field';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Card } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';

const empty = { number: '', name: '', description: '' };

export default function Wards() {
  const [wards, setWards] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(empty);
  const [busy, setBusy] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const { data } = await api.get('/wards');
      setWards(data);
    } catch (err) {
      setError(errMsg(err));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { load(); }, [load]);

  const openCreate = () => { setEditing(null); setForm(empty); setOpen(true); };
  const openEdit = (w) => {
    setEditing(w);
    setForm({ number: String(w.number), name: w.name, description: w.description || '' });
    setOpen(true);
  };

  const save = async (e) => {
    e.preventDefault();
    setBusy(true);
    const payload = { ...form, number: Number(form.number) };
    try {
      if (editing) await api.put(`/wards/${editing._id}`, payload);
      else await api.post('/wards', payload);
      toast.success(editing ? 'Ward updated' : 'Ward created');
      setOpen(false);
      load();
    } catch (err) {
      toast.error(errMsg(err));
    } finally {
      setBusy(false);
    }
  };

  const remove = async (w) => {
    if (!confirm(`Delete ${w.name}?`)) return;
    try {
      await api.delete(`/wards/${w._id}`);
      toast.success('Ward deleted');
      load();
    } catch (err) {
      toast.error(errMsg(err));
    }
  };

  return (
    <>
      <PageHeader title="Wards" description="The wards that routes and residents belong to.">
        <Button onClick={openCreate}><Plus /> Add ward</Button>
      </PageHeader>

      {error ? <ErrorState message={error} onRetry={load} /> : (
      <Card>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead className="w-24">No.</TableHead>
              <TableHead>Name</TableHead>
              <TableHead>Description</TableHead>
              <TableHead className="text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {loading ? (
              <TableRow><TableCell colSpan={4}><LoadingState /></TableCell></TableRow>
            ) : wards.length === 0 ? (
              <TableRow><TableCell colSpan={4}><EmptyState title="No wards yet" description="Add the first ward to start creating routes." /></TableCell></TableRow>
            ) : (
              wards.map((w) => (
                <TableRow key={w._id}>
                  <TableCell className="font-medium">{w.number}</TableCell>
                  <TableCell>{w.name}</TableCell>
                  <TableCell className="text-muted-foreground">{w.description || '—'}</TableCell>
                  <TableCell className="text-right">
                    <Button variant="ghost" size="icon" onClick={() => openEdit(w)} aria-label="Edit"><Pencil /></Button>
                    <Button variant="ghost" size="icon" onClick={() => remove(w)} aria-label="Delete"><Trash2 /></Button>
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
          <DialogHeader><DialogTitle>{editing ? 'Edit ward' : 'Add ward'}</DialogTitle></DialogHeader>
          <form onSubmit={save} className="space-y-4">
            <div className="grid gap-4 sm:grid-cols-[120px_1fr]">
              <Field label="Ward no." htmlFor="w-num">
                <Input id="w-num" type="number" min={1} required value={form.number} onChange={(e) => setForm({ ...form, number: e.target.value })} />
              </Field>
              <Field label="Name" htmlFor="w-name">
                <Input id="w-name" required maxLength={80} value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
              </Field>
            </div>
            <Field label="Description" htmlFor="w-desc">
              <Textarea id="w-desc" maxLength={300} value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} />
            </Field>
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
