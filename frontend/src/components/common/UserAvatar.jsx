import React, { useState, useEffect } from 'react';
import { resolveAvatarUrl } from '../../services/api';

const GRADIENTS = [
  'from-indigo-500 to-purple-600',
  'from-blue-500 to-cyan-600',
  'from-emerald-500 to-teal-600',
  'from-amber-500 to-orange-600',
  'from-violet-500 to-fuchsia-600',
  'from-rose-500 to-pink-600',
];

export const getAvatarGradient = (name = '') => {
  const charCode = (name || '').charCodeAt(0) || 0;
  return GRADIENTS[charCode % GRADIENTS.length];
};

export const getInitials = (name = 'User') => {
  return (name || 'User')
    .split(' ')
    .filter(Boolean)
    .map((n) => n[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();
};

export default function UserAvatar({
  user,
  avatarUrl,
  name,
  className = 'w-7 h-7 rounded-full text-[10px]',
  showTooltip = false,
}) {
  const [hasError, setHasError] = useState(false);
  const resolvedName = name || user?.name || 'User';
  const rawUrl = avatarUrl !== undefined ? avatarUrl : (user?.avatar_url || user?.profile_photo_url);
  const resolvedSrc = resolveAvatarUrl(rawUrl);
  const initials = getInitials(resolvedName);
  const gradient = getAvatarGradient(resolvedName);

  // Reset error when URL changes
  useEffect(() => {
    setHasError(false);
  }, [rawUrl]);

  if (resolvedSrc && !hasError) {
    return (
      <img
        src={resolvedSrc}
        alt=""
        onError={() => setHasError(true)}
        className={`${className} object-cover shrink-0 ring-1 ring-black/5`}
        title={showTooltip ? resolvedName : undefined}
      />
    );
  }

  return (
    <div
      className={`${className} bg-gradient-to-tr ${gradient} text-white font-bold flex items-center justify-center shrink-0 shadow-2xs select-none`}
      title={showTooltip ? resolvedName : undefined}
    >
      <span>{initials}</span>
    </div>
  );
}

