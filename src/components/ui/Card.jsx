export default function Card({ children, className = '', padding = 'p-5', hover = false }) {
  return (
    <div
      className={`rounded-2xl border border-slate-200/80 bg-white shadow-card ${
        hover ? 'transition-all duration-200 hover:-translate-y-0.5 hover:shadow-elevated' : ''
      } ${padding} ${className}`}
    >
      {children}
    </div>
  );
}
