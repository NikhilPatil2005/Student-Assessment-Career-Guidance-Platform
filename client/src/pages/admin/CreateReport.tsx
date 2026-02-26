import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { Upload, X, Check, Users, BookOpen, UserCheck, Send, Loader2 } from 'lucide-react';

interface User {
  _id: string;
  firstName: string;
  lastName: string;
  email: string;
  role: string;
  grade?: number;
}

const API_URL = 'http://localhost:5000/api';

const CreateReport = () => {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [pdfFile, setPdfFile] = useState<File | null>(null);
  const [pdfPreview, setPdfPreview] = useState<string | null>(null);
  
  // Recipients
  const [students, setStudents] = useState<User[]>([]);
  const [teachers, setTeachers] = useState<User[]>([]);
  const [parents, setParents] = useState<User[]>([]);
  
  const [selectedStudents, setSelectedStudents] = useState<string[]>([]);
  const [selectedTeachers, setSelectedTeachers] = useState<string[]>([]);
  const [selectedParents, setSelectedParents] = useState<string[]>([]);
  
  const [selectAllStudents, setSelectAllStudents] = useState(false);
  const [selectAllTeachers, setSelectAllTeachers] = useState(false);
  const [selectAllParents, setSelectAllParents] = useState(false);

  const getToken = () => localStorage.getItem('token');

  useEffect(() => {
    fetchUsers();
  }, []);

  const fetchUsers = async () => {
    setLoading(true);
    try {
      const token = getToken();
      
      // Fetch all students
      const studentsRes = await axios.get(`${API_URL}/users?role=STUDENT`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setStudents(studentsRes.data.users || []);
      
      // Fetch all teachers
      const teachersRes = await axios.get(`${API_URL}/users?role=TEACHER`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setTeachers(teachersRes.data.users || []);
      
      // Fetch all parents
      const parentsRes = await axios.get(`${API_URL}/users?role=PARENT`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setParents(parentsRes.data.users || []);
    } catch (error) {
      console.error('Error fetching users:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      if (file.type !== 'application/pdf') {
        alert('Please select a PDF file');
        return;
      }
      setPdfFile(file);
      setPdfPreview(URL.createObjectURL(file));
    }
  };

  const removePdf = () => {
    setPdfFile(null);
    if (pdfPreview) {
      URL.revokeObjectURL(pdfPreview);
      setPdfPreview(null);
    }
  };

  const toggleStudent = (id: string) => {
    setSelectedStudents(prev => 
      prev.includes(id) ? prev.filter(s => s !== id) : [...prev, id]
    );
  };

  const toggleTeacher = (id: string) => {
    setSelectedTeachers(prev => 
      prev.includes(id) ? prev.filter(t => t !== id) : [...prev, id]
    );
  };

  const toggleParent = (id: string) => {
    setSelectedParents(prev => 
      prev.includes(id) ? prev.filter(p => p !== id) : [...prev, id]
    );
  };

  const handleSelectAllStudents = () => {
    if (selectAllStudents) {
      setSelectedStudents([]);
    } else {
      setSelectedStudents(students.map(s => s._id));
    }
    setSelectAllStudents(!selectAllStudents);
  };

  const handleSelectAllTeachers = () => {
    if (selectAllTeachers) {
      setSelectedTeachers([]);
    } else {
      setSelectedTeachers(teachers.map(t => t._id));
    }
    setSelectAllTeachers(!selectAllTeachers);
  };

  const handleSelectAllParents = () => {
    if (selectAllParents) {
      setSelectedParents([]);
    } else {
      setSelectedParents(parents.map(p => p._id));
    }
    setSelectAllParents(!selectAllParents);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!title.trim()) {
      alert('Please enter a title');
      return;
    }

    if (!description.trim()) {
      alert('Please enter a description');
      return;
    }

    if (selectedStudents.length === 0 && selectedTeachers.length === 0 && selectedParents.length === 0) {
      alert('Please select at least one recipient');
      return;
    }

    setSubmitting(true);
    try {
      const token = getToken();
      const formData = new FormData();
      formData.append('title', title);
      formData.append('description', description);
      
      if (pdfFile) {
        formData.append('pdf', pdfFile);
      }

      // Handle "select all" and individual selections
      if (selectAllStudents) {
        formData.append('selectAllStudents', 'true');
      } else {
        selectedStudents.forEach(id => formData.append('studentIds', id));
      }

      if (selectAllTeachers) {
        formData.append('selectAllTeachers', 'true');
      } else {
        selectedTeachers.forEach(id => formData.append('teacherIds', id));
      }

      if (selectAllParents) {
        formData.append('selectAllParents', 'true');
      } else {
        selectedParents.forEach(id => formData.append('parentIds', id));
      }

      const response = await axios.post(`${API_URL}/reports/bulk`, formData, {
        headers: {
          Authorization: `Bearer ${token}`,
          'Content-Type': 'multipart/form-data',
        },
      });

      if (response.data.message) {
        alert(response.data.message);
        navigate('/admin');
      }
    } catch (error: any) {
      console.error('Error creating report:', error);
      alert(error.response?.data?.message || 'Failed to create report');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="p-6 flex items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin text-indigo-600" />
      </div>
    );
  }

  return (
    <div className="p-6 max-w-4xl mx-auto">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-800">Generate Notice</h1>
        <p className="text-gray-500 mt-1">Create and send notices to students, teachers, and parents</p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Basic Info */}
        <div className="bg-white rounded-lg shadow p-6 space-y-4">
          <h2 className="text-lg font-semibold text-gray-800">Notice Details</h2>
          
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Title <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
              placeholder="Enter notice title"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Description <span className="text-red-500">*</span>
            </label>
            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              rows={4}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
              placeholder="Enter notice description"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Attach PDF (Optional)
            </label>
            {!pdfFile ? (
              <div className="border-2 border-dashed border-gray-300 rounded-lg p-6 text-center hover:border-indigo-500 transition-colors">
                <input
                  type="file"
                  accept="application/pdf"
                  onChange={handleFileChange}
                  className="hidden"
                  id="pdf-upload"
                />
                <label htmlFor="pdf-upload" className="cursor-pointer">
                  <Upload className="w-8 h-8 text-gray-400 mx-auto mb-2" />
                  <p className="text-sm text-gray-500">Click to upload PDF</p>
                </label>
              </div>
            ) : (
              <div className="flex items-center gap-3 p-3 bg-gray-50 rounded-lg">
                <div className="flex-1">
                  <p className="text-sm font-medium text-gray-800">{pdfFile.name}</p>
                  <p className="text-xs text-gray-500">{(pdfFile.size / 1024).toFixed(1)} KB</p>
                </div>
                <button
                  type="button"
                  onClick={removePdf}
                  className="p-1 text-gray-400 hover:text-red-500"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            )}
          </div>
        </div>

        {/* Recipients Selection */}
        <div className="bg-white rounded-lg shadow p-6 space-y-4">
          <h2 className="text-lg font-semibold text-gray-800 flex items-center gap-2">
            <Users className="w-5 h-5" />
            Select Recipients <span className="text-red-500">*</span>
          </h2>
          <p className="text-sm text-gray-500">Select who should receive this notice. The notice will be sent to teachers first for approval.</p>

          {/* Teachers */}
          <div className="border rounded-lg p-4">
            <div className="flex items-center justify-between mb-3">
              <h3 className="font-medium text-gray-800 flex items-center gap-2">
                <UserCheck className="w-4 h-4 text-green-600" />
                Teachers ({teachers.length})
              </h3>
              <label className="flex items-center gap-2 text-sm text-gray-600 cursor-pointer">
                <input
                  type="checkbox"
                  checked={selectAllTeachers}
                  onChange={handleSelectAllTeachers}
                  className="rounded border-gray-300 text-indigo-600 focus:ring-indigo-500"
                />
                Select All
              </label>
            </div>
            <div className="max-h-40 overflow-y-auto grid grid-cols-2 gap-2">
              {teachers.map(teacher => (
                <label
                  key={teacher._id}
                  className={`flex items-center gap-2 p-2 rounded cursor-pointer ${
                    selectedTeachers.includes(teacher._id) ? 'bg-green-50 border border-green-300' : 'bg-gray-50 border border-gray-200'
                  }`}
                >
                  <input
                    type="checkbox"
                    checked={selectedTeachers.includes(teacher._id)}
                    onChange={() => toggleTeacher(teacher._id)}
                    className="rounded border-gray-300 text-green-600 focus:ring-green-500"
                  />
                  <span className="text-sm">
                    {teacher.firstName} {teacher.lastName}
                  </span>
                </label>
              ))}
              {teachers.length === 0 && (
                <p className="text-sm text-gray-500 col-span-2">No teachers found</p>
              )}
            </div>
          </div>

          {/* Students */}
          <div className="border rounded-lg p-4">
            <div className="flex items-center justify-between mb-3">
              <h3 className="font-medium text-gray-800 flex items-center gap-2">
                <BookOpen className="w-4 h-4 text-blue-600" />
                Students ({students.length})
              </h3>
              <label className="flex items-center gap-2 text-sm text-gray-600 cursor-pointer">
                <input
                  type="checkbox"
                  checked={selectAllStudents}
                  onChange={handleSelectAllStudents}
                  className="rounded border-gray-300 text-indigo-600 focus:ring-indigo-500"
                />
                Select All
              </label>
            </div>
            <div className="max-h-40 overflow-y-auto grid grid-cols-2 gap-2">
              {students.map(student => (
                <label
                  key={student._id}
                  className={`flex items-center gap-2 p-2 rounded cursor-pointer ${
                    selectedStudents.includes(student._id) ? 'bg-blue-50 border border-blue-300' : 'bg-gray-50 border border-gray-200'
                  }`}
                >
                  <input
                    type="checkbox"
                    checked={selectedStudents.includes(student._id)}
                    onChange={() => toggleStudent(student._id)}
                    className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                  />
                  <span className="text-sm">
                    {student.firstName} {student.lastName} {student.grade && `(${student.grade})`}
                  </span>
                </label>
              ))}
              {students.length === 0 && (
                <p className="text-sm text-gray-500 col-span-2">No students found</p>
              )}
            </div>
          </div>

          {/* Parents */}
          <div className="border rounded-lg p-4">
            <div className="flex items-center justify-between mb-3">
              <h3 className="font-medium text-gray-800 flex items-center gap-2">
                <Users className="w-4 h-4 text-purple-600" />
                Parents ({parents.length})
              </h3>
              <label className="flex items-center gap-2 text-sm text-gray-600 cursor-pointer">
                <input
                  type="checkbox"
                  checked={selectAllParents}
                  onChange={handleSelectAllParents}
                  className="rounded border-gray-300 text-indigo-600 focus:ring-indigo-500"
                />
                Select All
              </label>
            </div>
            <div className="max-h-40 overflow-y-auto grid grid-cols-2 gap-2">
              {parents.map(parent => (
                <label
                  key={parent._id}
                  className={`flex items-center gap-2 p-2 rounded cursor-pointer ${
                    selectedParents.includes(parent._id) ? 'bg-purple-50 border border-purple-300' : 'bg-gray-50 border border-gray-200'
                  }`}
                >
                  <input
                    type="checkbox"
                    checked={selectedParents.includes(parent._id)}
                    onChange={() => toggleParent(parent._id)}
                    className="rounded border-gray-300 text-purple-600 focus:ring-purple-500"
                  />
                  <span className="text-sm">
                    {parent.firstName} {parent.lastName}
                  </span>
                </label>
              ))}
              {parents.length === 0 && (
                <p className="text-sm text-gray-500 col-span-2">No parents found</p>
              )}
            </div>
          </div>

          {/* Summary */}
          <div className="bg-indigo-50 rounded-lg p-4">
            <p className="text-sm text-indigo-800">
              <strong>Summary:</strong> This notice will be sent to{' '}
              <strong>{selectAllTeachers ? teachers.length : selectedTeachers.length} teachers</strong>
              {selectAllStudents || selectedStudents.length > 0 ? `, ${selectAllStudents ? students.length : selectedStudents.length} students` : ''}
              {selectAllParents || selectedParents.length > 0 ? `, and ${selectAllParents ? parents.length : selectedParents.length} parents` : ''}.
              <br />
              <span className="text-xs">Teachers will need to approve the notice before it's sent to students and parents.</span>
            </p>
          </div>
        </div>

        {/* Actions */}
        <div className="flex justify-end gap-3">
          <button
            type="button"
            onClick={() => navigate('/admin')}
            className="px-6 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={submitting}
            className="flex items-center gap-2 px-6 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 disabled:opacity-50"
          >
            {submitting ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              <Send className="w-4 h-4" />
            )}
            Send Notice
          </button>
        </div>
      </form>
    </div>
  );
};

export default CreateReport;
