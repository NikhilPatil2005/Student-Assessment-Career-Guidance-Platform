import { useState, useEffect } from 'react';
import { Users, BookOpen, FileText, GraduationCap, Plus, CheckCircle, XCircle, Clock, Eye, Send, Edit, Trash2, FileText as FileIcon } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import axios from 'axios';

interface DashboardStats {
  totalStudents: number;
  totalTeachers: number;
  totalParents: number;
  totalQuestions: number;
  totalTests: number;
  pendingReports: number;
  approvedReports: number;
  rejectedReports: number;
}

interface Report {
  _id: string;
  title: string;
  description: string;
  pdfUrl?: string;
  status: 'PENDING' | 'SENT_TO_TEACHER' | 'APPROVED' | 'REJECTED' | 'RETURNED';
  generatedBy: string;
  feedback?: string;
  rejectionReason?: string;
  studentIds?: Array<{ _id: string; firstName: string; lastName: string; email: string; grade?: string }>;
  teacherIds?: Array<{ _id: string; firstName: string; lastName: string; email: string }>;
  parentIds?: Array<{ _id: string; firstName: string; lastName: string; email: string }>;
  adminId?: { firstName: string; lastName: string };
  createdAt: string;
  updatedAt: string;
}

const API_URL = 'http://localhost:5000/api';

const AdminDashboard = () => {
  const navigate = useNavigate();
  const [stats, setStats] = useState<DashboardStats>({
    totalStudents: 0,
    totalTeachers: 0,
    totalParents: 0,
    totalQuestions: 850,
    totalTests: 25,
    pendingReports: 0,
    approvedReports: 0,
    rejectedReports: 0,
  });
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<'pending' | 'approved' | 'rejected'>('pending');
  const [reports, setReports] = useState<Report[]>([]);
  const [reportsLoading, setReportsLoading] = useState(false);
  const [selectedReport, setSelectedReport] = useState<Report | null>(null);
  const [showModal, setShowModal] = useState(false);

  // Get token from localStorage
  const getToken = () => localStorage.getItem('token');

  // Fetch dashboard stats
  useEffect(() => {
    fetchStats();
  }, []);

  // Fetch reports when tab changes
  useEffect(() => {
    fetchReports();
  }, [activeTab]);

  const fetchStats = async () => {
    try {
      const token = getToken();
      const response = await axios.get(`${API_URL}/reports/stats`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      
      if (response.data.stats) {
        setStats({
          totalStudents: response.data.stats.totalStudents || 0,
          totalTeachers: response.data.stats.totalTeachers || 0,
          totalParents: response.data.stats.totalParents || 0,
          totalQuestions: 850,
          totalTests: 25,
          pendingReports: response.data.stats.pendingReports || 0,
          approvedReports: response.data.stats.approvedReports || 0,
          rejectedReports: response.data.stats.rejectedReports || 0,
        });
      }
    } catch (error) {
      console.error('Error fetching stats:', error);
      // Use fallback data
      setStats(prev => ({
        ...prev,
        pendingReports: 5,
        approvedReports: 12,
        rejectedReports: 2,
      }));
    } finally {
      setLoading(false);
    }
  };

  const fetchReports = async () => {
    setReportsLoading(true);
    try {
      const token = getToken();
      let statusFilter = activeTab === 'pending' ? 'SENT_TO_TEACHER' : activeTab.toUpperCase();
      
      const response = await axios.get(`${API_URL}/reports/by-status/${statusFilter}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      
      setReports(response.data.reports || []);
    } catch (error) {
      console.error('Error fetching reports:', error);
      setReports([]);
    } finally {
      setReportsLoading(false);
    }
  };

  const statCards = [
    { title: 'Total Students', value: stats.totalStudents, icon: GraduationCap, color: 'bg-blue-500', link: '/admin/users' },
    { title: 'Total Teachers', value: stats.totalTeachers, icon: Users, color: 'bg-green-500', link: '/admin/teachers' },
    { title: 'Total Parents', value: stats.totalParents, icon: Users, color: 'bg-cyan-500', link: '/admin/parents' },
    { title: 'Question Bank', value: stats.totalQuestions, icon: BookOpen, color: 'bg-purple-500', link: '/admin/questions' },
    { title: 'Tests Created', value: stats.totalTests, icon: FileText, color: 'bg-orange-500', link: '/admin/tests' },
    { title: 'Pending Reports', value: stats.pendingReports, icon: Clock, color: 'bg-yellow-500', link: undefined, onClick: () => setActiveTab('pending') },
  ];

  const handleViewReport = (report: Report) => {
    setSelectedReport(report);
    setShowModal(true);
  };

  const handleResendReport = (report: Report) => {
    navigate(`/admin/reports/edit/${report._id}`);
  };

  const handleDeleteReport = async (reportId: string) => {
    if (!window.confirm('Are you sure you want to delete this report?')) return;
    
    try {
      const token = getToken();
      await axios.delete(`${API_URL}/reports/${reportId}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      fetchReports();
      fetchStats();
    } catch (error) {
      console.error('Error deleting report:', error);
      alert('Failed to delete report');
    }
  };

  if (loading) {
    return (
      <div className="p-6 flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600"></div>
      </div>
    );
  }

  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-gray-800">Admin Dashboard</h1>
        <button 
          onClick={() => navigate('/admin/reports/create')}
          className="flex items-center gap-2 px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-colors"
        >
          <Plus className="w-4 h-4" />
          Generate Notice
        </button>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-4">
        {statCards.map((stat, index) => (
          stat.onClick ? (
            <button 
              key={index} 
              onClick={stat.onClick}
              className="bg-white rounded-lg shadow p-5 hover:shadow-md transition-shadow cursor-pointer text-left"
            >
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-500">{stat.title}</p>
                  <p className="text-2xl font-bold text-gray-800 mt-1">{stat.value.toLocaleString()}</p>
                </div>
                <div className={`p-3 rounded-full ${stat.color}`}>
                  <stat.icon className="w-6 h-6 text-white" />
                </div>
              </div>
            </button>
          ) : stat.link ? (
            <Link key={index} to={stat.link} className="bg-white rounded-lg shadow p-5 hover:shadow-md transition-shadow cursor-pointer">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-500">{stat.title}</p>
                  <p className="text-2xl font-bold text-gray-800 mt-1">{stat.value.toLocaleString()}</p>
                </div>
                <div className={`p-3 rounded-full ${stat.color}`}>
                  <stat.icon className="w-6 h-6 text-white" />
                </div>
              </div>
            </Link>
          ) : (
            <div key={index} className="bg-white rounded-lg shadow p-5">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-500">{stat.title}</p>
                  <p className="text-2xl font-bold text-gray-800 mt-1">{stat.value.toLocaleString()}</p>
                </div>
                <div className={`p-3 rounded-full ${stat.color}`}>
                  <stat.icon className="w-6 h-6 text-white" />
                </div>
              </div>
            </div>
          )
        ))}
      </div>

      {/* Reports Section with Tabs */}
      <div className="bg-white rounded-lg shadow">
        <div className="border-b border-gray-200">
          <nav className="flex -mb-px">
            <button
              onClick={() => setActiveTab('pending')}
              className={`py-4 px-6 text-center border-b-2 font-medium text-sm ${
                activeTab === 'pending'
                  ? 'border-indigo-500 text-indigo-600'
                  : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
              }`}
            >
              <div className="flex items-center gap-2">
                <Clock className="w-4 h-4" />
                Pending Requests
                <span className="ml-2 bg-yellow-100 text-yellow-800 py-0.5 px-2 rounded-full text-xs">
                  {stats.pendingReports}
                </span>
              </div>
            </button>
            <button
              onClick={() => setActiveTab('approved')}
              className={`py-4 px-6 text-center border-b-2 font-medium text-sm ${
                activeTab === 'approved'
                  ? 'border-green-500 text-green-600'
                  : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
              }`}
            >
              <div className="flex items-center gap-2">
                <CheckCircle className="w-4 h-4" />
                Approved Requests
                <span className="ml-2 bg-green-100 text-green-800 py-0.5 px-2 rounded-full text-xs">
                  {stats.approvedReports}
                </span>
              </div>
            </button>
            <button
              onClick={() => setActiveTab('rejected')}
              className={`py-4 px-6 text-center border-b-2 font-medium text-sm ${
                activeTab === 'rejected'
                  ? 'border-red-500 text-red-600'
                  : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
              }`}
            >
              <div className="flex items-center gap-2">
                <XCircle className="w-4 h-4" />
                Rejected Requests
                <span className="ml-2 bg-red-100 text-red-800 py-0.5 px-2 rounded-full text-xs">
                  {stats.rejectedReports}
                </span>
              </div>
            </button>
          </nav>
        </div>

        {/* Reports Table */}
        <div className="p-6">
          {reportsLoading ? (
            <div className="flex items-center justify-center py-8">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-indigo-600"></div>
            </div>
          ) : reports.length === 0 ? (
            <div className="text-center py-8">
              <FileIcon className="w-12 h-12 text-gray-400 mx-auto mb-3" />
              <p className="text-gray-500">No {activeTab} reports found</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-gray-200">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Title
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Description
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Recipients
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Status
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Date
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Actions
                    </th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {reports.map((report) => (
                    <tr key={report._id} className="hover:bg-gray-50">
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-sm font-medium text-gray-900">{report.title}</div>
                      </td>
                      <td className="px-6 py-4">
                        <div className="text-sm text-gray-500 max-w-xs truncate">
                          {report.description}
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="flex gap-2">
                          {report.studentIds && report.studentIds.length > 0 && (
                            <span className="inline-flex items-center px-2 py-1 bg-blue-100 text-blue-800 text-xs rounded-full">
                              {report.studentIds.length} Students
                            </span>
                          )}
                          {report.teacherIds && report.teacherIds.length > 0 && (
                            <span className="inline-flex items-center px-2 py-1 bg-green-100 text-green-800 text-xs rounded-full">
                              {report.teacherIds.length} Teachers
                            </span>
                          )}
                          {report.parentIds && report.parentIds.length > 0 && (
                            <span className="inline-flex items-center px-2 py-1 bg-purple-100 text-purple-800 text-xs rounded-full">
                              {report.parentIds.length} Parents
                            </span>
                          )}
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span className={`inline-flex items-center px-2 py-1 text-xs font-medium rounded-full ${
                          report.status === 'PENDING' || report.status === 'SENT_TO_TEACHER'
                            ? 'bg-yellow-100 text-yellow-800'
                            : report.status === 'APPROVED'
                            ? 'bg-green-100 text-green-800'
                            : 'bg-red-100 text-red-800'
                        }`}>
                          {report.status === 'SENT_TO_TEACHER' ? 'PENDING' : report.status}
                        </span>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-sm text-gray-500">
                          {new Date(report.createdAt).toLocaleDateString()}
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="flex items-center gap-2">
                          <button
                            onClick={() => handleViewReport(report)}
                            className="p-1 text-indigo-600 hover:text-indigo-900"
                            title="View Details"
                          >
                            <Eye className="w-4 h-4" />
                          </button>
                          {report.status === 'REJECTED' && (
                            <button
                              onClick={() => handleResendReport(report)}
                              className="p-1 text-blue-600 hover:text-blue-900"
                              title="Edit & Resend"
                            >
                              <Edit className="w-4 h-4" />
                            </button>
                          )}
                          <button
                            onClick={() => handleDeleteReport(report._id)}
                            className="p-1 text-red-600 hover:text-red-900"
                            title="Delete"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>

      {/* Quick Actions */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <Link to="/admin/questions" className="bg-white rounded-lg shadow p-5 hover:shadow-md transition-shadow cursor-pointer">
          <h3 className="font-semibold text-gray-800">Manage Questions</h3>
          <p className="text-sm text-gray-500 mt-1">Add, edit, or bulk upload questions</p>
        </Link>
        <Link to="/admin/tests" className="bg-white rounded-lg shadow p-5 hover:shadow-md transition-shadow cursor-pointer">
          <h3 className="font-semibold text-gray-800">Create Test</h3>
          <p className="text-sm text-gray-500 mt-1">Configure test templates and schedules</p>
        </Link>
        <Link to="/admin/users" className="bg-white rounded-lg shadow p-5 hover:shadow-md transition-shadow cursor-pointer">
          <h3 className="font-semibold text-gray-800">Manage Users</h3>
          <p className="text-sm text-gray-500 mt-1">View and manage teachers and students</p>
        </Link>
        <Link to="/admin/careers" className="bg-white rounded-lg shadow p-5 hover:shadow-md transition-shadow cursor-pointer">
          <h3 className="font-semibold text-gray-800">Career Reports</h3>
          <p className="text-sm text-gray-500 mt-1">Manage career descriptions</p>
        </Link>
      </div>

      {/* Report Details Modal */}
      {showModal && selectedReport && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg shadow-xl max-w-2xl w-full mx-4 max-h-[90vh] overflow-y-auto">
            <div className="p-6">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-xl font-bold text-gray-800">Report Details</h2>
                <button
                  onClick={() => setShowModal(false)}
                  className="text-gray-400 hover:text-gray-600"
                >
                  <XCircle className="w-6 h-6" />
                </button>
              </div>
              
              <div className="space-y-4">
                <div>
                  <label className="text-sm font-medium text-gray-500">Title</label>
                  <p className="text-gray-900">{selectedReport.title}</p>
                </div>
                
                <div>
                  <label className="text-sm font-medium text-gray-500">Description</label>
                  <p className="text-gray-900">{selectedReport.description}</p>
                </div>

                <div>
                  <label className="text-sm font-medium text-gray-500">Status</label>
                  <p className="mt-1">
                    <span className={`inline-flex items-center px-2 py-1 text-xs font-medium rounded-full ${
                      selectedReport.status === 'PENDING' || selectedReport.status === 'SENT_TO_TEACHER'
                        ? 'bg-yellow-100 text-yellow-800'
                        : selectedReport.status === 'APPROVED'
                        ? 'bg-green-100 text-green-800'
                        : 'bg-red-100 text-red-800'
                    }`}>
                      {selectedReport.status === 'SENT_TO_TEACHER' ? 'PENDING' : selectedReport.status}
                    </span>
                  </p>
                </div>

                {selectedReport.feedback && (
                  <div>
                    <label className="text-sm font-medium text-gray-500">Teacher Feedback</label>
                    <p className="text-gray-900">{selectedReport.feedback}</p>
                  </div>
                )}

                {selectedReport.rejectionReason && (
                  <div>
                    <label className="text-sm font-medium text-gray-500">Rejection Reason</label>
                    <p className="text-red-600">{selectedReport.rejectionReason}</p>
                  </div>
                )}

                <div>
                  <label className="text-sm font-medium text-gray-500">Recipients</label>
                  <div className="mt-2 space-y-2">
                    {selectedReport.studentIds && selectedReport.studentIds.length > 0 && (
                      <div>
                        <p className="text-sm font-medium text-gray-700">Students:</p>
                        <div className="flex flex-wrap gap-1 mt-1">
                          {selectedReport.studentIds.map((student) => (
                            <span key={student._id} className="inline-flex items-center px-2 py-1 bg-blue-100 text-blue-800 text-xs rounded-full">
                              {student.firstName} {student.lastName} ({student.grade})
                            </span>
                          ))}
                        </div>
                      </div>
                    )}
                    {selectedReport.teacherIds && selectedReport.teacherIds.length > 0 && (
                      <div>
                        <p className="text-sm font-medium text-gray-700">Teachers:</p>
                        <div className="flex flex-wrap gap-1 mt-1">
                          {selectedReport.teacherIds.map((teacher) => (
                            <span key={teacher._id} className="inline-flex items-center px-2 py-1 bg-green-100 text-green-800 text-xs rounded-full">
                              {teacher.firstName} {teacher.lastName}
                            </span>
                          ))}
                        </div>
                      </div>
                    )}
                    {selectedReport.parentIds && selectedReport.parentIds.length > 0 && (
                      <div>
                        <p className="text-sm font-medium text-gray-700">Parents:</p>
                        <div className="flex flex-wrap gap-1 mt-1">
                          {selectedReport.parentIds.map((parent) => (
                            <span key={parent._id} className="inline-flex items-center px-2 py-1 bg-purple-100 text-purple-800 text-xs rounded-full">
                              {parent.firstName} {parent.lastName}
                            </span>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                </div>

                <div>
                  <label className="text-sm font-medium text-gray-500">Created Date</label>
                  <p className="text-gray-900">{new Date(selectedReport.createdAt).toLocaleString()}</p>
                </div>

                {selectedReport.pdfUrl && (
                  <div>
                    <label className="text-sm font-medium text-gray-500">Attachment</label>
                    <a 
                      href={`http://localhost:5000${selectedReport.pdfUrl}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="mt-1 flex items-center gap-2 text-indigo-600 hover:text-indigo-900"
                    >
                      <FileIcon className="w-4 h-4" />
                      View PDF
                    </a>
                  </div>
                )}
              </div>

              <div className="mt-6 flex justify-end gap-3">
                {selectedReport.status === 'REJECTED' && (
                  <button
                    onClick={() => {
                      setShowModal(false);
                      handleResendReport(selectedReport);
                    }}
                    className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
                  >
                    <Edit className="w-4 h-4" />
                    Edit & Resend
                  </button>
                )}
                <button
                  onClick={() => setShowModal(false)}
                  className="px-4 py-2 bg-gray-200 text-gray-800 rounded-lg hover:bg-gray-300"
                >
                  Close
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminDashboard;
