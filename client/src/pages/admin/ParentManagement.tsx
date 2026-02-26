import { useState, useEffect } from 'react';
import { Users, Search, Trash2, X } from 'lucide-react';
import { userManagementApi } from '../../services/adminApi';

interface Parent {
  _id: string;
  firstName: string;
  lastName: string;
  email: string;
  studentId: {
    _id: string;
    firstName: string;
    lastName: string;
    grade: number;
  };
  createdAt: string;
}

const ParentManagement = () => {
  const [parents, setParents] = useState<Parent[]>([]);
  const [loading, setLoading] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [parentToDelete, setParentToDelete] = useState<Parent | null>(null);

  useEffect(() => {
    fetchParents();
  }, []);

const fetchParents = async () => {
    setLoading(true);
    try {
      const response = await userManagementApi.getParents({ limit: 100 });
      setParents(response.data.users || []);
    } catch (error) {
      console.error('Error fetching parents:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async () => {
    if (!parentToDelete) return;
    try {
      await userManagementApi.delete(parentToDelete._id);
      setParents(parents.filter(p => p._id !== parentToDelete._id));
      setShowModal(false);
      setParentToDelete(null);
    } catch (error) {
      console.error('Error deleting parent:', error);
    }
  };

  const filteredParents = parents.filter(parent =>
    `${parent.firstName} ${parent.lastName}`.toLowerCase().includes(searchTerm.toLowerCase()) ||
    parent.email.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-gray-800">Parent Management</h1>
      </div>

      <div className="bg-white rounded-lg shadow p-6">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-semibold text-gray-800">All Parents</h2>
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
            <input
              type="text"
              placeholder="Search parents..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-10 pr-4 py-2 border rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
            />
          </div>
        </div>

        {loading ? (
          <div className="flex justify-center py-8">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-indigo-600"></div>
          </div>
        ) : filteredParents.length === 0 ? (
          <div className="text-center py-8">
            <Users className="w-12 h-12 text-gray-300 mx-auto" />
            <p className="text-gray-500 mt-2">No parents found</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-4 py-3 text-left text-sm font-semibold text-gray-600">Name</th>
                  <th className="px-4 py-3 text-left text-sm font-semibold text-gray-600">Email</th>
                  <th className="px-4 py-3 text-left text-sm font-semibold text-gray-600">Linked Student</th>
                  <th className="px-4 py-3 text-left text-sm font-semibold text-gray-600">Student Grade</th>
                  <th className="px-4 py-3 text-left text-sm font-semibold text-gray-600">Joined Date</th>
                  <th className="px-4 py-3 text-left text-sm font-semibold text-gray-600">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200">
                {filteredParents.map((parent) => (
                  <tr key={parent._id} className="hover:bg-gray-50">
                    <td className="px-4 py-3">
                      <div className="flex items-center">
                        <div className="w-8 h-8 rounded-full bg-cyan-100 flex items-center justify-center">
                          <span className="text-cyan-600 font-semibold">
                            {parent.firstName[0]}{parent.lastName[0]}
                          </span>
                        </div>
                        <span className="ml-3 font-medium text-gray-800">
                          {parent.firstName} {parent.lastName}
                        </span>
                      </div>
                    </td>
                    <td className="px-4 py-3 text-gray-600">{parent.email}</td>
                    <td className="px-4 py-3 text-gray-600">
                      {parent.studentId ? `${parent.studentId.firstName} ${parent.studentId.lastName}` : 'N/A'}
                    </td>
                    <td className="px-4 py-3">
                      {parent.studentId ? (
                        <span className="px-2 py-1 bg-cyan-100 text-cyan-800 rounded-full text-sm">
                          Class {parent.studentId.grade}
                        </span>
                      ) : 'N/A'}
                    </td>
                    <td className="px-4 py-3 text-gray-600">
                      {new Date(parent.createdAt).toLocaleDateString()}
                    </td>
                    <td className="px-4 py-3">
                      <button
                        onClick={() => {
                          setParentToDelete(parent);
                          setShowModal(true);
                        }}
                        className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                        title="Remove Parent"
                      >
                        <Trash2 className="w-5 h-5" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Delete Confirmation Modal */}
      {showModal && parentToDelete && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 max-w-md w-full mx-4">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-semibold text-gray-800">Remove Parent</h3>
              <button onClick={() => setShowModal(false)} className="text-gray-400 hover:text-gray-600">
                <X className="w-5 h-5" />
              </button>
            </div>
            <p className="text-gray-600 mb-6">
              Are you sure you want to remove <strong>{parentToDelete.firstName} {parentToDelete.lastName}</strong>? This action cannot be undone.
            </p>
            <div className="flex gap-3">
              <button
                onClick={() => setShowModal(false)}
                className="flex-1 px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50"
              >
                Cancel
              </button>
              <button
                onClick={handleDelete}
                className="flex-1 px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700"
              >
                Remove
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default ParentManagement;
