import { useState, useEffect } from 'react';
import { BookOpen, Users, FilePlus, Clock, TrendingUp, CheckCircle, XCircle, FileText, Eye, X, Send } from 'lucide-react';
import { reportApi } from '../../services/adminApi';

interface Report {
  _id: string;
  title: string;
  description: string;
  pdfUrl?: string;
  studentId?: { _id: string; firstName: string; lastName: string; grade: number };
  studentIds?: { _id: string; firstName: string; lastName: string; grade: number }[];
  teacherId?: { _id: string; firstName: string; lastName: string };
  teacherIds?: { _id: string; firstName: string; lastName: string }[];
  parentIds?: { _id: string; firstName: string; lastName: string }[];
  approvedBy?: { _id: string; firstName: string; lastName: string };
  status: 'PENDING' | 'APPROVED' | 'REJECTED' | 'SENT_TO_TEACHER' | 'SENT_TO_RECIPIENTS';
  feedback?: string;
  rejectionReason?: string;
  sentToStudentAt?: string;
  sentToParentAt?: string;
  createdAt: string;
}

const TeacherDashboard = () => {
  const [reports, setReports] = useState<Report[]>([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState<Report | null>(null);
  const [showRejectModal, setShowRejectModal] = useState<Report | null>(null);
  const [feedback, setFeedback] = useState('');
  const [rejectionReason, setRejectionReason] = useState('');

  useEffect(() => {
    fetchReports();
  }, []);

  const fetchReports = async () => {
    try {
      const response = await reportApi.getTeacherReports();
      setReports(response.data.reports || []);
    } catch (error) {
      console.error('Error:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleApprove = async (id: string) => {
    try {
      // This will approve AND send to ALL recipients automatically
      await reportApi.teacherAction(id, { status: 'APPROVED', feedback });
      setShowModal(null);
      setFeedback('');
      fetchReports();
    } catch (error) {
      console.error('Error:', error);
    }
  };

  const handleReject = async (id: string) => {
    try {
      await reportApi.teacherAction(id, { status: 'REJECTED', feedback, rejectionReason });
      setShowRejectModal(null);
      setFeedback('');
      setRejectionReason('');
      fetchReports();
    } catch (error) {
      console.error('Error:', error);
    }
  };

  // Reports that need teacher action (PENDING or SENT_TO_TEACHER)
  const pendingReports = reports.filter(r => r.status === 'PENDING' || r.status === 'SENT_TO_TEACHER');
  // Reports that have been sent to recipients (approved)
  const sentToRecipientsReports = reports.filter(r => r.status === 'SENT_TO_RECIPIENTS');
  // Rejected reports
  const rejectedReports = reports.filter(r => r.status === 'REJECTED');

  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-gray-800">Teacher Dashboard</h1>
        <button className="bg-indigo-600 text-white px-4 py-2 rounded-lg hover:bg-indigo-700 flex items-center gap-2">
          <FilePlus className="w-5 h-5" />Create Test
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="bg-white rounded-lg shadow p-5">
          <div className="flex items-center justify-between">
            <div><p className="text-sm text-gray-500">Classes</p><p className="text-2xl font-bold text-gray-800 mt-1">3</p></div>
            <div className="p-3 rounded-full bg-blue-500"><Users className="w-6 h-6 text-white" /></div>
          </div>
        </div>
        <div className="bg-white rounded-lg shadow p-5">
          <div className="flex items-center justify-between">
            <div><p className="text-sm text-gray-500">Students</p><p className="text-2xl font-bold text-gray-800 mt-1">95</p></div>
            <div className="p-3 rounded-full bg-green-500"><BookOpen className="w-6 h-6 text-white" /></div>
          </div>
        </div>
        <div className="bg-white rounded-lg shadow p-5">
          <div className="flex items-center justify-between">
            <div><p className="text-sm text-gray-500">Pending Review</p><p className="text-2xl font-bold text-yellow-600 mt-1">{pendingReports.length}</p></div>
            <div className="p-3 rounded-full bg-yellow-500"><Clock className="w-6 h-6 text-white" /></div>
          </div>
        </div>
        <div className="bg-white rounded-lg shadow p-5">
          <div className="flex items-center justify-between">
            <div><p className="text-sm text-gray-500">Avg Score</p><p className="text-2xl font-bold text-gray-800 mt-1">80%</p></div>
            <div className="p-3 rounded-full bg-purple-500"><TrendingUp className="w-6 h-6 text-white" /></div>
          </div>
        </div>
      </div>

      {/* Pending Reports Section */}
      <div className="bg-white rounded-lg shadow">
        <div className="p-5 border-b flex items-center justify-between">
          <h2 className="text-lg font-semibold text-gray-800">Reports Pending Review</h2>
          <span className="bg-yellow-100 text-yellow-800 text-sm px-3 py-1 rounded-full">{pendingReports.length}</span>
        </div>
        <div className="p-5">
          {loading ? (
            <div className="flex justify-center py-8"><div className="animate-spin rounded-full h-8 w-8 border-b-2 border-indigo-600"></div></div>
          ) : pendingReports.length === 0 ? (
            <div className="text-center py-8"><CheckCircle className="w-12 h-12 text-green-500 mx-auto" /><p className="text-gray-500 mt-2">No pending reports to review</p></div>
          ) : (
            <div className="space-y-4">
              {pendingReports.map((report) => (
                <div key={report._id} className="border rounded-lg p-4 hover:shadow-md transition-shadow">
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
                      <div className="mt-2">
                        {report.studentIds && report.studentIds.length > 0 && (
                          <p className="text-sm text-gray-500">📚 {report.studentIds.length} students selected</p>
                        )}
                        {report.parentIds && report.parentIds.length > 0 && (
                          <p className="text-sm text-gray-500">👨‍👩‍👧 {report.parentIds.length} parents selected</p>
                        )}
                      </div>
                      {report.rejectionReason && (
                        <div className="mt-2 p-2 bg-red-50 rounded text-sm text-red-600">
                          <strong>Rejection Reason:</strong> {report.rejectionReason}
                        </div>
                      )}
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
                      <button 
                        onClick={() => setShowModal(report)} 
                        className="bg-indigo-600 text-white px-4 py-2 rounded-lg hover:bg-indigo-700"
                      >
                        Review
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Sent to Recipients Section (Approved & Sent) */}
      {sentToRecipientsReports.length > 0 && (
        <div className="bg-white rounded-lg shadow">
          <div className="p-5 border-b flex items-center justify-between">
            <h2 className="text-lg font-semibold text-gray-800">Approved & Sent to Recipients</h2>
            <span className="bg-green-100 text-green-800 text-sm px-3 py-1 rounded-full">{sentToRecipientsReports.length}</span>
          </div>
          <div className="p-5">
            <div className="space-y-4">
              {sentToRecipientsReports.map((report) => (
                <div key={report._id} className="border border-green-200 rounded-lg p-4 bg-green-50">
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <div className="flex items-center gap-2">
                        <h3 className="font-semibold text-gray-800">{report.title}</h3>
                        <span className="bg-green-100 text-green-800 text-xs px-2 py-1 rounded flex items-center gap-1">
                          <CheckCircle className="w-3 h-3" /> Sent
                        </span>
                        {report.pdfUrl && (
                          <span className="bg-red-100 text-red-800 text-xs px-2 py-1 rounded flex items-center gap-1">
                            <FileText className="w-3 h-3" /> PDF
                          </span>
                        )}
                      </div>
                      <p className="text-sm text-gray-600 mt-1">{report.description}</p>
                      <div className="mt-2 flex items-center gap-4 text-sm text-gray-500">
                        {report.studentIds && report.studentIds.length > 0 && (
                          <span>📚 {report.studentIds.length} students</span>
                        )}
                        {report.parentIds && report.parentIds.length > 0 && (
                          <span>👨‍👩‍👧 {report.parentIds.length} parents</span>
                        )}
                        {report.approvedBy && (
                          <span className="text-green-600">✓ Approved by {report.approvedBy.firstName} {report.approvedBy.lastName}</span>
                        )}
                      </div>
                      {report.feedback && (
                        <div className="mt-2 p-2 bg-white rounded text-sm text-blue-600">
                          <strong>Feedback:</strong> {report.feedback}
                        </div>
                      )}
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
          </div>
        </div>
      )}

      {/* Rejected Reports Section */}
      {rejectedReports.length > 0 && (
        <div className="bg-white rounded-lg shadow">
          <div className="p-5 border-b flex items-center justify-between">
            <h2 className="text-lg font-semibold text-gray-800">Rejected Reports</h2>
            <span className="bg-red-100 text-red-800 text-sm px-3 py-1 rounded-full">{rejectedReports.length}</span>
          </div>
          <div className="p-5">
            <div className="space-y-4">
              {rejectedReports.map((report) => (
                <div key={report._id} className="border border-red-200 rounded-lg p-4 bg-red-50">
                  <div className="flex items-start justify-between">
                    <div>
                      <div className="flex items-center gap-2">
                        <h3 className="font-semibold text-gray-800">{report.title}</h3>
                        <span className="bg-red-100 text-red-800 text-xs px-2 py-1 rounded flex items-center gap-1">
                          <XCircle className="w-3 h-3" /> Rejected
                        </span>
                      </div>
                      <p className="text-sm text-gray-600 mt-1">{report.description}</p>
                      {report.rejectionReason && (
                        <div className="mt-2 p-2 bg-white rounded text-sm text-red-600">
                          <strong>Reason:</strong> {report.rejectionReason}
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Review Modal (Approve) */}
      {showModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg shadow-xl p-6 w-full max-w-lg max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-xl font-semibold text-gray-800">Review Report</h2>
              <button onClick={() => setShowModal(null)} className="text-gray-500 hover:text-gray-700">
                <X className="w-6 h-6" />
              </button>
            </div>
            
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Title</label>
                <p className="text-gray-800">{showModal.title}</p>
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Description</label>
                <p className="text-gray-600">{showModal.description}</p>
              </div>

              {showModal.pdfUrl && (
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Attached PDF</label>
                  <a 
                    href={`http://localhost:5000${showModal.pdfUrl}`} 
                    target="_blank" 
                    rel="noopener noreferrer"
                    className="flex items-center gap-2 text-indigo-600 hover:text-indigo-800"
                  >
                    <FileText className="w-5 h-5" /> View PDF Document
                  </a>
                </div>
              )}

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Recipients</label>
                {showModal.studentIds && showModal.studentIds.length > 0 && (
                  <div className="mb-2">
                    <p className="text-sm font-medium text-gray-600">Students ({showModal.studentIds.length}):</p>
                    <div className="max-h-24 overflow-y-auto border rounded p-2">
                      {showModal.studentIds.map(s => (
                        <p key={s._id} className="text-sm text-gray-600">• {s.firstName} {s.lastName} - Grade {s.grade}</p>
                      ))}
                    </div>
                  </div>
                )}
                {showModal.parentIds && showModal.parentIds.length > 0 && (
                  <div>
                    <p className="text-sm font-medium text-gray-600">Parents ({showModal.parentIds.length}):</p>
                    <div className="max-h-24 overflow-y-auto border rounded p-2">
                      {showModal.parentIds.map(p => (
                        <p key={p._id} className="text-sm text-gray-600">• {p.firstName} {p.lastName}</p>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              <div className="bg-yellow-50 p-3 rounded-lg">
                <p className="text-sm text-yellow-800">
                  <strong>Note:</strong> When you approve this report, it will automatically be sent to ALL selected students and parents.
                </p>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Feedback (Optional)</label>
                <textarea 
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg" 
                  rows={3} 
                  placeholder="Add feedback for the report..."
                  value={feedback} 
                  onChange={(e) => setFeedback(e.target.value)} 
                />
              </div>

              <div className="flex gap-3 pt-2">
                <button 
                  onClick={() => {
                    setShowModal(null);
                    setShowRejectModal(showModal);
                  }} 
                  className="flex-1 px-4 py-2 border border-red-300 text-red-600 rounded-lg hover:bg-red-50"
                >
                  Reject
                </button>
                <button 
                  onClick={() => handleApprove(showModal._id)} 
                  className="flex-1 px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 flex items-center justify-center gap-2"
                >
                  <Send className="w-4 h-4" /> Approve & Send
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Reject Modal */}
      {showRejectModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg shadow-xl p-6 w-full max-w-lg">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-xl font-semibold text-red-600">Reject Report</h2>
              <button onClick={() => setShowRejectModal(null)} className="text-gray-500 hover:text-gray-700">
                <X className="w-6 h-6" />
              </button>
            </div>
            
            <div className="space-y-4">
              <p className="text-gray-600">Are you sure you want to reject this report? Please provide a reason.</p>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Rejection Reason *</label>
                <textarea 
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg" 
                  rows={3} 
                  placeholder="Reason for rejection..."
                  value={rejectionReason} 
                  onChange={(e) => setRejectionReason(e.target.value)} 
                  required
                />
              </div>

              <div className="flex gap-3 pt-2">
                <button 
                  onClick={() => setShowRejectModal(null)} 
                  className="flex-1 px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50"
                >
                  Cancel
                </button>
                <button 
                  onClick={() => handleReject(showRejectModal._id)} 
                  disabled={!rejectionReason}
                  className="flex-1 px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 disabled:opacity-50"
                >
                  Reject Report
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default TeacherDashboard;
