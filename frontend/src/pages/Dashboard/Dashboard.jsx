import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  Users,
  Calendar,
  Bell,
  TrendingUp,
  Plus,
  AlertCircle,
  Clock,
  CheckCircle,
} from 'lucide-react';
import { dashboardAPI } from '../../lib/api';
import dayjs from 'dayjs';
import relativeTime from 'dayjs/plugin/relativeTime';

dayjs.extend(relativeTime);

const Dashboard = () => {
  const [dashboard, setDashboard] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchDashboard();
  }, []);

  const fetchDashboard = async () => {
    try {
      const response = await dashboardAPI.getOverview();
      setDashboard(response.data.dashboard);
    } catch (error) {
      console.error('Failed to fetch dashboard:', error);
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

  const stats = [
    {
      name: 'Total Contacts',
      value: dashboard?.summary?.totalContacts || 0,
      icon: Users,
      color: 'bg-blue-500',
      link: '/contacts',
    },
    {
      name: 'Total Meetings',
      value: dashboard?.summary?.totalMeetings || 0,
      icon: Calendar,
      color: 'bg-green-500',
      link: '/meetings',
    },
    {
      name: 'Pending Follow-ups',
      value: dashboard?.summary?.pendingFollowUps || 0,
      icon: Bell,
      color: 'bg-yellow-500',
      link: '/follow-ups',
    },
    {
      name: 'Overdue',
      value: dashboard?.summary?.overdueFollowUps || 0,
      icon: AlertCircle,
      color: 'bg-red-500',
      link: '/follow-ups?filter=overdue',
    },
  ];

  const getPriorityColor = (priority) => {
    const colors = {
      urgent: 'bg-red-100 text-red-800',
      high: 'bg-orange-100 text-orange-800',
      medium: 'bg-yellow-100 text-yellow-800',
      low: 'bg-green-100 text-green-800',
    };
    return colors[priority] || colors.medium;
  };

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Dashboard</h1>
          <p className="text-silver-600 mt-1">
            Welcome back! Here's what's happening.
          </p>
        </div>
        <div className="flex space-x-3">
          <Link to="/meetings/new" className="btn-primary flex items-center">
            <Plus className="w-5 h-5 mr-2" />
            New Meeting
          </Link>
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {stats.map((stat) => (
          <Link
            key={stat.name}
            to={stat.link}
            className="card hover:shadow-md transition-shadow duration-200"
          >
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-silver-600">{stat.name}</p>
                <p className="text-3xl font-bold text-gray-900 mt-2">
                  {stat.value}
                </p>
              </div>
              <div className={`${stat.color} p-3 rounded-lg`}>
                <stat.icon className="w-6 h-6 text-white" />
              </div>
            </div>
          </Link>
        ))}
      </div>

      {/* Two Column Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Upcoming Follow-ups */}
        <div className="card">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-xl font-semibold text-gray-900">
              Upcoming Follow-ups
            </h2>
            <Link
              to="/follow-ups"
              className="text-sm text-primary-600 hover:text-primary-700 font-medium"
            >
              View all
            </Link>
          </div>

          {dashboard?.followUps?.upcoming?.length > 0 ? (
            <div className="space-y-3">
              {dashboard.followUps.upcoming.map((followUp) => (
                <div
                  key={followUp.id}
                  className="p-4 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors duration-200"
                >
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <h3 className="font-medium text-gray-900">
                        {followUp.title}
                      </h3>
                      <p className="text-sm text-silver-600 mt-1">
                        {followUp.contact
                          ? `${followUp.contact.firstName} ${followUp.contact.lastName}`
                          : 'No contact'}
                        {followUp.contact?.company &&
                          ` - ${followUp.contact.company}`}
                      </p>
                      <div className="flex items-center mt-2 space-x-3">
                        <span className="text-xs text-silver-600 flex items-center">
                          <Clock className="w-3 h-3 mr-1" />
                          {dayjs(followUp.followUpDate).format('MMM D, h:mm A')}
                        </span>
                        <span
                          className={`badge ${getPriorityColor(
                            followUp.priority
                          )}`}
                        >
                          {followUp.priority}
                        </span>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-8">
              <CheckCircle className="w-12 h-12 text-green-500 mx-auto mb-3" />
              <p className="text-silver-600">No upcoming follow-ups</p>
            </div>
          )}
        </div>

        {/* Overdue Follow-ups */}
        <div className="card">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-xl font-semibold text-gray-900 flex items-center">
              <AlertCircle className="w-5 h-5 text-red-500 mr-2" />
              Overdue Follow-ups
            </h2>
          </div>

          {dashboard?.followUps?.overdue?.length > 0 ? (
            <div className="space-y-3">
              {dashboard.followUps.overdue.slice(0, 5).map((followUp) => (
                <div
                  key={followUp.id}
                  className="p-4 bg-red-50 rounded-lg border border-red-200"
                >
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <h3 className="font-medium text-gray-900">
                        {followUp.title}
                      </h3>
                      <p className="text-sm text-silver-600 mt-1">
                        {followUp.contact &&
                          `${followUp.contact.firstName} ${followUp.contact.lastName}`}
                      </p>
                      <p className="text-xs text-red-600 mt-2">
                        Due {dayjs(followUp.followUpDate).fromNow()}
                      </p>
                    </div>
                    <span
                      className={`badge ${getPriorityColor(followUp.priority)}`}
                    >
                      {followUp.priority}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-8">
              <CheckCircle className="w-12 h-12 text-green-500 mx-auto mb-3" />
              <p className="text-silver-600">All caught up!</p>
            </div>
          )}
        </div>

        {/* Upcoming Meetings */}
        <div className="card">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-xl font-semibold text-gray-900">
              Upcoming Meetings
            </h2>
            <Link
              to="/meetings"
              className="text-sm text-primary-600 hover:text-primary-700 font-medium"
            >
              View all
            </Link>
          </div>

          {dashboard?.meetings?.upcoming?.length > 0 ? (
            <div className="space-y-3">
              {dashboard.meetings.upcoming.map((meeting) => (
                <Link
                  key={meeting.id}
                  to={`/meetings/${meeting.id}`}
                  className="block p-4 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors duration-200"
                >
                  <h3 className="font-medium text-gray-900">{meeting.title}</h3>
                  <p className="text-sm text-silver-600 mt-1">
                    {dayjs(meeting.meetingDate).format('MMM D, YYYY - h:mm A')}
                  </p>
                  {meeting.contacts?.length > 0 && (
                    <p className="text-xs text-silver-600 mt-2">
                      With:{' '}
                      {meeting.contacts
                        .map(
                          (c) =>
                            `${c.contact.firstName} ${c.contact.lastName}`
                        )
                        .join(', ')}
                    </p>
                  )}
                </Link>
              ))}
            </div>
          ) : (
            <div className="text-center py-8">
              <Calendar className="w-12 h-12 text-silver-400 mx-auto mb-3" />
              <p className="text-silver-600">No upcoming meetings</p>
            </div>
          )}
        </div>

        {/* Recent Activity */}
        <div className="card">
          <h2 className="text-xl font-semibold text-gray-900 mb-4">
            Activity Summary
          </h2>
          <div className="space-y-4">
            <div className="flex items-center justify-between py-3 border-b border-silver-200">
              <span className="text-sm text-silver-600">This Week</span>
              <span className="text-sm font-medium text-gray-900">
                {dashboard?.meetings?.thisWeek || 0} meetings
              </span>
            </div>
            <div className="flex items-center justify-between py-3 border-b border-silver-200">
              <span className="text-sm text-silver-600">New Contacts</span>
              <span className="text-sm font-medium text-gray-900">
                {dashboard?.contacts?.newThisMonth || 0} this month
              </span>
            </div>
            <div className="flex items-center justify-between py-3">
              <span className="text-sm text-silver-600">
                Professional Contacts
              </span>
              <span className="text-sm font-medium text-gray-900">
                {dashboard?.contacts?.byType?.professional || 0}
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
