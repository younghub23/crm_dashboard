import { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { ArrowLeft, Calendar, MapPin, Video, Users, Clock } from 'lucide-react';
import { meetingsAPI } from '../../lib/api';
import dayjs from 'dayjs';

const MeetingDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [meeting, setMeeting] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchMeeting();
  }, [id]);

  const fetchMeeting = async () => {
    try {
      const response = await meetingsAPI.getOne(id);
      setMeeting(response.data.meeting);
    } catch (error) {
      console.error('Failed to fetch meeting:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-full">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-500"></div>
      </div>
    );
  }

  if (!meeting) {
    return (
      <div className="text-center py-12">
        <p className="text-lg text-silver-600">Meeting not found</p>
      </div>
    );
  }

  return (
    <div className="space-y-6 animate-fade-in max-w-5xl">
      {/* Header */}
      <div className="flex items-center space-x-4">
        <button
          onClick={() => navigate('/meetings')}
          className="p-2 hover:bg-silver-100 rounded-lg transition-colors"
        >
          <ArrowLeft className="w-5 h-5" />
        </button>
        <div className="flex-1">
          <h1 className="text-3xl font-bold text-gray-900">{meeting.title}</h1>
          {meeting.meetingType && (
            <span className="inline-block mt-2 badge-primary">{meeting.meetingType}</span>
          )}
        </div>
      </div>

      {/* Meeting Info Card */}
      <div className="card">
        <h2 className="text-xl font-semibold text-gray-900 mb-4">Meeting Details</h2>

        <div className="space-y-4">
          <div className="flex items-center text-gray-700">
            <Calendar className="w-5 h-5 mr-3 text-silver-500" />
            <span>{dayjs(meeting.meetingDate).format('MMMM D, YYYY - h:mm A')}</span>
          </div>

          {meeting.duration && (
            <div className="flex items-center text-gray-700">
              <Clock className="w-5 h-5 mr-3 text-silver-500" />
              <span>{meeting.duration} minutes</span>
            </div>
          )}

          {meeting.location && (
            <div className="flex items-center text-gray-700">
              {meeting.isVirtual ? (
                <Video className="w-5 h-5 mr-3 text-silver-500" />
              ) : (
                <MapPin className="w-5 h-5 mr-3 text-silver-500" />
              )}
              <span>{meeting.location}</span>
            </div>
          )}

          {meeting.description && (
            <div className="pt-4 border-t border-silver-200">
              <h3 className="font-semibold text-gray-900 mb-2">Description</h3>
              <p className="text-gray-700">{meeting.description}</p>
            </div>
          )}
        </div>
      </div>

      {/* Attendees */}
      {meeting.contacts && meeting.contacts.length > 0 && (
        <div className="card">
          <h2 className="text-xl font-semibold text-gray-900 mb-4 flex items-center">
            <Users className="w-5 h-5 mr-2" />
            Attendees ({meeting.contacts.length})
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {meeting.contacts.map((meetingContact) => (
              <Link
                key={meetingContact.id}
                to={`/contacts/${meetingContact.contact.id}`}
                className="p-4 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors"
              >
                <h3 className="font-medium text-gray-900">
                  {meetingContact.contact.firstName} {meetingContact.contact.lastName}
                </h3>
                {meetingContact.contact.company && (
                  <p className="text-sm text-silver-600 mt-1">{meetingContact.contact.company}</p>
                )}
                {meetingContact.contact.email && (
                  <p className="text-sm text-silver-600">{meetingContact.contact.email}</p>
                )}
              </Link>
            ))}
          </div>
        </div>
      )}

      {/* Meeting Notes */}
      {meeting.notes && (
        <div className="card">
          <h2 className="text-xl font-semibold text-gray-900 mb-4">Meeting Notes</h2>
          <div className="prose max-w-none">
            <div className="p-4 bg-gray-50 rounded-lg whitespace-pre-wrap text-gray-700">
              {meeting.notes}
            </div>
          </div>
        </div>
      )}

      {/* Action Items */}
      {meeting.actionItems && meeting.actionItems.length > 0 && (
        <div className="card">
          <h2 className="text-xl font-semibold text-gray-900 mb-4">Action Items</h2>
          <div className="space-y-3">
            {meeting.actionItems.map((item) => (
              <div
                key={item.id}
                className={`p-4 rounded-lg border-2 ${
                  item.isCompleted
                    ? 'bg-green-50 border-green-200'
                    : 'bg-yellow-50 border-yellow-200'
                }`}
              >
                <div className="flex items-start">
                  <input
                    type="checkbox"
                    checked={item.isCompleted}
                    readOnly
                    className="mt-1 w-4 h-4 text-primary-600 border-silver-300 rounded"
                  />
                  <div className="ml-3 flex-1">
                    <p className={`font-medium ${item.isCompleted ? 'line-through text-gray-500' : 'text-gray-900'}`}>
                      {item.description}
                    </p>
                    {item.dueDate && (
                      <p className="text-xs text-silver-600 mt-1">
                        Due: {dayjs(item.dueDate).format('MMM D, YYYY')}
                      </p>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Follow-ups */}
      {meeting.followUps && meeting.followUps.length > 0 && (
        <div className="card">
          <h2 className="text-xl font-semibold text-gray-900 mb-4">Follow-ups</h2>
          <div className="space-y-3">
            {meeting.followUps.map((followUp) => (
              <div key={followUp.id} className="p-4 bg-primary-50 rounded-lg border border-primary-200">
                <h3 className="font-medium text-gray-900">{followUp.title}</h3>
                <p className="text-sm text-silver-600 mt-1">
                  Due: {dayjs(followUp.followUpDate).format('MMM D, YYYY')}
                </p>
                <span className={`badge ${followUp.priority === 'high' ? 'badge-danger' : 'badge-warning'} mt-2`}>
                  {followUp.priority}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

export default MeetingDetail;
