import React from 'react';

export const YOGYA_LOGO_SRC = '/assets/aistudio/SQUARE_LOGOG_b1526fc2.png';

interface BrandLogoProps {
  sizeClass?: string;
  radiusClass?: string;
  className?: string;
}

export const BrandLogo: React.FC<BrandLogoProps> = ({
  sizeClass = 'w-10 h-10',
  radiusClass = 'rounded-xl',
  className = ''
}) => {
  return (
    <img
      src={YOGYA_LOGO_SRC}
      alt="Yogya monogram logo"
      width={40}
      height={40}
      className={`${sizeClass} ${radiusClass} object-cover shrink-0 border border-border-strong shadow-card dark:brightness-110 ${className}`.trim()}
    />
  );
};
