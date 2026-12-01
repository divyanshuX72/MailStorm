/**
 * MailStorm Brand Logo
 * Consistent purple-blue gradient lightning bolt icon
 */

interface MailStormLogoProps {
  className?: string;
  size?: 'sm' | 'md' | 'lg';
  shape?: 'rounded' | 'circle';
}

const SIZE_CLASSES = {
  sm: 'h-9 w-9',
  md: 'h-12 w-12',
  lg: 'h-14 w-14',
};

const ICON_CLASSES = {
  sm: 'h-5 w-5',
  md: 'h-6 w-6',
  lg: 'h-7 w-7',
};

export function MailStormLogo({
  className = '',
  size = 'sm',
  shape = 'rounded',
}: MailStormLogoProps) {
  const shapeClass = shape === 'circle' ? 'rounded-full' : size === 'lg' ? 'rounded-2xl' : 'rounded-xl';

  return (
    <div
      className={`flex shrink-0 items-center justify-center gradient-primary shadow-lg shadow-[hsl(var(--primary)/0.25)] ${SIZE_CLASSES[size]} ${shapeClass} ${className}`}
      aria-hidden="true"
    >
      <svg
        viewBox="0 0 24 24"
        fill="none"
        className={`${ICON_CLASSES[size]} text-white`}
        xmlns="http://www.w3.org/2000/svg"
      >
        <path
          d="M13 2L4 14h7l-1 8 9-12h-7l1-8z"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    </div>
  );
}
