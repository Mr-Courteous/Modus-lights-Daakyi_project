import React from 'react';
import { useAuth } from '../../context/AuthContext';
import AdminUserCreation from './AdminUserCreation';
import { Card, CardHeader, CardTitle, CardContent } from '../ui/card';

const AdminUserCreationPage = () => {
  const { user } = useAuth();

  // Only admins can access this page
  if (!user || (user.role !== 'admin' && user.role !== 'ADMIN')) {
    return (
      <div className="min-h-screen bg-gray-50 p-8 flex items-center justify-center">
        <Card className="w-full max-w-md" style={{ backgroundColor: 'var(--daakyi-background-card)', borderColor: 'var(--daakyi-border)' }}>
          <CardContent className="p-6">
            <p className="text-center" style={{ color: 'var(--daakyi-text)' }}>
              Access Denied: Admin privileges required
            </p>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen p-8" style={{ backgroundColor: 'var(--daakyi-background)' }}>
      <div className="max-w-4xl mx-auto">
        <Card style={{ backgroundColor: 'var(--daakyi-background-card)', borderColor: 'var(--daakyi-border)' }}>
          <CardHeader>
            <CardTitle style={{ color: 'var(--daakyi-text)' }}>Create New Users</CardTitle>
            <p className="text-sm mt-2" style={{ color: 'var(--daakyi-text-secondary)' }}>
              Create auditor, analyst, and leadership users for your organization.
            </p>
          </CardHeader>
          <CardContent>
            <AdminUserCreation />
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default AdminUserCreationPage;
