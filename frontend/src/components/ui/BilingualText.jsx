export function BilingualText({
  en,
  od,
  className = '',
  enClassName = '',
  odClassName = 'text-xs text-gray-500',
}) {
  return (
    <div className={className}>
      <div className={enClassName}>{en}</div>
      <div className={odClassName}>{od}</div>
    </div>
  );
}

export function BilingualLabel({ en, od, required = false }) {
  return (
    <label className="label !mb-1">
      <span>{en}{required ? ' *' : ''}</span>
      <span className="block text-xs font-normal text-gray-500 mt-0.5">{od}</span>
    </label>
  );
}

export function BilingualInline({ en, od, className = '' }) {
  return (
    <span className={className}>
      {en}
      <span className="block text-xs font-normal opacity-80 mt-0.5">{od}</span>
    </span>
  );
}
