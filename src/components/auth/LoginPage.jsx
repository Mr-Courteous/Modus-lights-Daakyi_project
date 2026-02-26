import React, { useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import { Button } from '../ui/button';
import { Input } from '../ui/input';
import { Label } from '../ui/label';
import { Alert, AlertDescription } from '../ui/alert';
import { Badge } from '../ui/badge';
import { 
  Loader2, 
  Lock, 
  Shield, 
  Mail,
  Eye,
  EyeOff,
  UserCheck,
  Building2
} from 'lucide-react';
import { useToast } from '../../hooks/use-toast';

const LoginPage = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const { login } = useAuth();
  const navigate = useNavigate();
  const { toast } = useToast();

  const handleLogin = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    
    try {
      const result = await login(email, password);
      if (result.success) {
        toast({
          title: "Login Successful",
          description: `Welcome to DAAKYI CompaaS Platform`,
        });
        navigate('/dashboard');
      } else {
        setError(result.error || 'Login failed. Please check your credentials.');
        toast({
          title: "Login Failed",
          description: result.error || 'Please check your credentials and try again.',
          variant: "destructive"
        });
      }
    } catch (err) {
      setError('An unexpected error occurred. Please try again.');
      toast({
        title: "System Error",
        description: "An unexpected error occurred. Please try again.",
        variant: "destructive"
      });
    } finally {
      setLoading(false);
    }
  };

  // Quick fill credentials for UAT testing
  const fillUATCredentials = (role, userEmail, userPassword) => {
    setEmail(userEmail);
    setPassword(userPassword);
    setError('');
  };

  return (
    <div 
      className="min-h-screen flex items-center justify-center px-4 sm:px-6 lg:px-8"
      style={{ background: 'linear-gradient(135deg, var(--daakyi-background) 0%, var(--daakyi-background-alt) 100%)' }}
    >
      {/* Background Pattern */}
      <div 
        className="absolute inset-0 opacity-5"
        style={{
          backgroundImage: `
            radial-gradient(circle at 20% 50%, var(--daakyi-primary) 0%, transparent 50%),
            radial-gradient(circle at 80% 20%, var(--daakyi-accent) 0%, transparent 50%),
            radial-gradient(circle at 40% 80%, var(--daakyi-success) 0%, transparent 50%)
          `
        }}
      />
      
      <div className="max-w-md w-full space-y-8 relative z-10">
        {/* Header Section */}
        <div className="text-center">
          {/* Logo */}
          <div className="mb-6">
            <div 
              className="mx-auto h-20 w-20 rounded-2xl flex items-center justify-center shadow-lg"
              style={{ 
                background: 'var(--daakyi-gradient-primary)',
                boxShadow: '0 10px 25px rgba(0, 0, 0, 0.1)'
              }}
            >
              <Shield 
                className="h-10 w-10 text-white" 
                strokeWidth={1.5}
              />
            </div>
          </div>
          
          {/* Title */}
          <h1 
            className="text-3xl font-bold mb-2"
            style={{ color: 'var(--daakyi-text)' }}
          >
            Sign in to DAAKYI CompaaS
          </h1>
          <p 
            className="text-lg"
            style={{ color: 'var(--daakyi-text-secondary)' }}
          >
            Enterprise Compliance & Risk Management Platform
          </p>
        </div>

        {/* Error Alert */}
        {error && (
          <Alert 
            className="border-red-200 bg-red-50"
            style={{ 
              borderColor: 'var(--daakyi-error)',
              backgroundColor: 'rgba(239, 68, 68, 0.05)'
            }}
          >
            <AlertDescription 
              className="text-red-700"
              style={{ color: 'var(--daakyi-error)' }}
            >
              {error}
            </AlertDescription>
          </Alert>
        )}

        {/* Login Form */}
        <form className="space-y-6" onSubmit={handleLogin}>
          <div className="space-y-4">
            {/* Email Field */}
            <div>
              <Label 
                htmlFor="email"
                className="text-sm font-medium block mb-2"
                style={{ color: 'var(--daakyi-text)' }}
              >
                Email Address
              </Label>
              <div className="relative">
                <Input
                  id="email"
                  name="email"
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="pl-10 h-12 border-gray-300 focus:border-purple-500 focus:ring-purple-500 rounded-lg"
                  placeholder="Enter your email address"
                  disabled={loading}
                  style={{ 
                    borderColor: 'var(--daakyi-border)',
                    backgroundColor: 'var(--daakyi-background)'
                  }}
                />
                <Mail 
                  className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400" 
                />
              </div>
            </div>

            {/* Password Field */}
            <div>
              <Label 
                htmlFor="password"
                className="text-sm font-medium block mb-2"
                style={{ color: 'var(--daakyi-text)' }}
              >
                Password
              </Label>
              <div className="relative">
                <Input
                  id="password"
                  name="password"
                  type={showPassword ? "text" : "password"}
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="pl-10 pr-10 h-12 border-gray-300 focus:border-purple-500 focus:ring-purple-500 rounded-lg"
                  placeholder="Enter your password"
                  disabled={loading}
                  style={{ 
                    borderColor: 'var(--daakyi-border)',
                    backgroundColor: 'var(--daakyi-background)'
                  }}
                />
                <Lock 
                  className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400" 
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600 focus:outline-none"
                  aria-label={showPassword ? "Hide password" : "Show password"}
                >
                  {showPassword ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
                </button>
              </div>
            </div>
          </div>

          {/* Login Button */}
          <Button
            type="submit"
            disabled={loading || !email || !password}
            className="w-full h-12 font-medium rounded-lg transition-all duration-200 shadow-lg hover:shadow-xl disabled:opacity-50 disabled:cursor-not-allowed"
            style={{
              backgroundColor: 'var(--daakyi-primary)',
              color: 'white',
              border: 'none'
            }}
          >
            {loading ? (
              <>
                <Loader2 className="mr-2 h-5 w-5 animate-spin" />
                Signing in...
              </>
            ) : (
              <>
                <UserCheck className="mr-2 h-5 w-5" />
                Sign In
              </>
            )}
          </Button>
        </form>

        {/* UAT Credentials Quick Access */}
        <div className="mt-8 pt-6 border-t" style={{ borderColor: 'var(--daakyi-border)' }}>
          <div className="text-center mb-4">
            <Badge 
              className="text-xs font-medium px-3 py-1"
              style={{
                backgroundColor: 'var(--daakyi-accent)',
                color: 'white'
              }}
            >
              UAT Testing Credentials
            </Badge>
          </div>
          
          <div className="grid grid-cols-2 gap-2 text-sm">
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => fillUATCredentials('admin', 'admin@daakyi.com', 'admin123')}
              className="text-xs h-9 justify-start border-gray-200 hover:bg-purple-50"
              disabled={loading}
            >
              <Building2 className="mr-1 h-3 w-3" />
              Admin
            </Button>
            
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => fillUATCredentials('auditor', 'auditor@daakyi.com', 'auditor123')}
              className="text-xs h-9 justify-start border-gray-200 hover:bg-purple-50"
              disabled={loading}
            >
              <Shield className="mr-1 h-3 w-3" />
              Auditor
            </Button>
            
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => fillUATCredentials('analyst', 'analyst@daakyi.com', 'analyst123')}
              className="text-xs h-9 justify-start border-gray-200 hover:bg-purple-50"
              disabled={loading}
            >
              <UserCheck className="mr-1 h-3 w-3" />
              Analyst
            </Button>
            
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => fillUATCredentials('leadership', 'leadership@daakyi.com', 'leadership123')}
              className="text-xs h-9 justify-start border-gray-200 hover:bg-purple-50"
              disabled={loading}
            >
              <Building2 className="mr-1 h-3 w-3" />
              Leadership
            </Button>
          </div>
          
          <p 
            className="text-xs text-center mt-3"
            style={{ color: 'var(--daakyi-text-muted)' }}
          >
            Click any role to auto-fill credentials for UAT testing
          </p>
        </div>

        {/* Footer */}
        <div 
          className="text-center text-sm pt-6 border-t space-y-2"
          style={{ borderColor: 'var(--daakyi-border)' }}
        >
          <p style={{ color: 'var(--daakyi-text-muted)' }}>
            © 2024 DAAKYI CompaaS. All rights reserved.
          </p>
          <div className="space-x-4">
            <button 
              type="button"
              className="hover:underline"
              style={{ color: 'var(--daakyi-text-secondary)' }}
            >
              Privacy Policy
            </button>
            <button 
              type="button"
              className="hover:underline"
              style={{ color: 'var(--daakyi-text-secondary)' }}
            >
              Terms of Service
            </button>
          </div>
        </div>
      </div>

      {/* Loading Overlay */}
      {loading && (
        <div 
          className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50"
          role="dialog" 
          aria-modal="true" 
          aria-labelledby="loading-title"
        >
          <div 
            className="bg-white rounded-lg p-6 flex items-center space-x-3 shadow-2xl"
            style={{ backgroundColor: 'var(--daakyi-background)' }}
          >
            <Loader2 
              className="h-6 w-6 animate-spin"
              style={{ color: 'var(--daakyi-primary)' }}
            />
            <span 
              id="loading-title"
              className="text-lg font-medium"
              style={{ color: 'var(--daakyi-text)' }}
            >
              Authenticating...
            </span>
          </div>
        </div>
      )}
    </div>
  );
};

export default LoginPage;