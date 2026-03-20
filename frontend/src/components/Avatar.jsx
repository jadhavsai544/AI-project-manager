import { getInitials, getAvatarColor } from '../utils/helpers';

export default function Avatar({ name = '', size = 'md', style = {} }) {
  const [bg, fg] = getAvatarColor(name);
  const initials = getInitials(name);

  const sizes = {
    sm: { width: 28, height: 28, fontSize: 10 },
    md: { width: 36, height: 36, fontSize: 13 },
    lg: { width: 48, height: 48, fontSize: 17 },
    xl: { width: 64, height: 64, fontSize: 22 },
  };

  const s = sizes[size] || sizes.md;

  return (
    <div
      className="avatar"
      title={name}
      style={{
        width: s.width,
        height: s.height,
        fontSize: s.fontSize,
        background: bg,
        color: '#fff',
        border: `2px solid ${fg}`,
        ...style,
      }}
    >
      {initials}
    </div>
  );
}
