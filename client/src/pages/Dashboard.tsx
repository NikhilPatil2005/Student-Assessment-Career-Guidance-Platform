import React, { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { ApiResponse } from '../types';
import {
  Users,
  GraduationCap,
  BookOpen,
  UserCheck,
  ClipboardList,
  FileText,
  School,
  TrendingUp,
} from 'lucide-react';

interface DashboardStats {
  totalUsers: number;
  totalStudents: number;
  totalTeachers: number;
  totalParents: number;
  totalAdmins: number;
  studentsByGrade: Array<{ _id: number; count: number }>;
}

const Dashboard: React.FC = () => {
  const { user } = useAuth();
  const [stats, setStats] = useState<DashboardStats | null>(null);

  useEffect(() => {
    if (user?.role === 'ADMIN') {
      fetchStats();
    }
  }, [user]);

  const fetchStats = async () => {
    try {
      const token = localStorage.getItem('token');
      const response = await fetch('/api/users/stats', {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });
      const data: ApiResponse<DashboardStats> = await response.json();
      if (data.stats) {
        setStats(data.stats);
      }
    } catch (error) {
      console.error('Failed to fetch stats:', error);
    }
  };

  const getRoleTitle = () => {
    switch (user?.role) {
      case 'ADMIN':
        return 'Admin Dashboard';
      case 'TEACHER':
        return 'Teacher Dashboard';
      case 'STUDENT':
        return 'Student Dashboard';
      case 'PARENT':
        return 'Parent Dashboard';
      default:
        return 'Dashboard';
    }
  };

  const getRoleDescription = () => {
    switch (user?.role) {
      case 'ADMIN':
        return 'Manage users, schools, and platform settings';
      case 'TEACHER':
        return 'Manage classes, create tests, and track student progress';
      case 'STUDENT':
        return 'View subjects, take assessments, and track your progress';
      case 'PARENT':
        return "Monitor your child's progress and communicate with teachers";
      default:
        return 'Welcome to your dashboard';
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-white rounded-xl shadow-sm p-6">
        <h1 className="text-2xl font-bold text-slate-900">{getRoleTitle()}</h1>
        <p className="text-slate-600 mt-1">{getRoleDescription()}</p>
        <p className="text-sm text-slate-500 mt-2">
          Welcome back, {user?.firstName} {user?.lastName}!
        </p>
      </div>

      {/* Admin Dashboard Content */}
      {user?.role === 'ADMIN' && (
        <div className="space-y-6">
          {/* Stats Cards */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            <div className="bg-white rounded-xl shadow-sm p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-slate-500">Total Users</p>
                  <p className="text-3xl font-bold text-slate-900 mt-2">
                    {stats?.totalUsers || 0}
                  </p>
                </div>
                <div className="w-12 h-12 rounded-full bg-primary-100 flex items-center justify-center">
                  <Users className="w-6 h-6 text-primary-600" />
                </div>
              </div>
            </div>

            <div className="bg-white rounded-xl shadow-sm p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-slate-500">Total Students</p>
                  <p className="text-3xl font-bold text-slate-900 mt-2">
                    {stats?.totalStudents || 0}
                  </p>
                </div>
                <div className="w-12 h-12 rounded-full bg-accent-100 flex items-center justify-center">
                  <GraduationCap className="w-6 h-6 text-accent-600" />
                </div>
              </div>
            </div>

            <div className="bg-white rounded-xl shadow-sm p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-slate-500">Total Teachers</p>
                  <p className="text-3xl font-bold text-slate-900 mt-2">
                    {stats?.totalTeachers || 0}
                  </p>
                </div>
                <div className="w-12 h-12 rounded-full bg-blue-100 flex items-center justify-center">
                  <BookOpen className="w-6 h-6 text-blue-600" />
                </div>
              </div>
            </div>

            <div className="bg-white rounded-xl shadow-sm p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-slate-500">Total Parents</p>
                  <p className="text-3xl font-bold text-slate-900 mt-2">
                    {stats?.totalParents || 0}
                  </p>
                </div>
                <div className="w-12 h-12 rounded-full bg-purple-100 flex items-center justify-center">
                  <UserCheck className="w-6 h-6 text-purple-600" />
                </div>
              </div>
            </div>
          </div>

          {/* Quick Actions */}
          <div className="bg-white rounded-xl shadow-sm p-6">
            <h2 className="text-lg font-semibold text-slate-900 mb-4">Quick Actions</h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <button className="flex items-center p-4 border border-slate-200 rounded-lg hover:bg-slate-50 transition-smooth">
                <Users className="w-5 h-5 text-primary-600 mr-3" />
                <span className="text-sm font-medium text-slate-700">Manage Users</span>
              </button>
              <button className="flex items-center p-4 border border-slate-200 rounded-lg hover:bg-slate-50 transition-smooth">
                <School className="w-5 h-5 text-primary-600 mr-3" />
                <span className="text-sm font-medium text-slate-700">Add School</span>
              </button>
              <button className="flex items-center p-4 border border-slate-200 rounded-lg hover:bg-slate-50 transition-smooth">
                <TrendingUp className="w-5 h-5 text-primary-600 mr-3" />
                <span className="text-sm font-medium text-slate-700">View Reports</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Teacher Dashboard Content */}
      {user?.role === 'TEACHER' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="bg-white rounded-xl shadow-sm p-6">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-semibold text-slate-900">My Classes</h2>
              <BookOpen className="w-5 h-5 text-primary-600" />
            </div>
            <p className="text-slate-600">View and manage your assigned classes</p>
            <div className="mt-4">
              <span className="text-3xl font-bold text-slate-900">
                {user.classes?.length || 0}
              </span>
              <span className="text-sm text-slate-500 ml-2">classes assigned</span>
            </div>
          </div>

          <div className="bg-white rounded-xl shadow-sm p-6">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-semibold text-slate-900">Create Test</h2>
              <FileText className="w-5 h-5 text-primary-600" />
            </div>
            <p className="text-slate-600">Create new assessments for your students</p>
            <button className="mt-4 px-4 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700 transition-smooth text-sm font-medium">
              Create New Test
            </button>
          </div>
        </div>
      )}

      {/* Student Dashboard Content */}
      {user?.role === 'STUDENT' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="bg-white rounded-xl shadow-sm p-6">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-semibold text-slate-900">My Subjects</h2>
              <BookOpen className="w-5 h-5 text-primary-600" />
            </div>
            <p className="text-slate-600">View your enrolled subjects</p>
            <div className="mt-4">
              <span className="text-3xl font-bold text-slate-900">
                {user.subjects?.length || 0}
              </span>
              <span className="text-sm text-slate-500 ml-2">subjects</span>
            </div>
            <p className="text-sm text-slate-500 mt-2">Grade: {user.grade}</p>
          </div>

          <div className="bg-white rounded-xl shadow-sm p-6">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-semibold text-slate-900">Take Assessment</h2>
              <ClipboardList className="w-5 h-5 text-primary-600" />
            </div>
            <p className="text-slate-600">Complete available assessments</p>
            <button className="mt-4 px-4 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700 transition-smooth text-sm font-medium">
              View Assessments
            </button>
          </div>
        </div>
      )}

      {/* Parent Dashboard Content */}
      {user?.role === 'PARENT' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="bg-white rounded-xl shadow-sm p-6">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-semibold text-slate-900">Child's Progress</h2>
              <GraduationCap className="w-5 h-5 text-primary-600" />
            </div>
            <p className="text-slate-600">Monitor your child's academic progress</p>
            <button className="mt-4 px-4 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700 transition-smooth text-sm font-medium">
              View Progress
            </button>
          </div>

          <div className="bg-white rounded-xl shadow-sm p-6">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-semibold text-slate-900">Message Teacher</h2>
              <Users className="w-5 h-5 text-primary-600" />
            </div>
            <p className="text-slate-600">Communicate with your child's teachers</p>
            <button className="mt-4 px-4 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700 transition-smooth text-sm font-medium">
              Send Message
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default Dashboard;
