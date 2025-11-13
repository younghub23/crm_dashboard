import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Plus, Calendar, MapPin, Video, Users } from 'lucide-react';
import { meetingsAPI } from '../../lib/api';
import dayjs from 'dayjs';

const Meetings = () => {
  const [meetings, setMeetings] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchMeetings();
  }, []);

  const fetchMeetings = async () => {
    try {
      const response = await meetingsAPI.getAll();
      setMeetings(response.data.meetings);
    } catch (error) {
      console.error('Failed to fetch meetings:', error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Meetings</h1>
          <p className="text-silver-600 mt-1">View and manage your meetings</p>
        </div>
        <Link to="/meetings/new" className="btn-primary flex items-center">
          <Plus className="w-5 h-5 mr-2" />
          New Meeting
        </Link>
      </div>

      {/* Meetings List */}
      {loading ? (
        <div className="flex justify-center py-12">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-500"></div>
        </div>
      ) : meetings.length > 0 ? (
        <div className="space-y-4">
          {meetings.map((meeting) => (
            <Link
              key={meeting.id}
              to={`/meetings/${meeting.id}`}
              className="card hover:shadow-lg transition-all duration-200 block"
            >
              <div className="flex items-start justify-between">
                <div className="flex-1">
                  <h3 className="text-xl font-semibold text-gray-900 mb-2">
                    {meeting.title}
                  </h3>

                  {meeting.description && (
                    <p className="text-sm text-silver-600 mb-3 line-clamp-2">
                      {meeting.description}
                    </p>
                  )}

                  <div className="flex flex-wrap gap-4 text-sm text-silver-600">
                    <div className="flex items-center">
                      <Calendar className="w-4 h-4 mr-2" />
                      {dayjs(meeting.meetingDate).format('MMM D, YYYY - h:mm A')}
                    </div>

                    {meeting.duration && (
                      <div className="flex items-center">
                        <span>{meeting.duration} minutes</span>
                      </div>
                    )}

                    {meeting.location && (
                      <div className="flex items-center">
                        {meeting.isVirtual ? (
                          <Video className="w-4 h-4 mr-2" />
                        ) : (
                          <MapPin className="w-4 h-4 mr-2" />
                        )}
                        {meeting.location}
                      </div>
                    )}

                    {meeting.contacts?.length > 0 && (
                      <div className="flex items-center">
                        <Users className="w-4 h-4 mr-2" />
                        {meeting.contacts.length} attendee(s)
                      </div>
                    )}
                  </div>
                </div>

                {meeting.meetingType && (
                  <span className="badge-primary ml-4">
                    {meeting.meetingType}
                  </span>
                )}
              </div>
            </Link>
          ))}
        </div>
      ) : (
        <div className="card text-center py-12">
          <Calendar className="w-16 h-16 text-silver-400 mx-auto mb-4" />
          <p className="text-lg text-silver-600">No meetings yet</p>
          <p className="text-sm text-silver-500 mt-2">Create your first meeting to get started</p>
        </div>
      )}
    </div>
  );
};

export default Meetings;
