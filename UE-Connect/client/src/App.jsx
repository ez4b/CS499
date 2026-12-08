import useAuth from './hooks/useAuth.js'
import MainApp from './MainApp.jsx'
import AuthScreen from './views/AuthScreen.jsx'

// Shows the sign-in screen until a student signs in, then the app.
// key={user id} gives each signed-in student a fresh copy of the app state.
function App() {
  const { session, notice, signIn, register, signOut, updateSession } = useAuth()

  if (!session) {
    return <AuthScreen onSignIn={signIn} onRegister={register} notice={notice} />
  }

  return <MainApp key={session.user.id} session={session} onSessionChange={updateSession} onSignOut={signOut} />
}

export default App
