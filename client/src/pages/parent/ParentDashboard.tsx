import { User, BookOpen, MessageSquare, Calendar, TrendingUp, Bell, FileText, Eye } from 'lucide-react';
import { reportApi } from '../../services/adminApi';
import { useState, useEffect } from 'react';

interface Report {
  _id: string;
  title: string;
  description: string;
  pdfUrl?: string;
  studentId?: { firstName: string; lastName: string; grade: number };
  teacherId?: { firstName: string; lastName: string };
  teacherIds?: { firstName: string; lastName: string }[];
  feedback?: string;
  sentToParentAt?: string;
}

const ParentDashboard = () => {
  const [reports, setReports] = useState<Report[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchReports();
  }, []);

  const fetchReports = async () => {
    try {
      const response = await reportApi.getParentReports();
      setReports(response.data.reports || []);
    } catch (error) {
      console.error('Error fetching reports:', error);
    } finally {
      setLoading(false);
    }
  };

  const childInfo = {
    name: 'Raj Patel',
    grade: 'Class 10-A',
    rollNo: 'R2024-0156',
  };

  const childProgress = [
    { subject: 'Mathematics', score: 85, trend: 'up' },
    { subject: 'Physics', score: 78, trend: 'stable' },
    { subject: 'Chemistry', score: 92, trend: 'up' },
    { subject: 'English', score: 75, trend: 'down' },
  ];

  const recentAssessments = [
    { id: 1, title: 'Mathematics Mid-Term', date: '2024-01-15', status: 'completed', score: 85 },
    { id: 2, title: 'Physics Quiz', date: '2024-01-18', status: 'upcoming' },
  ];

  const messages = [
    { id: 1, from: 'Mr. Sharma (Math)', subject: 'Excellent progress in Algebra', date: '2024-01-12', unread: true },
    { id: 2, from: 'Ms. Patel (Physics)', subject: 'Attendance update', date: '2024-01-10', unread: false },
  ];

  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-gray-800">Parent Dashboard</h1>
        <button className="flex items-center gap-2 text-indigo-600 hover:text-indigo-800">
          <Bell className="w-5 h-5" />
          <span>Notifications</span>
        </button>
      </div>

      {/* Child Info Card */}
      <div className="bg-white rounded-lg shadow p-5">
        <div className="flex items-center gap-4">
          <div className="p-3 rounded-full bg-indigo-100">
            <User className="w-8 h-8 text-indigo-600" />
          </div>
          <div>
            <h2 className="text-lg font-semibold text-gray-800">{childInfo.name}</h2>
            <p className="text-sm text-gray-500">{childInfo.grade} | Roll No: {childInfo.rollNo}</p>
          </div>
        </div>
      </div>

      {/* Quick Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="bg-white rounded-lg shadow p-5">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-500">Overall Score</p>
              <p className="text-2xl font-bold text-gray-800 mt-1">82%</p>
            </div>
            <div className="p-3 rounded-full bg-green-500">
              <TrendingUp className="w-6 h-6 text-white" />
            </div>
          </div>
        </div>
        <div className="bg-white rounded-lg shadow p-5">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-500">Tests Completed</p>
              <p className="text-2xl font-bold text-gray-800 mt-1">15</p>
            </div>
            <div className="p-3 rounded-full bg-blue-500">
              <BookOpen className="w-6 h-6 text-white" />
            </div>
          </div>
        </div>
        <div className="bg-white rounded-lg shadow p-5">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-500">Unread Messages</p>
              <p className="text-2xl font-bold text-gray-800 mt-1">1</p>
            </div>
            <div className="p-3 rounded-full bg-orange-500">
              <MessageSquare className="w-6 h-6 text-white" />
            </div>
          </div>
        </div>
        <div className="bg-white rounded-lg shadow p-5">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-500">Reports</p>
              <p className="text-2xl font-bold text-gray-800 mt-1">{reports.length}</p>
            </div>
            <div className="p-3 rounded-full bg-purple-500">
              <FileText className="w-6 h-6 text-white" />
            </div>
          </div>
        </div>
      </div>

      {/* Child's Progress */}
      <div className="bg-white rounded-lg shadow">
        <div className="p-5 border-b">
          <h2 className="text-lg font-semibold text-gray-800">Child's Progress</h2>
        </div>
        <div className="p-5">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            {childProgress.map((subject, index) => (
              <div key={index} className="p-4 bg-gray-50 rounded-lg">
                <h3 className="font-semibold text-gray-800">{subject.subject}</h3>
                <div className="mt-2 flex items-center justify-between">
                  <span className="text-2xl font-bold text-gray-800">{subject.score}%</span>
                  <span
                    className={`text-sm ${
                      subject.trend === 'up'
                        ? 'text-green-600'
                        : subject.trend === 'down'
                        ? 'text-red-600'
                        : 'text-gray-600'
                    }`}
                  >
                    {subject.trend === 'up' ? '↑' : subject.trend === 'down' ? '↓' : '→'}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Assessment Reports */}
      <div className="bg-white rounded-lg shadow">
        <div className="p-5 border-b flex items-center justify-between">
          <h2 className="text-lg font-semibold text-gray-800">Child's Assessment Reports</h2>
          <span className="bg-green-100 text-green-800 text-sm px-3 py-1 rounded-full">{reports.length} Reports</span>
        </div>
        <div className="p-5">
          {loading ? (
            <div className="flex justify-center py-8"><div className="animate-spin rounded-full h-8 w-8 border-b-2 border-indigo-600"></div></div>
          ) : reports.length === 0 ? (
            <div className="text-center py-8"><FileText className="w-12 h-12 text-gray-300 mx-auto" /><p className="text-gray-500 mt-2">No approved reports yet</p></div>
          ) : (
            <div className="space-y-3">
              {reports.map((report) => (
                <div key={report._id} className="border rounded-lg p-4 bg-green-50 hover:shadow-md transition-shadow">
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <div className="flex items-center gap-2">
                        <h3 className="font-semibold text-gray-800">{report.title}</h3>
                        {report.pdfUrl && (
                          <span className="bg-red-100 text-red-800 text-xs px-2 py-1 rounded flex items-center gap-1">
                            <FileText className="w-3 h-3" /> PDF
                          </span>
                        )}
                      </div>
                      <p className="text-sm text-gray-600 mt-1">{report.description}</p>
                      {report.feedback && (
                        <div className="mt-2 p-2 bg-white rounded text-sm text-indigo-600">
                          <strong>Teacher Feedback:</strong> {report.feedback}
                        </div>
                      )}
                      <div className="mt-2 flex items-center gap-4">
                        <p className="text-xs text-gray-500">
                          From: {report.teacherId ? `${report.teacherId.firstName} ${report.teacherId.lastName}` : report.teacherIds?.[0] ? `${report.teacherIds[0].firstName} ${report.teacherIds[0].lastName}` : 'Admin'}
                        </p>
                        {report.sentToParentAt && (
                          <p className="text-xs text-gray-500">
                            Received: {new Date(report.sentToParentAt).toLocaleDateString()}
                          </p>
                        )}
                      </div>
                    </div>
                    <div className="flex gap-2 ml-4">
                      {report.pdfUrl && (
                        <a 
                          href={`http://localhost:5000${report.pdfUrl}`} 
                          target="_blank" 
                          rel="noopener noreferrer"
                          className="p-2 text-gray-600 hover:text-indigo-600 hover:bg-indigo-50 rounded-lg"
                          title="View PDF"
                        >
                          <Eye className="w-5 h-5" />
                        </a>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Recent Assessments */}
      <div className="bg-white rounded-lg shadow">
        <div className="p-5 border-b">
          <h2 className="text-lg font-semibold text-gray-800">Recent Assessments</h2>
        </div>
        <div className="p-5">
          <div className="space-y-3">
            {recentAssessments.map((assessment) => (
              <div key={assessment.id} className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
                <div>
                  <h3 className="font-semibold text-gray-800">{assessment.title}</h3>
                  <div className="flex items-center gap-4 mt-1 text-sm text-gray-600">
                    <span className="flex items-center gap-1">
                      <Calendar className="w-4 h-4" />
                      {assessment.date}
                    </span>
                  </div>
                </div>
                <div className="flex items-center gap-4">
                  <span
                    className={`px-3 py-1 rounded-full text-sm ${
                      assessment.status === 'completed'
                        ? 'bg-green-100 text-green-800'
                        : 'bg-yellow-100 text-yellow-800'
                    }`}
                  >
                    {assessment.status}
                  </span>
                  {assessment.score && (
                    <span className="font-semibold text-gray-800">{assessment.score}%</span>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Message Teacher */}
      <div className="bg-white rounded-lg shadow">
        <div className="p-5 border-b flex items-center justify-between">
          <h2 className="text-lg font-semibold text-gray-800">Message Teacher</h2>
          <button className="text-indigo-600 hover:text-indigo-800 text-sm">View All</button>
        </div>
        <div className="p-5">
          <div className="space-y-3">
            {messages.map((message) => (
              <div
                key={message.id}
                className={`p-4 rounded-lg cursor-pointer hover:bg-gray-50 ${
                  message.unread ? 'bg-indigo-50 border-l-4 border-indigo-600' : 'bg-gray-50'
                }`}
              >
                <div className="flex items-center justify-between">
                  <div>
                    <h3 className="font-semibold text-gray-800">{message.from}</h3>
                    <p className="text-sm text-gray-600">{message.subject}</p>
                  </div>
                  <div className="text-right">
                    <p className="text-sm text-gray-500">{message.date}</p>
                    {message.unread && (
                      <span className="inline-block w-2 h-2 bg-indigo-600 rounded-full mt-1"></span>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
          <button className="w-full mt-4 bg-indigo-600 text-white py-2 rounded-lg hover:bg-indigo-700">
            New Message
          </button>
        </div>
      </div>
    </div>
  );
};

export default ParentDashboard;
