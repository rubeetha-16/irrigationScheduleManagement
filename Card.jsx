import React from 'react';

export const Card = ({ children, mint = false, className = '', style = {}, onClick }) => {
  return (
    <div
      className={`ag-card ${mint ? 'ag-card-mint' : ''} ${className}`}
      style={style}
      onClick={onClick}
    >
      {children}
    </div>
  );
};
