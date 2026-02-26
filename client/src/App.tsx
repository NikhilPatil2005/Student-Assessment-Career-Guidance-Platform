import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import ProtectedRoute from './components/ProtectedRoute';
import Layout from './components/Layout';
import Login from './pages/Login';
import Register from './pages/Register';
import Dashboard from './pages/Dashboard';
import Unauthorized from './pages/Unauthorized';
import RoleBasedDashboard from './components/RoleBasedDashboard';
import AdminDashboard from './pages/admin/AdminDashboard';
import TeacherDashboard from './pages/teacher/TeacherDashboard';
import StudentDashboard from './pages/student/StudentDashboard';
import ParentDashboard from './pages/parent/ParentDashboard';
import StudentManagement from './pages/admin/StudentManagement';
import TeacherManagement from './pages/admin/TeacherManagement';
import ParentManagement from './pages/admin/ParentManagement';
import CreateReport from './pages/admin/CreateReport';

function App() {
  return (
    <AuthProvider>
      <Router>
        <Routes>
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route path="/unauthorized" element={<Unauthorized />} />
          
          <Route element={<Layout />}>
            <Route element={<ProtectedRoute />}>
              <Route path="/dashboard" element={<RoleBasedDashboard />} />
              <Route path="/admin" element={<AdminDashboard />} />
              <Route path="/teacher" element={<TeacherDashboard />} />
              <Route path="/student" element={<StudentDashboard />} />
              <Route path="/parent" element={<ParentDashboard />} />
              
<Route path="/admin/users" element={<StudentManagement />} />
              <Route path="/admin/teachers" element={<TeacherManagement />} />
              <Route path="/admin/parents" element={<ParentManagement />} />
              <Route path="/admin/schools" element={<div className="p-6"><h1 className="text-2xl font-bold">Schools</h1><p className="text-slate-600 mt-2">Manage schools</p></div>} />
              <Route path="/admin/questions" element={<div className="p-6"><h1 className="text-2xl font-bold">Questions</h1><p className="text-slate-600 mt-2">Manage question bank</p></div>} />
              <Route path="/admin/tests" element={<div className="p-6"><h1 className="text-2xl font-bold">Tests</h1><p className="text-slate-600 mt-2">Manage test templates</p></div>} />
              <Route path="/admin/careers" element={<div className="p-6"><h1 className="text-2xl font-bold">Careers</h1><p className="text-slate-600 mt-2">Manage career descriptions</p></div>} />
              <Route path="/admin/reports/create" element={<CreateReport />} />
              <Route path="/admin/reports/edit/:id" element={<CreateReport />} />
              
              <Route path="/teacher/classes" element={<div className="p-6"><h1 className="text-2xl font-bold">My Classes</h1><p className="text-slate-600 mt-2">View and manage your classes</p></div>} />
              <Route path="/teacher/create-test" element={<div className="p-6"><h1 className="text-2xl font-bold">Create Test</h1><p className="text-slate-600 mt-2">Create new assessments</p></div>} />
              
              <Route path="/student/subjects" element={<div className="p-6"><h1 className="text-2xl font-bold">My Subjects</h1><p className="text-slate-600 mt-2">View your enrolled subjects</p></div>} />
              <Route path="/student/assessments" element={<div className="p-6"><h1 className="text-2xl font-bold">Take Assessment</h1><p className="text-slate-600 mt-2">Complete available assessments</p></div>} />
              
              <Route path="/parent/progress" element={<div className="p-6"><h1 className="text-2xl font-bold">Childs Progress</h1><p className="text-slate-600 mt-2">Monitor your childs academic progress</p></div>} />
              <Route path="/parent/messages" element={<div className="p-6"><h1 className="text-2xl font-bold">Message Teacher</h1><p className="text-slate-600 mt-2">Communicate with teachers</p></div>} />
            </Route>
          </Route>
          
          <Route path="/" element={<Navigate to="/dashboard" replace />} />
          <Route path="*" element={<Navigate to="/dashboard" replace />} />
        </Routes>
      </Router>
    </AuthProvider>
  );
}

export default App;
