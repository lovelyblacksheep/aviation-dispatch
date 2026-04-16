const TRIP_STATUS = {
  requested:  { color: 'bg-slate-700/80 text-slate-300 border-slate-600/50',       dot: 'bg-slate-400' },
  quoted:     { color: 'bg-blue-500/15 text-blue-300 border-blue-500/30',           dot: 'bg-blue-400' },
  confirmed:  { color: 'bg-amber-500/15 text-amber-300 border-amber-500/30',        dot: 'bg-amber-400' },
  dispatched: { color: 'bg-purple-500/15 text-purple-300 border-purple-500/30',     dot: 'bg-purple-400' },
  in_flight:  { color: 'bg-green-500/15 text-green-300 border-green-500/30',        dot: 'bg-green-400' },
  completed:  { color: 'bg-teal-500/15 text-teal-300 border-teal-500/30',           dot: 'bg-teal-400' },
  cancelled:  { color: 'bg-red-500/15 text-red-300 border-red-500/30',              dot: 'bg-red-400' },
};

const AIRCRAFT_STATUS = {
  available:   { color: 'bg-green-500/15 text-green-300 border-green-500/30',   dot: 'bg-green-400' },
  in_flight:   { color: 'bg-blue-500/15 text-blue-300 border-blue-500/30',      dot: 'bg-blue-400' },
  maintenance: { color: 'bg-amber-500/15 text-amber-300 border-amber-500/30',   dot: 'bg-amber-400' },
  aog:         { color: 'bg-red-500/15 text-red-300 border-red-500/30',         dot: 'bg-red-400' },
};

const CREW_STATUS = {
  available:     { color: 'bg-green-500/15 text-green-300 border-green-500/30',   dot: 'bg-green-400' },
  on_duty:       { color: 'bg-blue-500/15 text-blue-300 border-blue-500/30',      dot: 'bg-blue-400' },
  rest_required: { color: 'bg-orange-500/15 text-orange-300 border-orange-500/30', dot: 'bg-orange-400' },
  sick:          { color: 'bg-red-500/15 text-red-300 border-red-500/30',          dot: 'bg-red-400' },
  vacation:      { color: 'bg-slate-700/80 text-slate-300 border-slate-600/50',    dot: 'bg-slate-400' },
};

const LABELS = {
  in_flight: 'In Flight', rest_required: 'Rest Required', on_duty: 'On Duty',
};

export default function StatusBadge({ status, type = 'trip', className = '' }) {
  const map = type === 'aircraft' ? AIRCRAFT_STATUS : type === 'crew' ? CREW_STATUS : TRIP_STATUS;
  const { color, dot } = map[status] || { color: 'bg-slate-700/80 text-slate-300 border-slate-600/50', dot: 'bg-slate-400' };
  const label = LABELS[status] || status.replace(/_/g, ' ').replace(/\b\w/g, l => l.toUpperCase());

  return (
    <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg border text-[12.5px] font-semibold whitespace-nowrap ${color} ${className}`}>
      <span className={`w-1.5 h-1.5 rounded-full flex-shrink-0 ${dot} ${status === 'in_flight' ? 'animate-pulse' : ''}`} />
      {label}
    </span>
  );
}
