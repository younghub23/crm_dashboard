const prisma = require('../config/database');
const { sanitizeObject } = require('../middleware/validation');
const dayjs = require('dayjs');

/**
 * Get All Follow-ups for User
 */
const getFollowUps = async (req, res) => {
  try {
    const { status, priority, contactId, upcoming, overdue, page = 1, limit = 50 } = req.query;
    const skip = (page - 1) * limit;

    // Build filter
    const where = {
      userId: req.user.id
    };

    if (status) {
      where.status = status;
    }

    if (priority) {
      where.priority = priority;
    }

    if (contactId) {
      where.contactId = contactId;
    }

    // Upcoming follow-ups (next 7 days)
    if (upcoming === 'true') {
      where.followUpDate = {
        gte: new Date(),
        lte: dayjs().add(7, 'days').toDate()
      };
      where.status = 'pending';
    }

    // Overdue follow-ups
    if (overdue === 'true') {
      where.followUpDate = {
        lt: new Date()
      };
      where.status = 'pending';
    }

    // Fetch follow-ups
    const [followUps, total] = await Promise.all([
      prisma.followUp.findMany({
        where,
        skip: parseInt(skip),
        take: parseInt(limit),
        orderBy: { followUpDate: 'asc' },
        include: {
          contact: {
            select: {
              id: true,
              firstName: true,
              lastName: true,
              email: true,
              company: true,
              contactType: true
            }
          },
          meeting: {
            select: {
              id: true,
              title: true,
              meetingDate: true
            }
          }
        }
      }),
      prisma.followUp.count({ where })
    ]);

    res.json({
      followUps,
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        total,
        pages: Math.ceil(total / limit)
      }
    });
  } catch (error) {
    console.error('Get follow-ups error:', error);
    res.status(500).json({ error: 'Failed to fetch follow-ups' });
  }
};

/**
 * Get Single Follow-up
 */
const getFollowUp = async (req, res) => {
  try {
    const { id } = req.params;

    const followUp = await prisma.followUp.findFirst({
      where: {
        id,
        userId: req.user.id
      },
      include: {
        contact: true,
        meeting: {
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
        }
      }
    });

    if (!followUp) {
      return res.status(404).json({ error: 'Follow-up not found' });
    }

    res.json({ followUp });
  } catch (error) {
    console.error('Get follow-up error:', error);
    res.status(500).json({ error: 'Failed to fetch follow-up' });
  }
};

/**
 * Create New Follow-up
 */
const createFollowUp = async (req, res) => {
  try {
    const data = sanitizeObject(req.body);

    const followUp = await prisma.followUp.create({
      data: {
        ...data,
        followUpDate: new Date(data.followUpDate),
        ...(data.reminderDate && { reminderDate: new Date(data.reminderDate) }),
        ...(data.secondaryOutreachDate && { secondaryOutreachDate: new Date(data.secondaryOutreachDate) }),
        userId: req.user.id
      },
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
    });

    res.status(201).json({
      message: 'Follow-up created successfully',
      followUp
    });
  } catch (error) {
    console.error('Create follow-up error:', error);
    res.status(500).json({ error: 'Failed to create follow-up' });
  }
};

/**
 * Update Follow-up
 */
const updateFollowUp = async (req, res) => {
  try {
    const { id } = req.params;
    const data = sanitizeObject(req.body);

    // Check ownership
    const existingFollowUp = await prisma.followUp.findFirst({
      where: { id, userId: req.user.id }
    });

    if (!existingFollowUp) {
      return res.status(404).json({ error: 'Follow-up not found' });
    }

    const followUp = await prisma.followUp.update({
      where: { id },
      data: {
        ...data,
        ...(data.followUpDate && { followUpDate: new Date(data.followUpDate) }),
        ...(data.reminderDate && { reminderDate: new Date(data.reminderDate) }),
        ...(data.secondaryOutreachDate && { secondaryOutreachDate: new Date(data.secondaryOutreachDate) }),
        ...(data.status === 'completed' && !data.completedAt && { completedAt: new Date() })
      },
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
    });

    res.json({
      message: 'Follow-up updated successfully',
      followUp
    });
  } catch (error) {
    console.error('Update follow-up error:', error);
    res.status(500).json({ error: 'Failed to update follow-up' });
  }
};

/**
 * Delete Follow-up
 */
const deleteFollowUp = async (req, res) => {
  try {
    const { id } = req.params;

    // Check ownership
    const followUp = await prisma.followUp.findFirst({
      where: { id, userId: req.user.id }
    });

    if (!followUp) {
      return res.status(404).json({ error: 'Follow-up not found' });
    }

    await prisma.followUp.delete({
      where: { id }
    });

    res.json({ message: 'Follow-up deleted successfully' });
  } catch (error) {
    console.error('Delete follow-up error:', error);
    res.status(500).json({ error: 'Failed to delete follow-up' });
  }
};

/**
 * Complete Follow-up
 */
const completeFollowUp = async (req, res) => {
  try {
    const { id } = req.params;

    // Check ownership
    const existingFollowUp = await prisma.followUp.findFirst({
      where: { id, userId: req.user.id }
    });

    if (!existingFollowUp) {
      return res.status(404).json({ error: 'Follow-up not found' });
    }

    const followUp = await prisma.followUp.update({
      where: { id },
      data: {
        status: 'completed',
        completedAt: new Date()
      },
      include: {
        contact: {
          select: {
            id: true,
            firstName: true,
            lastName: true
          }
        }
      }
    });

    res.json({
      message: 'Follow-up marked as completed',
      followUp
    });
  } catch (error) {
    console.error('Complete follow-up error:', error);
    res.status(500).json({ error: 'Failed to complete follow-up' });
  }
};

/**
 * Get Follow-up Statistics
 */
const getFollowUpStats = async (req, res) => {
  try {
    const userId = req.user.id;

    const [total, pending, overdue, completed, byPriority] = await Promise.all([
      // Total follow-ups
      prisma.followUp.count({
        where: { userId }
      }),
      // Pending
      prisma.followUp.count({
        where: { userId, status: 'pending' }
      }),
      // Overdue
      prisma.followUp.count({
        where: {
          userId,
          status: 'pending',
          followUpDate: { lt: new Date() }
        }
      }),
      // Completed
      prisma.followUp.count({
        where: { userId, status: 'completed' }
      }),
      // By Priority
      prisma.followUp.groupBy({
        by: ['priority'],
        where: { userId, status: 'pending' },
        _count: true
      })
    ]);

    res.json({
      total,
      pending,
      overdue,
      completed,
      byPriority: byPriority.reduce((acc, stat) => {
        acc[stat.priority] = stat._count;
        return acc;
      }, {})
    });
  } catch (error) {
    console.error('Get follow-up stats error:', error);
    res.status(500).json({ error: 'Failed to fetch follow-up statistics' });
  }
};

module.exports = {
  getFollowUps,
  getFollowUp,
  createFollowUp,
  updateFollowUp,
  deleteFollowUp,
  completeFollowUp,
  getFollowUpStats
};
