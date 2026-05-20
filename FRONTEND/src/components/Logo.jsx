const Logo = ({ size = 'md', showTagline = false }) => {
  const sizes = {
    sm: 'text-lg',
    md: 'text-2xl',
    lg: 'text-4xl',
    xl: 'text-5xl',
  };

  return (
    <div className="flex flex-col items-center">
      <div className="flex items-center gap-2">
        <div className={`relative ${size === 'xl' ? 'w-16 h-16' : size === 'lg' ? 'w-12 h-12' : 'w-8 h-8'}`}>
          <svg viewBox="0 0 100 100" fill="none" xmlns="http://www.w3.org/2000/svg" className="w-full h-full">
            <path d="M20 15 L20 85 L55 85 C75 85 90 70 90 50 C90 30 75 15 55 15 Z" fill="white" />
            <path d="M20 15 L20 85 L35 85 L35 30 L55 30 C68 30 75 38 75 50 C75 62 68 70 55 70 L45 70 L45 85" fill="#0A0F1F" />
            <path d="M15 20 L15 80 L30 55 L30 20 Z" fill="#4ADE80" />
            <rect x="32" y="8" width="5" height="5" fill="#4ADE80" rx="1" />
            <rect x="40" y="4" width="4" height="4" fill="#4ADE80" rx="1" />
            <rect x="38" y="12" width="3" height="3" fill="#4ADE80" rx="1" />
          </svg>
        </div>
        <div>
          <h1 className={`${sizes[size]} font-bold tracking-wider`}>
            <span className="text-white">DAVEX</span>{' '}
            <span className="text-primary-500">iCUSTOMER</span>
          </h1>
        </div>
      </div>
      {showTagline && (
        <p className="text-muted text-sm mt-1 tracking-widest uppercase">IT services simplified</p>
      )}
    </div>
  );
};

export default Logo;
