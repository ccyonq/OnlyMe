import React, { useState } from 'react';
import { Moon } from 'lucide-react';
import { PROFILE_AVATAR_SRC } from '../constants';

interface AvatarProps {
  size?: 'sm' | 'md' | 'xl';
  className?: string;
}

const SIZE_CLASSES: Record<NonNullable<AvatarProps['size']>, string> = {
  sm: 'h-9 w-9',
  md: 'h-10 w-10',
  xl: 'h-28 w-28 sm:h-36 sm:w-36',
};

export const Avatar: React.FC<AvatarProps> = ({ size = 'md', className = '' }) => {
  const [hasError, setHasError] = useState(false);

  return (
    <div
      className={`relative shrink-0 overflow-hidden rounded-full bg-[#3A3B3C] ${SIZE_CLASSES[size]} ${className}`}
    >
      {!hasError ? (
        <img
          src={PROFILE_AVATAR_SRC}
          alt="ภาพโปรไฟล์ OnlyMe"
          referrerPolicy="no-referrer"
          onError={() => setHasError(true)}
          className="h-full w-full object-cover"
        />
      ) : (
        <div className="flex h-full w-full items-center justify-center bg-[#303133] text-[#B0B3B8]">
          <Moon className={size === 'xl' ? 'h-10 w-10' : 'h-4 w-4'} aria-hidden="true" />
        </div>
      )}
    </div>
  );
};
