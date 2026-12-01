import { createContext, useContext } from 'react'

// Shares the (simulated) connection state and actions with any component that
// shows a Connect button, so they don't have to be passed through every view.
// The value is provided in App.jsx.
export const ConnectionsContext = createContext(null)

export function useConnectionActions() {
  return useContext(ConnectionsContext)
}
