
export default function ProtectedRoute({ children }) {
  // TODO: Read auth state from useAuth()
  // TODO: Show loading state while session is hydrating/refreshing
  // TODO: Redirect unauthenticated users to /login using <Navigate />
  return children;
}