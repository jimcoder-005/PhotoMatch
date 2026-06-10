import { Navigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

function ProfilePage() {
  const { currentUser } = useAuth()

  if (!currentUser) {
    return <Navigate to="/login?redirect=%2Fdashboard" replace />
  }

  return <Navigate to={currentUser.role === 'photographer' ? '/photographer-dashboard' : '/dashboard'} replace />
}

export default ProfilePage
