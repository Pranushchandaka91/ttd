import { coreHandlers } from './handlers-core'
import { requestHandlers } from './handlers-requests'

// Order matters: /requests/queue must be matched before /requests/:id.
export const handlers = [...coreHandlers, ...requestHandlers]
