import React, { useState, useEffect } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import { Eye, EyeOff, CheckCircle, AlertTriangle, Lock, Shield } from 'lucide-react';

const PasswordResetPage = () => {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [tokenValidated, setTokenValidated] = useState(false);
  const [tokenError, setTokenError] = useState('');
  const [userEmail, setUserEmail] = useState('');

  // Form state
  const [formData, setFormData] = useState({
    newPassword: '',
    confirmPassword: ''
  });
  
  const [showPassword, setShowPassword] = useState({
    newPassword: false,
    confirmPassword: false
  });

  // Password strength state
  const [passwordStrength, setPasswordStrength] = useState({
    score: 0,
    feedback: [],
    isValid: false
  });

  // Validation state
  const [errors, setErrors] = useState({});
  const [success, setSuccess] = useState(false);

  const token = searchParams.get('token');

  // Validate token on component mount
  useEffect(() => {
    if (!token) {
      setTokenError('No reset token provided. Please check your email and click the reset link.');
      return;
    }

    validateResetToken(token);
  }, [token]);

  // Password strength calculation
  useEffect(() => {
    if (formData.newPassword) {
      const strength = calculatePasswordStrength(formData.newPassword);
      setPasswordStrength(strength);
    } else {
      setPasswordStrength({ score: 0, feedback: [], isValid: false });
    }
  }, [formData.newPassword]);

  const validateResetToken = async (resetToken) => {
    try {
      setLoading(true);
      const response = await fetch(`${process.env.REACT_APP_BACKEND_URL}/api/auth/validate-reset-token`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ token: resetToken })
      });

      const data = await response.json();

      if (response.ok && data.valid) {
        setTokenValidated(true);
        setUserEmail(data.email || '');
      } else {
        setTokenError(data.message || 'Invalid or expired reset token. Please request a new password reset.');
      }
    } catch (error) {
      setTokenError('Unable to validate reset token. Please try again or request a new reset link.');
    } finally {
      setLoading(false);
    }
  };

  const calculatePasswordStrength = (password) => {
    let score = 0;
    const feedback = [];
    
    // Length check
    if (password.length >= 8) score += 1;
    else feedback.push('At least 8 characters');
    
    // Lowercase check
    if (/[a-z]/.test(password)) score += 1;
    else feedback.push('One lowercase letter');
    
    // Uppercase check
    if (/[A-Z]/.test(password)) score += 1;
    else feedback.push('One uppercase letter');
    
    // Number check
    if (/[0-9]/.test(password)) score += 1;
    else feedback.push('One number');
    
    // Special character check
    if (/[^A-Za-z0-9]/.test(password)) score += 1;
    else feedback.push('One special character');

    return {
      score,
      feedback,
      isValid: score >= 4
    };
  };

  const getStrengthColor = (score) => {
    if (score === 0) return 'bg-gray-200';
    if (score <= 2) return 'bg-red-500';
    if (score <= 3) return 'bg-yellow-500';
    if (score <= 4) return 'bg-blue-500';
    return 'bg-green-500';
  };

  const getStrengthLabel = (score) => {
    if (score === 0) return '';
    if (score <= 2) return 'Weak';
    if (score <= 3) return 'Fair';
    if (score <= 4) return 'Good';
    return 'Strong';
  };

  const validateForm = () => {
    const newErrors = {};

    if (!formData.newPassword) {
      newErrors.newPassword = 'Password is required';
    } else if (!passwordStrength.isValid) {
      newErrors.newPassword = 'Password does not meet strength requirements';
    }

    if (!formData.confirmPassword) {
      newErrors.confirmPassword = 'Please confirm your password';
    } else if (formData.newPassword !== formData.confirmPassword) {
      newErrors.confirmPassword = 'Passwords do not match';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!validateForm()) {
      return;
    }

    try {
      setLoading(true);
      const response = await fetch(`${process.env.REACT_APP_BACKEND_URL}/api/auth/reset-password`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          token: token,
          newPassword: formData.newPassword
        })
      });

      const data = await response.json();

      if (response.ok) {
        setSuccess(true);
        // Redirect to login after 3 seconds
        setTimeout(() => {
          navigate('/login', { 
            state: { message: 'Password reset successful. Please log in with your new password.' }
          });
        }, 3000);
      } else {
        setTokenError(data.message || 'Failed to reset password. Please try again.');
      }
    } catch (error) {
      setTokenError('Unable to reset password. Please try again or contact support.');
    } finally {
      setLoading(false);
    }
  };

  const handleInputChange = (field, value) => {
    setFormData(prev => ({ ...prev, [field]: value }));
    // Clear specific field error when user starts typing
    if (errors[field]) {
      setErrors(prev => ({ ...prev, [field]: '' }));
    }
  };

  if (loading && !tokenValidated) {
    return (
      <div className="min-h-screen flex items-center justify-center p-4" style={{ background: 'var(--daakyi-gradient-primary)' }}>
        <div className="card-apple p-8 w-full max-w-md text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 mx-auto mb-4" style={{ borderColor: 'var(--daakyi-primary)' }}></div>
          <h2 className="text-headline-large daakyi-text-primary mb-2">Validating Reset Link</h2>
          <p className="text-body-medium daakyi-text-secondary">Please wait while we verify your password reset token...</p>
        </div>
      </div>
    );
  }

  if (tokenError && !tokenValidated) {
    return (
      <div className="min-h-screen flex items-center justify-center p-4" style={{ background: 'var(--daakyi-gradient-primary)' }}>
        <div className="card-apple p-8 w-full max-w-md text-center">
          <div className="mb-6">
            <div className="mx-auto w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mb-4">
              <AlertTriangle className="w-8 h-8 text-red-600" />
            </div>
            <h1 className="text-display-small daakyi-text-primary mb-2">Reset Link Invalid</h1>
            <p className="text-body-medium daakyi-text-secondary mb-6">{tokenError}</p>
          </div>
          
          <div className="space-y-4">
            <button
              onClick={() => navigate('/login')}
              className="w-full btn-apple-primary py-3 px-4 rounded-lg text-label-large transition-colors focus-apple"
            >
              Return to Login
            </button>
            <p className="text-body-small daakyi-text-light">
              Need a new reset link? Contact your administrator or try logging in to request another reset.
            </p>
          </div>
        </div>
      </div>
    );
  }

  if (success) {
    return (
      <div className="min-h-screen flex items-center justify-center p-4" style={{ background: 'var(--daakyi-gradient-primary)' }}>
        <div className="card-apple p-8 w-full max-w-md text-center">
          <div className="mb-6">
            <div className="mx-auto w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mb-4">
              <CheckCircle className="w-8 h-8 text-green-600" />
            </div>
            <h1 className="text-display-small daakyi-text-primary mb-2">Password Reset Successful!</h1>
            <p className="text-body-medium daakyi-text-secondary mb-6">
              Your password has been successfully updated. You can now log in with your new password.
            </p>
          </div>
          
          <div className="space-y-4">
            <div className="p-4 rounded-lg" style={{ backgroundColor: 'var(--daakyi-background-alt)', borderColor: 'var(--daakyi-border)' }}>
              <p className="text-body-small" style={{ color: 'var(--daakyi-info)' }}>
                Redirecting to login page in 3 seconds...
              </p>
            </div>
            <button
              onClick={() => navigate('/login')}
              className="w-full btn-apple-primary py-3 px-4 rounded-lg text-label-large transition-colors focus-apple"
            >
              Continue to Login
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex items-center justify-center p-4" style={{ background: 'var(--daakyi-gradient-primary)' }}>
      <div className="card-apple p-8 w-full max-w-md">
        {/* Skip Link for Accessibility */}
        <a href="#reset-form" className="skip-link">
          Skip to password reset form
        </a>

        {/* Header - Enhanced with DAAKYI styling */}
        <div className="text-center mb-8">
          <div className="mx-auto w-16 h-16 rounded-full flex items-center justify-center mb-4" style={{ backgroundColor: 'var(--daakyi-background-alt)' }}>
            <Shield className="w-8 h-8" style={{ color: 'var(--daakyi-primary)' }} />
          </div>
          <h1 className="text-display-small daakyi-text-primary mb-2">Reset Your Password</h1>
          <p className="text-body-medium daakyi-text-secondary">
            {userEmail ? `Reset password for ${userEmail}` : 'Create a new secure password'}
          </p>
        </div>

        {/* Password Reset Form - Enhanced with DAAKYI styling */}
        <form id="reset-form" onSubmit={handleSubmit} className="space-y-6">
          {/* New Password Field */}
          <div>
            <label htmlFor="newPassword" className="block text-label-large daakyi-text-primary mb-2" style={{ color: 'var(--daakyi-text)' }}>
              New Password
            </label>
            <div className="relative">
              <input
                type={showPassword.newPassword ? 'text' : 'password'}
                id="newPassword"
                value={formData.newPassword}
                onChange={(e) => handleInputChange('newPassword', e.target.value)}
                className={`input-apple w-full px-4 py-3 pr-12 rounded-lg focus-apple ${
                  errors.newPassword ? 'form-error' : ''
                }`}
                placeholder="Enter your new password"
                required
                aria-describedby={errors.newPassword ? "newPassword-error" : "password-strength"}
              />
              <button
                type="button"
                onClick={() => setShowPassword(prev => ({ ...prev, newPassword: !prev.newPassword }))}
                className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600 focus-apple"
                aria-label={showPassword.newPassword ? "Hide password" : "Show password"}
              >
                {showPassword.newPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
              </button>
            </div>
            {errors.newPassword && (
              <p id="newPassword-error" className="form-error-message mt-1 text-body-small flex items-center">
                <AlertTriangle className="w-4 h-4 mr-1" />
                {errors.newPassword}
              </p>
            )}

            {/* Password Strength Indicator - Enhanced */}
            {formData.newPassword && (
              <div id="password-strength" className="mt-3">
                <div className="flex justify-between items-center mb-2">
                  <span className="text-body-small daakyi-text-secondary">Password Strength</span>
                  <span className={`text-body-small font-medium ${
                    passwordStrength.score <= 2 ? 'text-red-600' :
                    passwordStrength.score <= 3 ? 'text-yellow-600' :
                    passwordStrength.score <= 4 ? 'text-blue-600' :
                    'text-green-600'
                  }`}>
                    {getStrengthLabel(passwordStrength.score)}
                  </span>
                </div>
                <div className="progress-apple w-full mb-3">
                  <div 
                    className={`progress-apple-fill transition-all duration-300 ${getStrengthColor(passwordStrength.score)}`}
                    style={{ width: `${(passwordStrength.score / 5) * 100}%` }}
                    role="progressbar" 
                    aria-valuenow={passwordStrength.score} 
                    aria-valuemin="0" 
                    aria-valuemax="5"
                    aria-label={`Password strength: ${getStrengthLabel(passwordStrength.score)}`}
                  ></div>
                </div>
                {passwordStrength.feedback.length > 0 && (
                  <div className="text-body-small daakyi-text-secondary">
                    <p className="mb-1">Password must include:</p>
                    <ul className="list-disc list-inside space-y-1">
                      {passwordStrength.feedback.map((item, index) => (
                        <li key={index} className="daakyi-text-muted">{item}</li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Confirm Password Field */}
          <div>
            <label htmlFor="confirmPassword" className="block text-label-large daakyi-text-primary mb-2" style={{ color: 'var(--daakyi-text)' }}>
              Confirm New Password
            </label>
            <div className="relative">
              <input
                type={showPassword.confirmPassword ? 'text' : 'password'}
                id="confirmPassword"
                value={formData.confirmPassword}
                onChange={(e) => handleInputChange('confirmPassword', e.target.value)}
                className={`input-apple w-full px-4 py-3 pr-12 rounded-lg focus-apple ${
                  errors.confirmPassword ? 'form-error' : ''
                }`}
                placeholder="Confirm your new password"
                required
                aria-describedby={errors.confirmPassword ? "confirmPassword-error" : undefined}
              />
              <button
                type="button"
                onClick={() => setShowPassword(prev => ({ ...prev, confirmPassword: !prev.confirmPassword }))}
                className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600 focus-apple"
                aria-label={showPassword.confirmPassword ? "Hide password" : "Show password"}
              >
                {showPassword.confirmPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
              </button>
            </div>
            {errors.confirmPassword && (
              <p id="confirmPassword-error" className="form-error-message mt-1 text-body-small flex items-center">
                <AlertTriangle className="w-4 h-4 mr-1" />
                {errors.confirmPassword}
              </p>
            )}
            {formData.confirmPassword && formData.newPassword === formData.confirmPassword && (
              <p className="mt-1 text-body-small text-green-600 flex items-center">
                <CheckCircle className="w-4 h-4 mr-1" />
                Passwords match
              </p>
            )}
          </div>

          {/* Submit Button - Enhanced */}
          <button
            type="submit"
            disabled={loading || !passwordStrength.isValid || formData.newPassword !== formData.confirmPassword}
            className={`w-full py-3 px-4 rounded-lg text-label-large transition-colors focus-apple ${
              loading || !passwordStrength.isValid || formData.newPassword !== formData.confirmPassword
                ? 'bg-gray-300 text-gray-500 cursor-not-allowed'
                : 'btn-apple-primary'
            }`}
            aria-describedby="submit-help"
          >
            {loading ? (
              <div className="flex items-center justify-center">
                <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white mr-2"></div>
                Updating Password...
              </div>
            ) : (
              <>
                <Lock className="w-5 h-5 inline mr-2" />
                Update Password
              </>
            )}
          </button>
          <p id="submit-help" className="sr-only">
            Button will be enabled when password meets all requirements and passwords match
          </p>
        </form>

        {/* Security Notice - Enhanced */}
        <div className="mt-6 p-4 rounded-lg" style={{ backgroundColor: 'var(--daakyi-background-alt)', borderColor: 'var(--daakyi-border)' }}>
          <p className="text-body-small" style={{ color: 'var(--daakyi-info)' }}>
            <Shield className="w-4 h-4 inline mr-1" />
            This reset link will expire after use and cannot be reused for security purposes.
          </p>
        </div>

        {/* Footer Links */}
        <div className="mt-6 text-center">
          <button
            onClick={() => navigate('/login')}
            className="text-body-small text-blue-600 hover:text-blue-800 font-medium focus-apple"
          >
            Return to Login
          </button>
        </div>
      </div>
    </div>
  );
};

export default PasswordResetPage;