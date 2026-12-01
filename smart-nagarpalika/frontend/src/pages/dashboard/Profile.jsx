import { useEffect, useState } from 'react';
import { toast } from 'sonner';
import { Loader2 } from 'lucide-react';
import api, { errMsg } from '@/lib/api';
import { useAuth } from '@/context/AuthContext';
import PageHeader from '@/components/PageHeader';
import Field from '@/components/Field';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';

const emptyPassword = { currentPassword: '', password: '', confirm: '' };

export default function Profile() {
  const { user, setUser } = useAuth();
  const isCitizen = user.role === 'citizen';
  const [wards, setWards] = useState([]);
  const [form, setForm] = useState({
    name: user.name,
    phone: user.phone || '',
    ward: user.ward ? String(user.ward._id || user.ward) : '',
    tole: user.tole || '',
  });
  const [pw, setPw] = useState(emptyPassword);
  const [busy, setBusy] = useState(false);
  const [pwBusy, setPwBusy] = useState(false);

  useEffect(() => {
    if (isCitizen) api.get('/wards').then((r) => setWards(r.data)).catch((err) => toast.error(errMsg(err)));
  }, [isCitizen]);

  const saveDetails = async (e) => {
    e.preventDefault();
    setBusy(true);
    try {
      const payload = isCitizen ? form : { name: form.name, phone: form.phone };
      const { data } = await api.put('/auth/me', payload);
      setUser(data.user);
      toast.success('Profile updated');
    } catch (err) {
      toast.error(errMsg(err));
    } finally {
      setBusy(false);
    }
  };

  const savePassword = async (e) => {
    e.preventDefault();
    if (pw.password !== pw.confirm) return toast.error('The new passwords do not match');
    setPwBusy(true);
    try {
      await api.put('/auth/me', { currentPassword: pw.currentPassword, password: pw.password });
      setPw(emptyPassword);
      toast.success('Password changed');
    } catch (err) {
      toast.error(errMsg(err));
    } finally {
      setPwBusy(false);
    }
  };

  return (
    <>
      <PageHeader title="Profile" description="Your account details and password." />

      <div className="grid max-w-4xl gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Your details</CardTitle>
            <div className="flex flex-wrap items-center gap-2 text-sm text-muted-foreground">
              {user.email} <Badge variant="secondary" className="capitalize">{user.role}</Badge>
            </div>
          </CardHeader>
          <CardContent>
            <form onSubmit={saveDetails} className="space-y-4">
              <Field label="Full name" htmlFor="p-name">
                <Input id="p-name" required maxLength={80} value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
              </Field>
              <Field label="Phone" htmlFor="p-phone">
                <Input id="p-phone" type="tel" maxLength={20} value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} />
              </Field>
              {isCitizen && (
                <div className="grid gap-4 sm:grid-cols-2">
                  <Field label="Ward" hint="Used for your schedule and pickup reminders.">
                    <Select value={form.ward} onValueChange={(v) => setForm({ ...form, ward: v })}>
                      <SelectTrigger><SelectValue placeholder="Select ward" /></SelectTrigger>
                      <SelectContent>{wards.map((w) => <SelectItem key={w._id} value={w._id}>{w.name}</SelectItem>)}</SelectContent>
                    </Select>
                  </Field>
                  <Field label="Tole / street" htmlFor="p-tole">
                    <Input id="p-tole" maxLength={80} value={form.tole} onChange={(e) => setForm({ ...form, tole: e.target.value })} />
                  </Field>
                </div>
              )}
              <Button type="submit" disabled={busy}>{busy && <Loader2 className="animate-spin" />} Save changes</Button>
            </form>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-base">Change password</CardTitle>
            <CardDescription>Enter your current password to set a new one.</CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={savePassword} className="space-y-4">
              <Field label="Current password" htmlFor="p-current">
                <Input id="p-current" type="password" required maxLength={72} autoComplete="current-password" value={pw.currentPassword} onChange={(e) => setPw({ ...pw, currentPassword: e.target.value })} />
              </Field>
              <Field label="New password" htmlFor="p-new" hint="At least 6 characters.">
                <Input id="p-new" type="password" required minLength={6} maxLength={72} autoComplete="new-password" value={pw.password} onChange={(e) => setPw({ ...pw, password: e.target.value })} />
              </Field>
              <Field label="Confirm new password" htmlFor="p-confirm">
                <Input id="p-confirm" type="password" required minLength={6} maxLength={72} autoComplete="new-password" value={pw.confirm} onChange={(e) => setPw({ ...pw, confirm: e.target.value })} />
              </Field>
              <Button type="submit" disabled={pwBusy}>{pwBusy && <Loader2 className="animate-spin" />} Change password</Button>
            </form>
          </CardContent>
        </Card>
      </div>
    </>
  );
}
