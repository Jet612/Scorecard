import React from 'react';

type ButtonProps = React.ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: 'primary' | 'secondary' | 'danger' | 'ghost' | 'header';
};

const baseStyles = 'inline-flex items-center justify-center whitespace-nowrap rounded-lg px-4 py-2 text-sm font-medium transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 disabled:opacity-40 disabled:pointer-events-none';

const variants = {
  primary: 'bg-primary-600 text-white hover:bg-primary-700 focus-visible:ring-primary-500 shadow-sm',
  secondary: 'bg-white text-stone-700 border border-stone-300 hover:bg-stone-50 focus-visible:ring-primary-500 shadow-sm',
  danger: 'bg-red-600 text-white hover:bg-red-700 focus-visible:ring-red-500 shadow-sm',
  ghost: 'bg-transparent text-stone-600 hover:bg-stone-100 hover:text-stone-900 focus-visible:ring-primary-500',
  header: 'bg-transparent text-white hover:bg-white/10 focus-visible:ring-white focus-visible:ring-offset-0'
};

export const Button: React.FC<ButtonProps> = ({ className = '', variant = 'primary', type = 'button', ...props }) => (
  <button type={type} className={`${baseStyles} ${variants[variant]} ${className}`} {...props} />
);
