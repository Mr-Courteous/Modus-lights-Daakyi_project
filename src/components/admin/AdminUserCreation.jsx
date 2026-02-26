import React, { useState } from 'react';
import { Label } from '../ui/label';
import { Input } from '../ui/input';
import { Button } from '../ui/button';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "../ui/select";
import client from '../../services/api';
import { useToast } from '../../hooks/use-toast';
import { useAuth } from '../../context/AuthContext';

const AdminUserCreation = () => {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [department, setDepartment] = useState('');
  const [jobTitle, setJobTitle] = useState('');
  const [selectedRole, setSelectedRole] = useState('analyst');
  const [loading, setLoading] = useState(false);
  const { toast } = useToast();
  const { user } = useAuth();

  const handleCreateUser = async () => {
    if (!name.trim() || !email.trim() || !password.trim()) {
      toast({ title: 'Validation', description: 'Name, email, and password are required', variant: 'destructive' });
      return;
    }

    if (password.length < 8) {
      toast({ title: 'Validation', description: 'Password must be at least 8 characters', variant: 'destructive' });
      return;
    }

    try {
      setLoading(true);
      const token = localStorage.getItem('daakyi_session_id');
      const payload = { name, email, password, department, job_title: jobTitle };

      const res = await client.post(`/api/mvp1/admin/create-${selectedRole}`, payload, {
        headers: {
          Authorization: `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      });

      toast({ title: 'Success', description: `${selectedRole} created: ${res.data.user.email}` });

      // Clear form
      setName('');
      setEmail('');
      setPassword('');
      setDepartment('');
      setJobTitle('');
    } catch (err) {
      console.error('Create role user error:', err);
      const message = err.response?.data?.detail || err.message || 'Failed to create user';
      toast({ title: 'Error', description: message, variant: 'destructive' });
    } finally {
      setLoading(false);
    }
  };

  // Don't render for non-admins
  if (!user || user.role !== 'admin' && user.role !== 'ADMIN') return null;

  return (
    <div className="p-4 border rounded-lg bg-white shadow-sm" style={{ backgroundColor: 'var(--daakyi-background-card)', borderColor: 'var(--daakyi-border)' }}>
      <h3 className="text-sm font-semibold mb-3" style={{ color: 'var(--daakyi-text)' }}>Create Role Users</h3>

      <div className="grid grid-cols-1 gap-2">
        <div>
          <Label className="text-xs">Full name</Label>
          <Input value={name} onChange={(e) => setName(e.target.value)} placeholder="Full name" />
        </div>

        <div>
          <Label className="text-xs">Email</Label>
          <Input value={email} onChange={(e) => setEmail(e.target.value)} placeholder="email@example.com" />
        </div>

        <div>
          <Label className="text-xs">Password</Label>
          <Input type="password" value={password} onChange={(e) => setPassword(e.target.value)} placeholder="Min 8 characters" />
        </div>

        <div>
          <Label className="text-xs">Department</Label>
          <Input value={department} onChange={(e) => setDepartment(e.target.value)} placeholder="Department (optional)" />
        </div>

        <div>
          <Label className="text-xs">Job title</Label>
          <Input value={jobTitle} onChange={(e) => setJobTitle(e.target.value)} placeholder="Job title (optional)" />
        </div>

        <div>
          <Label className="text-xs">Select Role</Label>
          <Select value={selectedRole} onValueChange={setSelectedRole}>
            <SelectTrigger className="w-full">
              <SelectValue placeholder="Select a role" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="analyst">Analyst</SelectItem>
              <SelectItem value="auditor">Auditor</SelectItem>
              <SelectItem value="leadership">Leadership</SelectItem>
            </SelectContent>
          </Select>
        </div>

        <div className="mt-2 text-right">
          <Button onClick={handleCreateUser} disabled={loading} size="sm" className="w-full">
            Create {selectedRole.charAt(0).toUpperCase() + selectedRole.slice(1)}
          </Button>
        </div>
      </div>
    </div>
  );
};

export default AdminUserCreation;
