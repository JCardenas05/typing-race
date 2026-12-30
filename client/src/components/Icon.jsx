const PATHS = {
  back:  <path d="M19 12H5M11 6l-6 6 6 6" />,
  enter: <path d="M19 5v6a3 3 0 0 1-3 3H5M9 10l-4 4 4 4" />,
  lock:  <><rect x="5" y="11" width="14" height="9" rx="2.5" /><path d="M8 11V8a4 4 0 0 1 8 0v3" /></>,
  alert: <><path d="M12 4 2.8 19.5h18.4z" /><path d="M12 10v4.5M12 17v.1" /></>,
  close: <path d="M6 6l12 12M18 6 6 18" />,
}

export default function Icon({ name, size = 20 }) {
  return (
    <svg
      viewBox="0 0 24 24" width={size} height={size} fill="none" stroke="currentColor"
      strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"
    >
      {PATHS[name]}
    </svg>
  )
}
