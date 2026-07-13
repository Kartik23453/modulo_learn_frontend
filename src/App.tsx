import { Routes, Route, Navigate } from 'react-router-dom'
import { ThemeProvider } from './context/ThemeContext'
import Login from './pages/login'
import Signup from './pages/signup'
import Home from './pages/home'
import Courses from './pages/courses'
import Player from './pages/player'
import Analytics from './pages/analytics'
import Widget from './pages/widget'

function App() {
  return (
    <ThemeProvider>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/courses" element={<Courses />} />
        <Route path="/course/:courseId" element={<Player />} />
        <Route path="/analytics" element={<Analytics />} />
        <Route path="/widget/:courseId" element={<Widget />} />
        <Route path="/login" element={<Login />} />
        <Route path="/signup" element={<Signup />} />
        <Route path="*" element={<Navigate to="/login" replace />} />
      </Routes>
    </ThemeProvider>
  )
}

export default App
