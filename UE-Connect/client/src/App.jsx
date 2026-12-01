import { useState } from 'react'
import useAuth from './hooks/useAuth.js'
import MainApp from './MainApp.jsx'
import AuthScreen from './views/AuthScreen.jsx'

// Shows the sign-in screen until a student signs in, then the app.
// key={user id} gives each signed-in student a fresh copy of the app state.
// Sign-in is DEMO ONLY (no passwords) - see hooks/useAuth.js.
function App() {
  const { session, signIn, register, signOut, updateSession } = useAuth()
  const [signedOutMessage, setSignedOutMessage] = useState('')

  if (!session) {
    return <AuthScreen onSignIn={signIn} onRegister={register} notice={signedOutMessage} />
  }

  return (
    <MainApp
      key={session.user.id}
      session={session}
      onSessionChange={updateSession}
      onSignOut={(message) => {
        setSignedOutMessage(typeof message === 'string' ? message : 'You signed out.')
        signOut()
      }}
    />
  )
}

export default App
