import { useState, useEffect } from 'react';
import { BookOpen, FileText, TrendingUp, Award, Calendar, Eye } from 'lucide-react';
import { reportApi } from '../../services/adminApi';

interface Report {
  _id: string;
  title: string;
  description: string;
  pdfUrl?: string;
  teacherId?: { firstName: string; lastName: string };
  teacherIds?: { firstName: string; lastName: string }[];
  feedback?: string;
  sentToStudentAt?: string;
}

const StudentDashboard = () => {
  const [reports, setReports] = useState<Report[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchReports();
  }, []);

  const fetchReports = async () => {
    try {
      const response = await reportApi.getStudentReports();
      setReports(response.data.reports || []);
    } catch (error) {
      console.error('Error:', error);
    } finally {
      setLoading(false);
    }
  };

  const subjects = [
    { name: 'Mathematics', progress: 75 },
    { name: 'Physics', progress: 60 },
    { name: 'Chemistry', progress: 80 },
    { name: 'English', progress: 70 },
  ];

  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-gray-800">Student Dashboard</h1>
        <div className="flex items-center gap-2 text-sm text-gray-600">
          <Calendar className="w-4 h-4" />
          <span>Grade: 10-A</span>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="bg-white rounded-lg shadow p-5">
          <div className="flex items-center justify-between">
            <div><p className="text-sm text-gray-500">Subjects</p><p className="text-2xl font-bold text-gray-800 mt-1">4</p></div>
            <div className="p-3 rounded-full bg-blue-500"><BookOpen className="w-6 h-6 text-white" /></div>
          </div>
        </div>
        <div className="bg-white rounded-lg shadow p-5">
          <div className="flex items-center justify-between">
            <div><p className="text-sm text-gray-500">Tests</p><p className="text-2xl font-bold text-gray-800 mt-1">12</p></div>
            <div className="p-3 rounded-full bg-green-500"><FileText className="w-6 h-6 text-white" /></div>
          </div>
        </div>
        <div className="bg-white rounded-lg shadow p-5">
          <div className="flex items-center justify-between">
            <div><p className="text-sm text-gray-500">Avg Score</p><p className="text-2xl font-bold text-gray-800 mt-1">82%</p></div>
            <div className="p-3 rounded-full bg-purple-500"><TrendingUp className="w-6 h-6 text-white" /></div>
          </div>
        </div>
        <div className="bg-white rounded-lg shadow p-5">
          <div className="flex items-center justify-between">
            <div><p className="text-sm text-gray-500">Reports</p><p className="text-2xl font-bold text-gray-800 mt-1">{reports.length}</p></div>
            <div className="p-3 rounded-full bg-orange-500"><Award className="w-6 h-6 text-white" /></div>
          </div>
        </div>
      </div>

      <div className="bg-white rounded-lg shadow">
        <div className="p-5 border-b"><h2 className="text-lg font-semibold text-gray-800">My Subjects</h2></div>
        <div className="p-5 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          {subjects.map((subject, idx) => (
            <div key={idx} className="p-4 bg-gray-50 rounded-lg">
              <h3 className="font-semibold text-gray-800">{subject.name}</h3>
              <div className="mt-3">
                <div className="w-full bg-gray-200 rounded-full h-2">
                  <div className="bg-indigo-600 h-2 rounded-full" style={{ width: `${subject.progress}%` }}></div>
                </div>
                <p className="text-sm text-gray-500 mt-1">{subject.progress}% complete</p>
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="bg-white rounded-lg shadow">
        <div className="p-5 border-b flex items-center justify-between">
          <h2 className="text-lg font-semibold text-gray-800">Assessment Reports</h2>
          <span className="bg-green-100 text-green-800 text-sm px-3 py-1 rounded-full">{reports.length} Reports</span>
        </div>
        <div className="p-5">
          {loading ? (
            <div className="flex justify-center py-8"><div className="animate-spin rounded-full h-8 w-8 border-b-2 border-indigo-600"></div></div>
          ) : reports.length === 0 ? (
            <div className="text-center py-8"><Award className="w-12 h-12 text-gray-300 mx-auto" /><p className="text-gray-500 mt-2">No approved reports yet</p></div>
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
                          <strong>Feedback:</strong> {report.feedback}
                        </div>
                      )}
                      <div className="mt-2 flex items-center gap-4">
                        <p className="text-xs text-gray-500">
                          From: {report.teacherId ? `${report.teacherId.firstName} ${report.teacherId.lastName}` : report.teacherIds?.[0] ? `${report.teacherIds[0].firstName} ${report.teacherIds[0].lastName}` : 'Admin'}
                        </p>
                        {report.sentToStudentAt && (
                          <p className="text-xs text-gray-500">
                            Received: {new Date(report.sentToStudentAt).toLocaleDateString()}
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
    </div>
  );
};

export default StudentDashboard;
