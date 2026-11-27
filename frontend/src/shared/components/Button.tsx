import React from 'react';

type ButtonVariant = 'primary' | 'secondary' | 'danger' | 'gold' | 'ghost';

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  fullWidth?: boolean;
}

const VARIANT_CLASSES: Record<ButtonVariant, string> = {
  primary:
    'bg-brand-green hover:bg-[#61E002] text-white border-b-4 border-brand-greenDark active:border-b-0',
  secondary:
    'bg-brand-blue hover:bg-[#23BEFF] text-white border-b-4 border-brand-blueDark active:border-b-0',
  danger:
    'bg-brand-red hover:bg-[#FF5E5E] text-white border-b-4 border-brand-redDark active:border-b-0',
  gold: 'bg-brand-gold hover:bg-[#FFD426] text-slate-900 border-b-4 border-brand-goldDark active:border-b-0',
  ghost:
    'bg-white hover:bg-slate-100 text-slate-700 border-2 border-slate-200 border-b-4 active:border-b-2',
};

export const Button: React.FC<ButtonProps> = ({
  variant = 'primary',
  fullWidth = false,
  className = '',
  disabled,
  children,
  ...rest
}) => {
  return (
    <button
      disabled={disabled}
      className={`duo-btn px-5 py-3 text-sm disabled:opacity-50 disabled:cursor-not-allowed ${VARIANT_CLASSES[variant]} ${fullWidth ? 'w-full' : ''} ${className}`}
      {...rest}
    >
      {children}
    </button>
  );
};
