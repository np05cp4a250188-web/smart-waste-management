import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { toast } from 'sonner';
import { Loader2 } from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import api, { errMsg } from '@/lib/api';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import Field from '@/components/Field';
import Logo from '@/components/Logo';

export default function Register() {
  const { register } = useAuth();
  const navigate = useNavigate();
  const [wards, setWards] = useState([]);
  const [busy, setBusy] = useState(false);
  const [form, setForm] = useState({ name: '', email: '', password: '', phone: '', ward: '', tole: '' });
  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });

  useEffect(() => {
    api.get('/wards').then((r) => setWards(r.data)).catch(() => {});
  }, []);

  const submit = async (e) => {
    e.preventDefault();
    setBusy(true);
    try {
      await register(form);
      toast.success('Account created');
      navigate('/dashboard');
    } catch (err) {
      toast.error(errMsg(err));
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="flex min-h-screen flex-col items-center justify-center gap-6 bg-muted/30 p-4 py-10">
      <Logo full />
      <Card className="w-full max-w-md">
        <CardHeader>
          <CardTitle className="text-xl">Create your account</CardTitle>
          <CardDescription>Pick your ward and tole to see your collection schedule.</CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={submit} className="space-y-4">
            <Field label="Full name" htmlFor="name">
              <Input id="name" required maxLength={80} value={form.name} onChange={set('name')} />
            </Field>
            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="Email" htmlFor="email">
                <Input id="email" type="email" required value={form.email} onChange={set('email')} />
              </Field>
              <Field label="Phone" htmlFor="phone">
                <Input id="phone" type="tel" maxLength={20} value={form.phone} onChange={set('phone')} />
              </Field>
            </div>
            <Field label="Password" htmlFor="password" hint="At least 6 characters.">
              <Input id="password" type="password" required minLength={6} maxLength={72} value={form.password} onChange={set('password')} />
            </Field>
            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="Ward">
                <Select value={form.ward} onValueChange={(v) => setForm({ ...form, ward: v })}>
                  <SelectTrigger><SelectValue placeholder="Select ward" /></SelectTrigger>
                  <SelectContent>
                    {wards.map((w) => (
                      <SelectItem key={w._id} value={w._id}>{w.name}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </Field>
              <Field label="Tole / street" htmlFor="tole">
                <Input id="tole" maxLength={80} value={form.tole} onChange={set('tole')} />
              </Field>
            </div>
            <Button type="submit" className="w-full" disabled={busy}>
              {busy && <Loader2 className="animate-spin" />} Create account
            </Button>
          </form>
          <p className="mt-4 text-center text-sm text-muted-foreground">
            Already registered?{' '}
            <Link to="/login" className="font-medium text-foreground underline underline-offset-4">Sign in</Link>
          </p>
        </CardContent>
      </Card>
    </div>
  );
}
