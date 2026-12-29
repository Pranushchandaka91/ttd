import { useLocation } from 'react-router-dom'

/** The PA's screens live under /pa; the politician's sit at the top level. Shared pages link relative to this. */
export function useBasePath() {
  return useLocation().pathname.startsWith('/pa/') ? '/pa' : ''
}
