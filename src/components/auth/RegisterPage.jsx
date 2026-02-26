import React, { useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { useNavigate, Link } from 'react-router-dom';
import { Button } from '../ui/button';
import { Input } from '../ui/input';
import { Label } from '../ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../ui/select';
import { Card, CardHeader, CardContent, CardFooter } from '../ui/card';
import { Alert, AlertDescription } from '../ui/alert';
import { Loader2 } from 'lucide-react';
import { useToast } from '../../hooks/use-toast';

const RegisterPage = () => {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    organization: '',
    password: '',
    role: 'Standard User'
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const { register } = useAuth();
  const navigate = useNavigate();
  const { toast } = useToast();

  const handleChange = (field, value) => {
    setFormData(prev => ({
      ...prev,
      [field]: value
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    const result = await register(formData);
    if (result.success) {
      toast({
        title: "Registration Successful",
        description: "Welcome to DAAKYI CompaaS Platform",
      });
      navigate('/dashboard');
    } else {
      setError(result.error);
    }
    setLoading(false);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#1a1b3a] via-[#0f1020] to-[#1a1b3a] relative overflow-hidden">
      {/* Floating Orange Particles Background */}
      <div className="absolute inset-0">
        <div className="absolute top-20 left-10 w-4 h-4 bg-[#ff8c42] rounded-full opacity-60 animate-pulse"></div>
        <div className="absolute top-40 right-20 w-6 h-6 bg-[#ff8c42] rounded-full opacity-40 animate-bounce"></div>
        <div className="absolute bottom-20 left-1/4 w-3 h-3 bg-[#ff8c42] rounded-full opacity-70 animate-ping"></div>
        <div className="absolute bottom-40 right-1/3 w-5 h-5 bg-[#ff8c42] rounded-full opacity-50 animate-pulse"></div>
        
        {/* Orange Wave Patterns */}
        <div className="absolute top-0 right-0 w-96 h-96 bg-gradient-to-bl from-[#ff8c42]/20 to-transparent rounded-full blur-3xl"></div>
        <div className="absolute bottom-0 left-0 w-96 h-96 bg-gradient-to-tr from-[#ff8c42]/20 to-transparent rounded-full blur-3xl"></div>
      </div>

      <div className="relative z-10 flex items-center justify-center min-h-screen p-6">
        <Card className="w-full max-w-md bg-white/10 backdrop-blur-lg border border-white/20 shadow-2xl">
          <CardHeader className="text-center space-y-4">
            <div className="flex items-center justify-center space-x-3">
              <div className="w-12 h-12 bg-gradient-to-r from-[#ff8c42] to-[#e6773a] rounded-lg flex items-center justify-center">
                <span className="text-white font-bold text-xl">D</span>
              </div>
              <div className="text-left">
                <div className="text-2xl font-bold text-white">DAAKYI</div>
                <div className="text-sm text-gray-300">Your Trusted Cybersecurity Partner</div>
              </div>
            </div>
            
            <h1 className="text-2xl font-bold text-white">Create Account</h1>
          </CardHeader>

          <CardContent className="space-y-6">
            {/* Tab Buttons */}
            <div className="flex space-x-2 bg-white/5 p-1 rounded-lg">
              <Link to="/login" className="flex-1">
                <Button variant="ghost" className="w-full text-white hover:bg-white/10">
                  LOGIN
                </Button>
              </Link>
              <Button 
                variant="default" 
                className="flex-1 bg-[#ff8c42] hover:bg-[#e6773a] text-white font-bold"
              >
                REGISTER
              </Button>
            </div>

            {error && (
              <Alert variant="destructive">
                <AlertDescription>{error}</AlertDescription>
              </Alert>
            )}

            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="name" className="text-white font-medium">Full Name</Label>
                <Input
                  id="name"
                  type="text"
                  placeholder="Enter your full name"
                  value={formData.name}
                  onChange={(e) => handleChange('name', e.target.value)}
                  className="bg-white/10 border-white/20 text-white placeholder-gray-400 focus:border-[#ff8c42] focus:ring-[#ff8c42]"
                  required
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="email" className="text-white font-medium">Email Address</Label>
                <Input
                  id="email"
                  type="email"
                  placeholder="Enter your email"
                  value={formData.email}
                  onChange={(e) => handleChange('email', e.target.value)}
                  className="bg-white/10 border-white/20 text-white placeholder-gray-400 focus:border-[#ff8c42] focus:ring-[#ff8c42]"
                  required
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="organization" className="text-white font-medium">Organization</Label>
                <Input
                  id="organization"
                  type="text"
                  placeholder="Enter your organization"
                  value={formData.organization}
                  onChange={(e) => handleChange('organization', e.target.value)}
                  className="bg-white/10 border-white/20 text-white placeholder-gray-400 focus:border-[#ff8c42] focus:ring-[#ff8c42]"
                  required
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="password" className="text-white font-medium">Password</Label>
                <Input
                  id="password"
                  type="password"
                  placeholder="Create a password"
                  value={formData.password}
                  onChange={(e) => handleChange('password', e.target.value)}
                  className="bg-white/10 border-white/20 text-white placeholder-gray-400 focus:border-[#ff8c42] focus:ring-[#ff8c42]"
                  required
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="role" className="text-white font-medium">Role</Label>
                <Select value={formData.role} onValueChange={(value) => handleChange('role', value)}>
                  <SelectTrigger className="bg-white/10 border-white/20 text-white focus:border-[#ff8c42] focus:ring-[#ff8c42]">
                    <SelectValue placeholder="Select your role" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Standard User">Standard User</SelectItem>
                    <SelectItem value="Security Manager">Security Manager</SelectItem>
                    <SelectItem value="Compliance Officer">Compliance Officer</SelectItem>
                    <SelectItem value="Administrator">Administrator</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <Button 
                type="submit" 
                className="w-full bg-gradient-to-r from-[#ff8c42] to-[#e6773a] hover:from-[#e6773a] hover:to-[#cc662e] text-white font-bold py-3 text-lg shadow-lg hover:shadow-xl transition-all duration-200 transform hover:scale-105"
                disabled={loading}
              >
                {loading && <Loader2 className="mr-2 h-5 w-5 animate-spin" />}
                CREATE ACCOUNT
              </Button>
            </form>
          </CardContent>

          <CardFooter className="justify-center">
            <p className="text-sm text-gray-400">
              Powered by <span className="text-[#ff8c42] font-semibold">DAAKYI Cybersecurity Solutions</span>
            </p>
          </CardFooter>
        </Card>
      </div>
    </div>
  );
};

export default RegisterPage;