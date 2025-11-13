import { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { ArrowLeft, Mail, Phone, Building, Calendar, Bell } from 'lucide-react';
import { contactsAPI } from '../../lib/api';
import dayjs from 'dayjs';

const ContactDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [contact, setContact] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchContact();
  }, [id]);

  const fetchContact = async () => {
    try {
      const response = await contactsAPI.getOne(id);
      setContact(response.data.contact);
    } catch (error) {
      console.error('Failed to fetch contact:', error);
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

  if (!contact) {
    return (
      <div className="text-center py-12">
        <p className="text-lg text-silver-600">Contact not found</p>
      </div>
    );
  }

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Header */}
      <div className="flex items-center space-x-4">
        <button
          onClick={() => navigate('/contacts')}
          className="p-2 hover:bg-silver-100 rounded-lg transition-colors"
        >
          <ArrowLeft className="w-5 h-5" />
        </button>
        <h1 className="text-3xl font-bold text-gray-900">Contact Details</h1>
      </div>

      {/* Contact Info Card */}
      <div className="card">
        <div className="flex items-start justify-between mb-6">
          <div>
            <h2 className="text-2xl font-bold text-gray-900">
              {contact.firstName} {contact.lastName}
            </h2>
            <span
              className={`inline-block mt-2 px-3 py-1 rounded-full text-sm ${
                contact.contactType === 'professional'
                  ? 'bg-blue-100 text-blue-700'
                  : 'bg-green-100 text-green-700'
              }`}
            >
              {contact.contactType}
            </span>
          </div>
        </div>

        <div className="space-y-4">
          {contact.email && (
            <div className="flex items-center text-gray-700">
              <Mail className="w-5 h-5 mr-3 text-silver-500" />
              <a href={`mailto:${contact.email}`} className="hover:text-primary-600">
                {contact.email}
              </a>
            </div>
          )}

          {contact.phone && (
            <div className="flex items-center text-gray-700">
              <Phone className="w-5 h-5 mr-3 text-silver-500" />
              <a href={`tel:${contact.phone}`} className="hover:text-primary-600">
                {contact.phone}
              </a>
            </div>
          )}

          {contact.company && (
            <div className="flex items-center text-gray-700">
              <Building className="w-5 h-5 mr-3 text-silver-500" />
              <span>
                {contact.company}
                {contact.jobTitle && ` - ${contact.jobTitle}`}
              </span>
            </div>
          )}

          {contact.notes && (
            <div className="mt-6 p-4 bg-gray-50 rounded-lg">
              <h3 className="font-semibold text-gray-900 mb-2">Notes</h3>
              <p className="text-gray-700 whitespace-pre-wrap">{contact.notes}</p>
            </div>
          )}
        </div>
      </div>

      {/* Related Meetings */}
      {contact.meetings && contact.meetings.length > 0 && (
        <div className="card">
          <h3 className="text-xl font-semibold text-gray-900 mb-4">Recent Meetings</h3>
          <div className="space-y-3">
            {contact.meetings.slice(0, 5).map((meetingContact) => (
              <Link
                key={meetingContact.id}
                to={`/meetings/${meetingContact.meeting.id}`}
                className="block p-4 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors"
              >
                <h4 className="font-medium text-gray-900">{meetingContact.meeting.title}</h4>
                <p className="text-sm text-silver-600 mt-1">
                  {dayjs(meetingContact.meeting.meetingDate).format('MMM D, YYYY')}
                </p>
              </Link>
            ))}
          </div>
        </div>
      )}

      {/* Pending Follow-ups */}
      {contact.followUps && contact.followUps.length > 0 && (
        <div className="card">
          <h3 className="text-xl font-semibold text-gray-900 mb-4 flex items-center">
            <Bell className="w-5 h-5 mr-2 text-primary-600" />
            Pending Follow-ups
          </h3>
          <div className="space-y-3">
            {contact.followUps.map((followUp) => (
              <div key={followUp.id} className="p-4 bg-yellow-50 rounded-lg border border-yellow-200">
                <h4 className="font-medium text-gray-900">{followUp.title}</h4>
                <p className="text-sm text-silver-600 mt-1">
                  Due: {dayjs(followUp.followUpDate).format('MMM D, YYYY')}
                </p>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

export default ContactDetail;
