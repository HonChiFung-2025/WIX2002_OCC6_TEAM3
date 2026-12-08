import React, { useState } from 'react';
import { useApp } from '@/context/AppContext';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import type { UserRole } from '@/types';
import { GraduationCap, ShieldCheck, Store, Utensils } from 'lucide-react';

const roles: { role: UserRole; label: string; icon: typeof GraduationCap }[] = [
  { role: 'student', label: 'Student', icon: GraduationCap },
  { role: 'stall_owner', label: 'Stall Owner', icon: Store },
  { role: 'admin', label: 'Admin', icon: ShieldCheck },
];

export const LoginPage: React.FC = () => {
  const {
    users,
    stalls,
    signInStudent,
    signInStallOwner,
    createStallAndSignIn,
    signInAdmin,
  } = useApp();
  const [role, setRole] = useState<UserRole>('student');
  const [studentName, setStudentName] = useState('');
  const [email, setEmail] = useState('');
  const [ownerStep, setOwnerStep] = useState(false);
  const [createStall, setCreateStall] = useState(false);
  const [selectedStallId, setSelectedStallId] = useState('');
  const [stallName, setStallName] = useState('');
  const [adminId, setAdminId] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');

  const normalizedEmail = email.trim().toLowerCase();
  const owner = users.find(
    (user) => user.role === 'stall_owner' && user.email.toLowerCase() === normalizedEmail
  );
  const ownerStalls = owner
    ? stalls.filter((stall) => stall.ownerId === owner.id || stall.id === owner.stallId)
    : [];

  const handleRoleChange = (nextRole: UserRole) => {
    setRole(nextRole);
    setError('');
    setOwnerStep(false);
    setCreateStall(false);
  };

  const handleStudentSignIn = (event: React.FormEvent) => {
    event.preventDefault();
    setError('');
    const result = signInStudent(studentName, email);
    if (!result.success) {
      setError(result.message);
    }
  };

  const handleOwnerContinue = (event: React.FormEvent) => {
    event.preventDefault();
    setError('');
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalizedEmail)) {
      setError('Enter a valid email address.');
      return;
    }
    setSelectedStallId(ownerStalls[0]?.id || '');
    setCreateStall(ownerStalls.length === 0);
    setOwnerStep(true);
  };

  const handleOwnerSignIn = (event: React.FormEvent) => {
    event.preventDefault();
    const result = signInStallOwner(email, selectedStallId);
    if (!result.success) setError(result.message);
  };

  const handleCreateStall = (event: React.FormEvent) => {
    event.preventDefault();
    const result = createStallAndSignIn(email, stallName);
    if (!result.success) setError(result.message);
  };

  const handleAdminSignIn = (event: React.FormEvent) => {
    event.preventDefault();
    const result = signInAdmin(adminId, password);
    if (!result.success) setError(result.message);
  };

  return (
    <main className="min-h-screen bg-background text-foreground flex items-center justify-center px-4 py-10">
      <div className="w-full max-w-md flex flex-col gap-6">
        <div className="flex flex-col items-center gap-3 text-center">
          <div className="size-14 rounded-2xl bg-gradient-to-br from-emerald-500 to-green-600 flex items-center justify-center text-white shadow-md shadow-emerald-500/20">
            <Utensils className="size-7" />
          </div>
          <div>
            <h1 className="text-3xl font-black tracking-tight">CampusBite</h1>
            <p className="mt-1 text-sm text-muted-foreground">Sign in to continue to the campus food rescue platform.</p>
          </div>
        </div>

        <Card>
          <CardHeader>
            <CardTitle>Welcome</CardTitle>
            <CardDescription>Choose your account type to sign in.</CardDescription>
          </CardHeader>
          <CardContent className="flex flex-col gap-5">
            <div className="grid grid-cols-3 gap-2" role="group" aria-label="Account type">
              {roles.map(({ role: itemRole, label, icon: Icon }) => (
                <Button
                  key={itemRole}
                  type="button"
                  variant={role === itemRole ? 'default' : 'outline'}
                  aria-pressed={role === itemRole}
                  onClick={() => handleRoleChange(itemRole)}
                  className="h-auto min-h-16 flex-col gap-1.5 px-2 py-2 text-xs"
                >
                  <Icon className="size-5" />
                  {label}
                </Button>
              ))}
            </div>

            {role === 'student' && (
              <form onSubmit={handleStudentSignIn} className="flex flex-col gap-3">
                <label htmlFor="student-name" className="text-sm font-medium">Name</label>
                <Input
                  id="student-name"
                  autoComplete="name"
                  placeholder="Your name"
                  value={studentName}
                  onChange={(event) => {
                    setStudentName(event.target.value);
                    setError('');
                  }}
                  required
                />
                <label htmlFor="student-email" className="text-sm font-medium">Siswamail address</label>
                <Input
                  id="student-email"
                  type="email"
                  autoComplete="email"
                  placeholder="student@siswa.um.edu.my"
                  value={email}
                  onChange={(event) => {
                    setEmail(event.target.value);
                    setError('');
                  }}
                  required
                />
                {error && <p role="alert" className="text-sm text-destructive">{error}</p>}
                <Button type="submit" className="w-full">Log in</Button>
              </form>
            )}

            {role === 'stall_owner' && (
              !ownerStep ? (
                <form onSubmit={handleOwnerContinue} className="flex flex-col gap-3">
                  <label htmlFor="owner-email" className="text-sm font-medium">Owner email</label>
                  <Input
                    id="owner-email"
                    type="email"
                    autoComplete="email"
                    placeholder="owner@example.com"
                    value={email}
                    onChange={(event) => setEmail(event.target.value)}
                    required
                  />
                  {error && <p role="alert" className="text-sm text-destructive">{error}</p>}
                  <Button type="submit" className="w-full">Continue</Button>
                </form>
              ) : createStall ? (
                <form onSubmit={handleCreateStall} className="flex flex-col gap-3">
                  <p className="text-sm text-muted-foreground">
                    No stalls are linked to <strong className="text-foreground">{normalizedEmail}</strong>. Create one to continue.
                  </p>
                  <label htmlFor="stall-name" className="text-sm font-medium">Stall name</label>
                  <Input
                    id="stall-name"
                    placeholder="e.g. Campus Nasi Lemak"
                    value={stallName}
                    onChange={(event) => setStallName(event.target.value)}
                    required
                  />
                  {error && <p role="alert" className="text-sm text-destructive">{error}</p>}
                  <Button type="submit" className="w-full">Create stall and sign in</Button>
                  <Button type="button" variant="ghost" onClick={() => setOwnerStep(false)}>Back</Button>
                </form>
              ) : (
                <form onSubmit={handleOwnerSignIn} className="flex flex-col gap-3">
                  <p className="text-sm text-muted-foreground">Select a stall owned by {normalizedEmail}.</p>
                  <div className="flex flex-col gap-2">
                    {ownerStalls.map((stall) => (
                      <label key={stall.id} className="flex cursor-pointer items-center gap-3 rounded-lg border p-3">
                        <input
                          type="radio"
                          name="stall"
                          value={stall.id}
                          checked={selectedStallId === stall.id}
                          onChange={() => setSelectedStallId(stall.id)}
                        />
                        <span className="text-sm font-medium">{stall.name}</span>
                      </label>
                    ))}
                  </div>
                  {error && <p role="alert" className="text-sm text-destructive">{error}</p>}
                  <Button type="submit" className="w-full" disabled={!selectedStallId}>Sign in to stall</Button>
                  <Button type="button" variant="outline" onClick={() => setCreateStall(true)}>Create another stall</Button>
                  <Button type="button" variant="ghost" onClick={() => setOwnerStep(false)}>Back</Button>
                </form>
              )
            )}

            {role === 'admin' && (
              <form onSubmit={handleAdminSignIn} className="flex flex-col gap-3">
                <label htmlFor="admin-id" className="text-sm font-medium">Admin ID</label>
                <Input
                  id="admin-id"
                  autoComplete="username"
                  value={adminId}
                  onChange={(event) => setAdminId(event.target.value)}
                  required
                />
                <label htmlFor="admin-password" className="text-sm font-medium">Password</label>
                <Input
                  id="admin-password"
                  type="password"
                  autoComplete="current-password"
                  value={password}
                  onChange={(event) => setPassword(event.target.value)}
                  required
                />
                {error && <p role="alert" className="text-sm text-destructive">{error}</p>}
                <Button type="submit" className="w-full">Sign in as admin</Button>
              </form>
            )}
          </CardContent>
        </Card>
      </div>
    </main>
  );
};
