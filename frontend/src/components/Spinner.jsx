export default function Spinner({ size = 'medium' }) {
    const sizes = {
      small: 'w-4 h-4 border-2',
      medium: 'w-6 h-6 border-3',
      large: 'w-8 h-8 border-4'
    };
  
    return (
      <div className={`animate-spin rounded-full border-solid border-current border-t-transparent ${sizes[size]}`} />
    );
  }