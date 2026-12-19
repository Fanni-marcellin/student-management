// src/components/common/Avatar.jsx
// Photo si disponible ; sinon (ou si elle ne charge pas) pastille avec les initiales.
import { useEffect, useState } from 'react';
import { assetUrl } from '../../services/api';
import { initialsOf } from '../../utils/format';

const COLORS = ['bg-blue-500', 'bg-green-500', 'bg-red-500', 'bg-purple-500', 'bg-pink-500', 'bg-indigo-500'];

const Avatar = ({ src, name = '', className = 'h-10 w-10', textClassName = 'text-sm', alt }) => {
  const [failed, setFailed] = useState(false);
  useEffect(() => setFailed(false), [src]);

  const url = assetUrl(src);
  if (url && !failed) {
    return (
      <img
        src={url}
        alt={alt ?? name}
        loading="lazy"
        onError={() => setFailed(true)}
        className={`${className} aspect-square max-w-none flex-shrink-0 rounded-full object-cover`}
      />
    );
  }

  const initials = initialsOf(name) || '?';
  const color = COLORS[[...initials].reduce((acc, c) => acc + c.charCodeAt(0), 0) % COLORS.length];
  return (
    <div
      role="img"
      aria-label={alt ?? name}
      className={`${className} ${color} flex aspect-square max-w-none flex-shrink-0 select-none items-center justify-center rounded-full font-semibold text-white ${textClassName}`}
    >
      {initials}
    </div>
  );
};

export default Avatar;
