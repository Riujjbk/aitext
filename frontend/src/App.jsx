import { Routes, Route, Navigate } from 'react-router-dom'
import { useAuthStore } from './stores/authStore'
import Login from './pages/Login'
import Home from './pages/Home'
import Project from './pages/Project'
import Projects from './pages/Projects'
import Profile from './pages/Profile'
import PromptsPage from './pages/PromptsPage'
import WorkflowPage from './pages/WorkflowPage'

function App() {
  const { isAuthenticated } = useAuthStore()

  return (
    <Routes>
      <Route path="/login" element={<Login />} />
      <Route
        path="/"
        element={isAuthenticated ? <Home /> : <Navigate to="/login" />}
      />
      <Route
        path="/project/new"
        element={isAuthenticated ? <Project /> : <Navigate to="/login" />}
      />
      <Route
        path="/project/:id"
        element={isAuthenticated ? <Project /> : <Navigate to="/login" />}
      />
      <Route
        path="/projects"
        element={isAuthenticated ? <Projects /> : <Navigate to="/login" />}
      />
      <Route
        path="/profile"
        element={isAuthenticated ? <Profile /> : <Navigate to="/login" />}
      />
      <Route
        path="/prompts"
        element={isAuthenticated ? <PromptsPage /> : <Navigate to="/login" />}
      />
      <Route
        path="/workflow/:projectId"
        element={isAuthenticated ? <WorkflowPage /> : <Navigate to="/login" />}
      />
    </Routes>
  )
}

export default App
