import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, Save, Mic, MicOff } from 'lucide-react';
import { meetingsAPI, contactsAPI } from '../../lib/api';
import toast from 'react-hot-toast';

const CreateMeeting = () => {
  const navigate = useNavigate();
  const [contacts, setContacts] = useState([]);
  const [isRecording, setIsRecording] = useState(false);
  const [recognition, setRecognition] = useState(null);
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    notes: '',
    meetingDate: '',
    duration: 60,
    location: '',
    isVirtual: false,
    meetingUrl: '',
    meetingType: 'discovery',
    contactIds: [],
  });

  useEffect(() => {
    fetchContacts();
    initSpeechRecognition();
  }, []);

  const fetchContacts = async () => {
    try {
      const response = await contactsAPI.getAll();
      setContacts(response.data.contacts);
    } catch (error) {
      console.error('Failed to fetch contacts:', error);
    }
  };

  const initSpeechRecognition = () => {
    if ('webkitSpeechRecognition' in window || 'SpeechRecognition' in window) {
      const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
      const recognitionInstance = new SpeechRecognition();
      recognitionInstance.continuous = true;
      recognitionInstance.interimResults = true;
      recognitionInstance.lang = 'en-US';

      recognitionInstance.onresult = (event) => {
        let interimTranscript = '';
        let finalTranscript = '';

        for (let i = event.resultIndex; i < event.results.length; i++) {
          const transcript = event.results[i][0].transcript;
          if (event.results[i].isFinal) {
            finalTranscript += transcript + ' ';
          } else {
            interimTranscript += transcript;
          }
        }

        if (finalTranscript) {
          setFormData((prev) => ({
            ...prev,
            notes: prev.notes + finalTranscript,
          }));
        }
      };

      recognitionInstance.onerror = (event) => {
        console.error('Speech recognition error:', event.error);
        setIsRecording(false);
        toast.error('Voice recognition error: ' + event.error);
      };

      recognitionInstance.onend = () => {
        setIsRecording(false);
      };

      setRecognition(recognitionInstance);
    } else {
      console.log('Speech recognition not supported');
    }
  };

  const toggleRecording = () => {
    if (!recognition) {
      toast.error('Speech recognition is not supported in your browser');
      return;
    }

    if (isRecording) {
      recognition.stop();
      setIsRecording(false);
      toast.success('Voice recording stopped');
    } else {
      recognition.start();
      setIsRecording(true);
      toast.success('Voice recording started');
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await meetingsAPI.create(formData);
      toast.success('Meeting created successfully');
      navigate('/meetings');
    } catch (error) {
      toast.error('Failed to create meeting');
    }
  };

  const handleContactToggle = (contactId) => {
    setFormData((prev) => ({
      ...prev,
      contactIds: prev.contactIds.includes(contactId)
        ? prev.contactIds.filter((id) => id !== contactId)
        : [...prev.contactIds, contactId],
    }));
  };

  return (
    <div className="space-y-6 animate-fade-in max-w-4xl">
      {/* Header */}
      <div className="flex items-center space-x-4">
        <button
          onClick={() => navigate('/meetings')}
          className="p-2 hover:bg-silver-100 rounded-lg transition-colors"
        >
          <ArrowLeft className="w-5 h-5" />
        </button>
        <h1 className="text-3xl font-bold text-gray-900">Create Meeting</h1>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Basic Info Card */}
        <div className="card">
          <h2 className="text-xl font-semibold text-gray-900 mb-4">Basic Information</h2>

          <div className="space-y-4">
            <div>
              <label className="label">Title *</label>
              <input
                type="text"
                required
                value={formData.title}
                onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                className="input"
                placeholder="Meeting title"
              />
            </div>

            <div>
              <label className="label">Description</label>
              <textarea
                value={formData.description}
                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                className="input"
                rows="3"
                placeholder="Brief description of the meeting"
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="label">Date & Time *</label>
                <input
                  type="datetime-local"
                  required
                  value={formData.meetingDate}
                  onChange={(e) => setFormData({ ...formData, meetingDate: e.target.value })}
                  className="input"
                />
              </div>

              <div>
                <label className="label">Duration (minutes)</label>
                <input
                  type="number"
                  value={formData.duration}
                  onChange={(e) => setFormData({ ...formData, duration: parseInt(e.target.value) })}
                  className="input"
                  min="1"
                />
              </div>
            </div>

            <div>
              <label className="label">Meeting Type</label>
              <select
                value={formData.meetingType}
                onChange={(e) => setFormData({ ...formData, meetingType: e.target.value })}
                className="input"
              >
                <option value="discovery">Discovery</option>
                <option value="demo">Demo</option>
                <option value="follow_up">Follow-up</option>
                <option value="client_meeting">Client Meeting</option>
                <option value="internal">Internal</option>
                <option value="other">Other</option>
              </select>
            </div>
          </div>
        </div>

        {/* Location Card */}
        <div className="card">
          <h2 className="text-xl font-semibold text-gray-900 mb-4">Location</h2>

          <div className="space-y-4">
            <div className="flex items-center">
              <input
                type="checkbox"
                id="isVirtual"
                checked={formData.isVirtual}
                onChange={(e) => setFormData({ ...formData, isVirtual: e.target.checked })}
                className="w-4 h-4 text-primary-600 border-silver-300 rounded"
              />
              <label htmlFor="isVirtual" className="ml-2 text-sm font-medium text-gray-900">
                Virtual Meeting
              </label>
            </div>

            <div>
              <label className="label">Location / Meeting URL</label>
              <input
                type="text"
                value={formData.location}
                onChange={(e) => setFormData({ ...formData, location: e.target.value })}
                className="input"
                placeholder={formData.isVirtual ? 'https://zoom.us/j/...' : 'Office, Conference Room A'}
              />
            </div>
          </div>
        </div>

        {/* Attendees Card */}
        <div className="card">
          <h2 className="text-xl font-semibold text-gray-900 mb-4">Attendees</h2>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3 max-h-64 overflow-y-auto">
            {contacts.map((contact) => (
              <div
                key={contact.id}
                className="flex items-center p-3 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors"
              >
                <input
                  type="checkbox"
                  id={`contact-${contact.id}`}
                  checked={formData.contactIds.includes(contact.id)}
                  onChange={() => handleContactToggle(contact.id)}
                  className="w-4 h-4 text-primary-600 border-silver-300 rounded"
                />
                <label
                  htmlFor={`contact-${contact.id}`}
                  className="ml-3 text-sm font-medium text-gray-900 cursor-pointer flex-1"
                >
                  {contact.firstName} {contact.lastName}
                  {contact.company && (
                    <span className="text-xs text-silver-600 block">{contact.company}</span>
                  )}
                </label>
              </div>
            ))}
          </div>
        </div>

        {/* Meeting Notes Card with Voice Input */}
        <div className="card">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-xl font-semibold text-gray-900">Meeting Notes</h2>
            <button
              type="button"
              onClick={toggleRecording}
              className={`flex items-center px-4 py-2 rounded-lg transition-all ${
                isRecording
                  ? 'bg-red-500 text-white hover:bg-red-600'
                  : 'bg-primary-500 text-white hover:bg-primary-600'
              }`}
            >
              {isRecording ? (
                <>
                  <MicOff className="w-5 h-5 mr-2" />
                  Stop Recording
                </>
              ) : (
                <>
                  <Mic className="w-5 h-5 mr-2" />
                  Voice Input
                </>
              )}
            </button>
          </div>

          {isRecording && (
            <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-lg flex items-center">
              <div className="w-3 h-3 bg-red-500 rounded-full animate-pulse mr-3"></div>
              <span className="text-sm text-red-700 font-medium">Recording in progress...</span>
            </div>
          )}

          <textarea
            value={formData.notes}
            onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
            className="input"
            rows="10"
            placeholder="Take notes here... You can also use voice input by clicking the microphone button above."
          />

          <p className="text-xs text-silver-600 mt-2">
            💡 Tip: Use voice input for hands-free note-taking during or after meetings
          </p>
        </div>

        {/* Actions */}
        <div className="flex justify-end space-x-3">
          <button
            type="button"
            onClick={() => navigate('/meetings')}
            className="btn-secondary"
          >
            Cancel
          </button>
          <button type="submit" className="btn-primary flex items-center">
            <Save className="w-5 h-5 mr-2" />
            Create Meeting
          </button>
        </div>
      </form>
    </div>
  );
};

export default CreateMeeting;
