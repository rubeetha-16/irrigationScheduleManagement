import React from 'react';

export const Button = ({
  children,
  variant = 'primary',
  type = 'button',
  onClick,
  disabled = false,
  className = '',
  style = {},
}) => {
  const btnClass =
    variant === 'primary'
      ? 'btn-primary'
      : variant === 'secondary'
      ? 'btn-secondary'
      : 'btn-outline';

  return (
    <button
      type={type}
      className={`btn ${btnClass} ${className}`}
      onClick={onClick}
      disabled={disabled}
      style={{ opacity: disabled ? 0.6 : 1, ...style }}
    >
      {children}
    </button>
  );
};
