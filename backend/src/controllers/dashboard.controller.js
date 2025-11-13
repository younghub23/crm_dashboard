const prisma = require('../config/database');
const dayjs = require('dayjs');

/**
 * Get Dashboard Overview
 */
const getDashboardOverview = async (req, res) => {
  try {
    const userId = req.user.id;
    const now = new Date();
    const startOfWeek = dayjs().startOf('week').toDate();
    const endOfWeek = dayjs().endOf('week').toDate();
    const startOfMonth = dayjs().startOf('month').toDate();

    // Fetch all dashboard data in parallel
    const [
      totalContacts,
      contactsByType,
      totalMeetings,
      upcomingMeetings,
      recentMeetings,
      totalFollowUps,
      upcomingFollowUps,
      overdueFollowUps,
      followUpsByPriority,
      thisWeekMeetings,
      thisMonthContacts
    ] = await Promise.all([
      // Total contacts
      prisma.contact.count({ where: { userId } }),

      // Contacts by type
      prisma.contact.groupBy({
        by: ['contactType'],
        where: { userId },
        _count: true
      }),

      // Total meetings
      prisma.meeting.count({ where: { userId } }),

      // Upcoming meetings (next 7 days)
      prisma.meeting.findMany({
        where: {
          userId,
          meetingDate: {
            gte: now,
            lte: dayjs().add(7, 'days').toDate()
          }
        },
        orderBy: { meetingDate: 'asc' },
        take: 5,
        include: {
          contacts: {
            include: {
              contact: {
                select: {
                  id: true,
                  firstName: true,
                  lastName: true,
                  email: true
                }
              }
            }
          }
        }
      }),

      // Recent meetings (last 5)
      prisma.meeting.findMany({
        where: {
          userId,
          meetingDate: { lte: now }
        },
        orderBy: { meetingDate: 'desc' },
        take: 5,
        include: {
          contacts: {
            include: {
              contact: {
                select: {
                  id: true,
                  firstName: true,
                  lastName: true
                }
              }
            }
          }
        }
      }),

      // Total follow-ups
      prisma.followUp.count({
        where: { userId, status: 'pending' }
      }),

      // Upcoming follow-ups (next 7 days)
      prisma.followUp.findMany({
        where: {
          userId,
          status: 'pending',
          followUpDate: {
            gte: now,
            lte: dayjs().add(7, 'days').toDate()
          }
        },
        orderBy: { followUpDate: 'asc' },
        include: {
          contact: {
            select: {
              id: true,
              firstName: true,
              lastName: true,
              email: true,
              company: true
            }
          },
          meeting: {
            select: {
              id: true,
              title: true
            }
          }
        }
      }),

      // Overdue follow-ups
      prisma.followUp.findMany({
        where: {
          userId,
          status: 'pending',
          followUpDate: { lt: now }
        },
        orderBy: { followUpDate: 'asc' },
        include: {
          contact: {
            select: {
              id: true,
              firstName: true,
              lastName: true,
              email: true
            }
          }
        }
      }),

      // Follow-ups by priority
      prisma.followUp.groupBy({
        by: ['priority'],
        where: { userId, status: 'pending' },
        _count: true
      }),

      // This week's meetings
      prisma.meeting.count({
        where: {
          userId,
          meetingDate: {
            gte: startOfWeek,
            lte: endOfWeek
          }
        }
      }),

      // This month's new contacts
      prisma.contact.count({
        where: {
          userId,
          createdAt: { gte: startOfMonth }
        }
      })
    ]);

    // Format response
    const dashboard = {
      contacts: {
        total: totalContacts,
        byType: contactsByType.reduce((acc, stat) => {
          acc[stat.contactType] = stat._count;
          return acc;
        }, {}),
        newThisMonth: thisMonthContacts
      },
      meetings: {
        total: totalMeetings,
        upcoming: upcomingMeetings,
        recent: recentMeetings,
        thisWeek: thisWeekMeetings
      },
      followUps: {
        total: totalFollowUps,
        upcoming: upcomingFollowUps,
        overdue: overdueFollowUps,
        byPriority: followUpsByPriority.reduce((acc, stat) => {
          acc[stat.priority] = stat._count;
          return acc;
        }, {})
      },
      summary: {
        totalContacts,
        totalMeetings,
        pendingFollowUps: totalFollowUps,
        overdueFollowUps: overdueFollowUps.length
      }
    };

    res.json({ dashboard });
  } catch (error) {
    console.error('Get dashboard error:', error);
    res.status(500).json({ error: 'Failed to fetch dashboard data' });
  }
};

/**
 * Get Timeline of Recent Activity
 */
const getTimeline = async (req, res) => {
  try {
    const { days = 30, limit = 50 } = req.query;
    const userId = req.user.id;
    const since = dayjs().subtract(days, 'days').toDate();

    // Get recent meetings and follow-ups
    const [meetings, followUps] = await Promise.all([
      prisma.meeting.findMany({
        where: {
          userId,
          createdAt: { gte: since }
        },
        take: parseInt(limit),
        orderBy: { createdAt: 'desc' },
        select: {
          id: true,
          title: true,
          meetingDate: true,
          createdAt: true,
          contacts: {
            include: {
              contact: {
                select: {
                  firstName: true,
                  lastName: true
                }
              }
            }
          }
        }
      }),
      prisma.followUp.findMany({
        where: {
          userId,
          createdAt: { gte: since }
        },
        take: parseInt(limit),
        orderBy: { createdAt: 'desc' },
        select: {
          id: true,
          title: true,
          followUpDate: true,
          status: true,
          priority: true,
          createdAt: true,
          contact: {
            select: {
              firstName: true,
              lastName: true
            }
          }
        }
      })
    ]);

    // Combine and sort by creation date
    const timeline = [
      ...meetings.map(m => ({
        type: 'meeting',
        ...m
      })),
      ...followUps.map(f => ({
        type: 'followUp',
        ...f
      }))
    ].sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));

    res.json({ timeline });
  } catch (error) {
    console.error('Get timeline error:', error);
    res.status(500).json({ error: 'Failed to fetch timeline' });
  }
};

/**
 * Get Activity Summary
 */
const getActivitySummary = async (req, res) => {
  try {
    const userId = req.user.id;
    const last7Days = dayjs().subtract(7, 'days').toDate();
    const last30Days = dayjs().subtract(30, 'days').toDate();

    const [
      meetingsLast7Days,
      meetingsLast30Days,
      followUpsCreatedLast7Days,
      followUpsCompletedLast7Days,
      contactsCreatedLast7Days
    ] = await Promise.all([
      prisma.meeting.count({
        where: { userId, createdAt: { gte: last7Days } }
      }),
      prisma.meeting.count({
        where: { userId, createdAt: { gte: last30Days } }
      }),
      prisma.followUp.count({
        where: { userId, createdAt: { gte: last7Days } }
      }),
      prisma.followUp.count({
        where: {
          userId,
          status: 'completed',
          completedAt: { gte: last7Days }
        }
      }),
      prisma.contact.count({
        where: { userId, createdAt: { gte: last7Days } }
      })
    ]);

    res.json({
      last7Days: {
        meetings: meetingsLast7Days,
        followUpsCreated: followUpsCreatedLast7Days,
        followUpsCompleted: followUpsCompletedLast7Days,
        contactsCreated: contactsCreatedLast7Days
      },
      last30Days: {
        meetings: meetingsLast30Days
      }
    });
  } catch (error) {
    console.error('Get activity summary error:', error);
    res.status(500).json({ error: 'Failed to fetch activity summary' });
  }
};

module.exports = {
  getDashboardOverview,
  getTimeline,
  getActivitySummary
};
