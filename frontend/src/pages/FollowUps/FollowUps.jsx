import { useState, useEffect } from 'react';
import { Plus, CheckCircle, AlertCircle, Clock } from 'lucide-react';
import { followUpsAPI, contactsAPI } from '../../lib/api';
import toast from 'react-hot-toast';
import dayjs from 'dayjs';

const FollowUps = () => {
  const [followUps, setFollowUps] = useState([]);
  const [contacts, setContacts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('pending');
  const [showModal, setShowModal] = useState(false);
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    contactId: '',
    followUpDate: '',
    priority: 'medium',
    reminderDate: '',
  });

  useEffect(() => {
    fetchFollowUps();
    fetchContacts();
  }, [filter]);

  const fetchFollowUps = async () => {
    try {
      const params = { status: filter };
      const response = await followUpsAPI.getAll(params);
      setFollowUps(response.data.followUps);
    } catch (error) {
      toast.error('Failed to fetch follow-ups');
    } finally {
      setLoading(false);
    }
  };

  const fetchContacts = async () => {
    try {
      const response = await contactsAPI.getAll();
      setContacts(response.data.contacts);
    } catch (error) {
      console.error('Failed to fetch contacts:', error);
    }
  };

  const handleComplete = async (id) => {
    try {
      await followUpsAPI.complete(id);
      toast.success('Follow-up completed');
      fetchFollowUps();
    } catch (error) {
      toast.error('Failed to complete follow-up');
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await followUpsAPI.create(formData);
      toast.success('Follow-up created successfully');
      setShowModal(false);
      setFormData({
        title: '',
        description: '',
        contactId: '',
        followUpDate: '',
        priority: 'medium',
        reminderDate: '',
      });
      fetchFollowUps();
    } catch (error) {
      toast.error('Failed to create follow-up');
    }
  };

  const getPriorityColor = (priority) => {
    const colors = {
      urgent: 'bg-red-100 text-red-800 border-red-300',
      high: 'bg-orange-100 text-orange-800 border-orange-300',
      medium: 'bg-yellow-100 text-yellow-800 border-yellow-300',
      low: 'bg-green-100 text-green-800 border-green-300',
    };
    return colors[priority] || colors.medium;
  };

  const isOverdue = (date) => {
    return dayjs(date).isBefore(dayjs(), 'day');
  };

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Follow-ups</h1>
          <p className="text-silver-600 mt-1">Track and manage your follow-up tasks</p>
        </div>
        <button onClick={() => setShowModal(true)} className="btn-primary flex items-center">
          <Plus className="w-5 h-5 mr-2" />
          New Follow-up
        </button>
      </div>

      {/* Filters */}
      <div className="card">
        <div className="flex space-x-2">
          <button
            onClick={() => setFilter('pending')}
            className={`px-4 py-2 rounded-lg font-medium transition-all ${
              filter === 'pending'
                ? 'bg-primary-500 text-white'
                : 'bg-silver-100 text-gray-700 hover:bg-silver-200'
            }`}
          >
            Pending
          </button>
          <button
            onClick={() => setFilter('completed')}
            className={`px-4 py-2 rounded-lg font-medium transition-all ${
              filter === 'completed'
                ? 'bg-primary-500 text-white'
                : 'bg-silver-100 text-gray-700 hover:bg-silver-200'
            }`}
          >
            Completed
          </button>
        </div>
      </div>

      {/* Follow-ups List */}
      {loading ? (
        <div className="flex justify-center py-12">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-500"></div>
        </div>
      ) : followUps.length > 0 ? (
        <div className="space-y-4">
          {followUps.map((followUp) => {
            const overdue = filter === 'pending' && isOverdue(followUp.followUpDate);
            return (
              <div
                key={followUp.id}
                className={`card hover:shadow-lg transition-all duration-200 ${
                  overdue ? 'border-2 border-red-300' : ''
                }`}
              >
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <div className="flex items-start space-x-3">
                      {filter === 'pending' && (
                        <button
                          onClick={() => handleComplete(followUp.id)}
                          className="mt-1 p-1 hover:bg-green-100 rounded transition-colors"
                          title="Mark as complete"
                        >
                          <CheckCircle className="w-5 h-5 text-green-600" />
                        </button>
                      )}

                      <div className="flex-1">
                        <h3 className="text-lg font-semibold text-gray-900">{followUp.title}</h3>

                        {followUp.description && (
                          <p className="text-sm text-silver-600 mt-1">{followUp.description}</p>
                        )}

                        {followUp.contact && (
                          <div className="mt-2 text-sm text-gray-700">
                            <span className="font-medium">Contact: </span>
                            {followUp.contact.firstName} {followUp.contact.lastName}
                            {followUp.contact.company && ` - ${followUp.contact.company}`}
                          </div>
                        )}

                        <div className="flex items-center space-x-4 mt-3">
                          <div className={`flex items-center text-sm ${overdue ? 'text-red-600 font-semibold' : 'text-silver-600'}`}>
                            {overdue ? (
                              <>
                                <AlertCircle className="w-4 h-4 mr-1" />
                                Overdue
                              </>
                            ) : (
                              <>
                                <Clock className="w-4 h-4 mr-1" />
                                {dayjs(followUp.followUpDate).format('MMM D, YYYY')}
                              </>
                            )}
                          </div>

                          <span className={`badge ${getPriorityColor(followUp.priority)}`}>
                            {followUp.priority}
                          </span>

                          {followUp.status === 'completed' && (
                            <span className="badge-success">Completed</span>
                          )}
                        </div>

                        {followUp.recommendedSecondaryOutreach && (
                          <div className="mt-3 p-3 bg-blue-50 border border-blue-200 rounded-lg">
                            <p className="text-xs font-semibold text-blue-900 mb-1">Secondary Outreach:</p>
                            <p className="text-xs text-blue-700">{followUp.recommendedSecondaryOutreach}</p>
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        <div className="card text-center py-12">
          <CheckCircle className="w-16 h-16 text-green-500 mx-auto mb-4" />
          <p className="text-lg text-silver-600">
            {filter === 'pending' ? 'No pending follow-ups' : 'No completed follow-ups'}
          </p>
          <p className="text-sm text-silver-500 mt-2">
            {filter === 'pending' ? 'All caught up!' : 'Complete some follow-ups to see them here'}
          </p>
        </div>
      )}

      {/* Create Follow-up Modal */}
      {showModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg shadow-xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
            <div className="p-6">
              <h2 className="text-2xl font-bold text-gray-900 mb-6">Create Follow-up</h2>
              <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                  <label className="label">Title *</label>
                  <input
                    type="text"
                    required
                    value={formData.title}
                    onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                    className="input"
                    placeholder="Follow-up title"
                  />
                </div>

                <div>
                  <label className="label">Description</label>
                  <textarea
                    value={formData.description}
                    onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                    className="input"
                    rows="3"
                    placeholder="Additional details..."
                  />
                </div>

                <div>
                  <label className="label">Contact</label>
                  <select
                    value={formData.contactId}
                    onChange={(e) => setFormData({ ...formData, contactId: e.target.value })}
                    className="input"
                  >
                    <option value="">Select a contact (optional)</option>
                    {contacts.map((contact) => (
                      <option key={contact.id} value={contact.id}>
                        {contact.firstName} {contact.lastName}
                        {contact.company && ` - ${contact.company}`}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="label">Follow-up Date *</label>
                    <input
                      type="datetime-local"
                      required
                      value={formData.followUpDate}
                      onChange={(e) => setFormData({ ...formData, followUpDate: e.target.value })}
                      className="input"
                    />
                  </div>

                  <div>
                    <label className="label">Priority</label>
                    <select
                      value={formData.priority}
                      onChange={(e) => setFormData({ ...formData, priority: e.target.value })}
                      className="input"
                    >
                      <option value="low">Low</option>
                      <option value="medium">Medium</option>
                      <option value="high">High</option>
                      <option value="urgent">Urgent</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label className="label">Reminder Date</label>
                  <input
                    type="datetime-local"
                    value={formData.reminderDate}
                    onChange={(e) => setFormData({ ...formData, reminderDate: e.target.value })}
                    className="input"
                  />
                </div>

                <div className="flex justify-end space-x-3 pt-4">
                  <button type="button" onClick={() => setShowModal(false)} className="btn-secondary">
                    Cancel
                  </button>
                  <button type="submit" className="btn-primary">
                    Create Follow-up
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default FollowUps;
