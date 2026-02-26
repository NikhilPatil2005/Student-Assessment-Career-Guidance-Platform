import { Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

interface RoleBasedDashboardProps {
  adminPath?: string;
  teacherPath?: string;
  studentPath?: string;
  parentPath?: string;
}

const RoleBasedDashboard = ({ 
  adminPath = '/admin', 
  teacherPath = '/teacher', 
  studentPath = '/student', 
  parentPath = '/parent' 
}: RoleBasedDashboardProps) => {
  const { user } = useAuth();
  
  switch (user?.role) {
    case 'ADMIN':
      return <Navigate to={adminPath} replace />;
    case 'TEACHER':
      return <Navigate to={teacherPath} replace />;
    case 'STUDENT':
      return <Navigate to={studentPath} replace />;
    case 'PARENT':
      return <Navigate to={parentPath} replace />;
    default:
      return <Navigate to="/unauthorized" replace />;
  }
};

export default RoleBasedDashboard;
