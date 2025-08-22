import React, { ButtonHTMLAttributes } from 'react';

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'warning' | 'error';
  size?: 'small' | 'medium' | 'large';
  children: React.ReactNode;
  className?: string;
}

const Button: React.FC<ButtonProps> = ({ 
  variant = 'primary', 
  size = 'medium', 
  children, 
  className = '',
  ...props 
}) => {
  const getVariantClass = () => {
    switch (variant) {
      case 'secondary':
        return 'btn-secondary';
      case 'warning':
        return 'btn-warning';
      case 'error':
        return 'btn-error';
      default:
        return '';
    }
  };
  
  const getSizeClass = () => {
    switch (size) {
      case 'small':
        return 'btn-sm';
      case 'large':
        return 'btn-lg';
      default:
        return '';
    }
  };
  
  return (
    <button 
      className={`btn ${getVariantClass()} ${getSizeClass()} ${className}`} 
      {...props}
    >
      {children}
    </button>
  );
};

export default Button;
