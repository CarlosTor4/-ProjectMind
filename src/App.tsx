import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom'
import { AuthProvider, useAuth } from './contexts/AuthContext'
import Login from './pages/Login'
import DashboardAluno from './pages/DashboardAluno'
import DashboardProfessor from './pages/DashboardProfessor'

// Helper para redirecionar conforme o PRD
function RoleBasedRoute() {
  const { user, perfil, loading } = useAuth()

  if (loading) return (
    <div className="min-h-screen flex items-center justify-center bg-slate-50">
      <div className="w-12 h-12 border-4 border-brand-100 border-t-brand-700 rounded-full animate-spin" />
    </div>
  )

  if (!user) return <Navigate to="/login" />

  // Se o perfil for professor, mostra dashboard do professor
  if (perfil === 'professor') {
    return <DashboardProfessor />
  }

  // Se o perfil for aluno (ou ainda não definido no banco), mostra dashboard do aluno
  // Mas se for null, poderíamos mostrar uma tela de erro ou seleção
  return <DashboardAluno />
}

function App() {
  return (
    <AuthProvider>
      <Router>
        <Routes>
          <Route path="/login" element={<Login />} />
          <Route path="/" element={<RoleBasedRoute />} />
          {/* Fallback para qualquer rota não encontrada */}
          <Route path="*" element={<Navigate to="/" />} />
        </Routes>
      </Router>
    </AuthProvider>
  )
}

export default App
