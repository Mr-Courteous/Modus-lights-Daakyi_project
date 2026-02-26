import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Loader2 } from 'lucide-react';

const AppleButton = ({
  children,
  variant = 'primary',
  size = 'medium',
  icon: Icon,
  iconPosition = 'left',
  loading = false,
  disabled = false,
  onClick,
  className = '',
  ...props
}) => {
  const [isPressed, setIsPressed] = useState(false);

  const variants = {
    primary: 'btn-apple-primary',
    secondary: 'btn-apple-secondary',
    ghost: 'hover:bg-gray-50 text-gray-700 font-medium px-4 py-2 rounded-lg transition-all duration-200',
    danger: 'bg-red-600 hover:bg-red-700 text-white font-medium px-6 py-2.5 rounded-lg transition-all duration-200'
  };

  const sizes = {
    small: 'px-4 py-2 text-sm',
    medium: 'px-6 py-2.5 text-sm',
    large: 'px-8 py-3 text-base'
  };

  const handleClick = (e) => {
    if (!disabled && !loading && onClick) {
      onClick(e);
    }
  };

  return (
    <motion.button
      className={`
        inline-flex items-center justify-center font-medium rounded-lg
        transition-all duration-200 ease-out focus-apple
        ${variants[variant]} ${sizes[size]}
        ${disabled || loading ? 'opacity-60 cursor-not-allowed' : 'cursor-pointer'}
        ${className}
      `}
      onClick={handleClick}
      disabled={disabled || loading}
      onMouseDown={() => setIsPressed(true)}
      onMouseUp={() => setIsPressed(false)}
      onMouseLeave={() => setIsPressed(false)}
      whileHover={!disabled && !loading ? { 
        y: -1,
        transition: { duration: 0.15, ease: 'easeOut' }
      } : {}}
      whileTap={!disabled && !loading ? { 
        scale: 0.98,
        y: 0,
        transition: { duration: 0.1 }
      } : {}}
      initial={false}
      {...props}
    >
      {/* Loading spinner */}
      {loading && (
        <Loader2 className="mr-2 h-4 w-4 animate-spin" />
      )}
      
      {/* Left icon */}
      {Icon && iconPosition === 'left' && !loading && (
        <Icon className="mr-2 h-4 w-4" />
      )}
      
      {/* Button content */}
      <span className={loading ? 'opacity-70' : ''}>
        {children}
      </span>
      
      {/* Right icon */}
      {Icon && iconPosition === 'right' && !loading && (
        <Icon className="ml-2 h-4 w-4" />
      )}
      
      {/* Subtle press indicator */}
      {isPressed && !disabled && !loading && (
        <motion.div
          className="absolute inset-0 bg-black/5 rounded-lg"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.1 }}
        />
      )}
    </motion.button>
  );
};

export default AppleButton;