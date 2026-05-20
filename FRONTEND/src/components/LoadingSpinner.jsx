const LoadingSpinner = ({ size = 'md', text = 'Loading...' }) => {
  const sizes = { sm: 'w-6 h-6', md: 'w-10 h-10', lg: 'w-16 h-16' };
  return (
    <div className="flex flex-col items-center justify-center py-12">
      <div className={`${sizes[size]} border-2 border-dark-50 border-t-primary-500 rounded-full animate-spin`} />
      {text && <p className="text-muted mt-4 text-sm">{text}</p>}
    </div>
  );
};

export default LoadingSpinner;
