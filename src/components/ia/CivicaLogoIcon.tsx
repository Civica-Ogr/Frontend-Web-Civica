import React from 'react';

interface CivicaLogoIconProps {
  size?: number;
  className?: string;
}

export const CivicaLogoIcon: React.FC<CivicaLogoIconProps> = ({
  size = 18,
  className = '',
}) => (
  <img
    src="/civica-logo-mark.svg"
    alt=""
    width={size}
    height={size}
    className={`rounded-full bg-white p-0.5 object-contain shrink-0 ${className}`.trim()}
    style={{ width: size, height: size }}
  />
);

