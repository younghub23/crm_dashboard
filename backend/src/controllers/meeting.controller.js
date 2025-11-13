const prisma = require('../config/database');
const { sanitizeObject } = require('../middleware/validation');
const dayjs = require('dayjs');

/**
 * Get All Meetings for User
 */
const getMeetings = async (req, res) => {
  try {
    const { contactId, type, from, to, page = 1, limit = 50 } = req.query;
    const skip = (page - 1) * limit;

    // Build filter
    const where = {
      userId: req.user.id
    };

    if (contactId) {
      where.contacts = {
        some: { contactId }
      };
    }

    if (type) {
      where.meetingType = type;
    }

    if (from || to) {
      where.meetingDate = {};
      if (from) where.meetingDate.gte = new Date(from);
      if (to) where.meetingDate.lte = new Date(to);
    }

    // Fetch meetings
    const [meetings, total] = await Promise.all([
      prisma.meeting.findMany({
        where,
        skip: parseInt(skip),
        take: parseInt(limit),
        orderBy: { meetingDate: 'desc' },
        include: {
          contacts: {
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
              }
            }
          },
          followUps: {
            where: { status: 'pending' },
            select: {
              id: true,
              title: true,
              followUpDate: true,
              priority: true
            }
          },
          actionItems: true,
          _count: {
            select: {
              actionItems: true,
              followUps: true
            }
          }
        }
      }),
      prisma.meeting.count({ where })
    ]);

    res.json({
      meetings,
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        total,
        pages: Math.ceil(total / limit)
      }
    });
  } catch (error) {
    console.error('Get meetings error:', error);
    res.status(500).json({ error: 'Failed to fetch meetings' });
  }
};

/**
 * Get Single Meeting
 */
const getMeeting = async (req, res) => {
  try {
    const { id } = req.params;

    const meeting = await prisma.meeting.findFirst({
      where: {
        id,
        userId: req.user.id
      },
      include: {
        contacts: {
          include: {
            contact: true
          }
        },
        followUps: {
          orderBy: { followUpDate: 'asc' }
        },
        actionItems: {
          orderBy: { createdAt: 'asc' }
        }
      }
    });

    if (!meeting) {
      return res.status(404).json({ error: 'Meeting not found' });
    }

    res.json({ meeting });
  } catch (error) {
    console.error('Get meeting error:', error);
    res.status(500).json({ error: 'Failed to fetch meeting' });
  }
};

/**
 * Create New Meeting
 */
const createMeeting = async (req, res) => {
  try {
    const data = sanitizeObject(req.body);
    const { contactIds, actionItems, ...meetingData } = data;

    // Parse tags if needed
    if (typeof meetingData.tags === 'string') {
      meetingData.tags = meetingData.tags;
    } else if (Array.isArray(meetingData.tags)) {
      meetingData.tags = JSON.stringify(meetingData.tags);
    }

    // Create meeting with related data
    const meeting = await prisma.meeting.create({
      data: {
        ...meetingData,
        meetingDate: new Date(meetingData.meetingDate),
        userId: req.user.id,
        ...(contactIds && contactIds.length > 0 && {
          contacts: {
            create: contactIds.map(contactId => ({
              contact: { connect: { id: contactId } }
            }))
          }
        }),
        ...(actionItems && actionItems.length > 0 && {
          actionItems: {
            create: actionItems.map(item => ({
              description: item.description,
              dueDate: item.dueDate ? new Date(item.dueDate) : null,
              assignedTo: item.assignedTo
            }))
          }
        })
      },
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
        },
        actionItems: true
      }
    });

    res.status(201).json({
      message: 'Meeting created successfully',
      meeting
    });
  } catch (error) {
    console.error('Create meeting error:', error);
    res.status(500).json({ error: 'Failed to create meeting' });
  }
};

/**
 * Update Meeting
 */
const updateMeeting = async (req, res) => {
  try {
    const { id } = req.params;
    const data = sanitizeObject(req.body);
    const { contactIds, actionItems, ...meetingData } = data;

    // Check ownership
    const existingMeeting = await prisma.meeting.findFirst({
      where: { id, userId: req.user.id }
    });

    if (!existingMeeting) {
      return res.status(404).json({ error: 'Meeting not found' });
    }

    // Parse tags if needed
    if (typeof meetingData.tags === 'string') {
      meetingData.tags = meetingData.tags;
    } else if (Array.isArray(meetingData.tags)) {
      meetingData.tags = JSON.stringify(meetingData.tags);
    }

    // Update meeting
    const updateData = {
      ...meetingData,
      ...(meetingData.meetingDate && { meetingDate: new Date(meetingData.meetingDate) })
    };

    // Handle contact associations if provided
    if (contactIds) {
      // Delete existing contacts
      await prisma.meetingContact.deleteMany({
        where: { meetingId: id }
      });

      // Create new contacts
      if (contactIds.length > 0) {
        updateData.contacts = {
          create: contactIds.map(contactId => ({
            contact: { connect: { id: contactId } }
          }))
        };
      }
    }

    const meeting = await prisma.meeting.update({
      where: { id },
      data: updateData,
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
        },
        actionItems: true
      }
    });

    res.json({
      message: 'Meeting updated successfully',
      meeting
    });
  } catch (error) {
    console.error('Update meeting error:', error);
    res.status(500).json({ error: 'Failed to update meeting' });
  }
};

/**
 * Delete Meeting
 */
const deleteMeeting = async (req, res) => {
  try {
    const { id } = req.params;

    // Check ownership
    const meeting = await prisma.meeting.findFirst({
      where: { id, userId: req.user.id }
    });

    if (!meeting) {
      return res.status(404).json({ error: 'Meeting not found' });
    }

    await prisma.meeting.delete({
      where: { id }
    });

    res.json({ message: 'Meeting deleted successfully' });
  } catch (error) {
    console.error('Delete meeting error:', error);
    res.status(500).json({ error: 'Failed to delete meeting' });
  }
};

/**
 * Update Action Item
 */
const updateActionItem = async (req, res) => {
  try {
    const { meetingId, actionItemId } = req.params;
    const { isCompleted, description, dueDate, assignedTo } = sanitizeObject(req.body);

    // Verify meeting ownership
    const meeting = await prisma.meeting.findFirst({
      where: { id: meetingId, userId: req.user.id }
    });

    if (!meeting) {
      return res.status(404).json({ error: 'Meeting not found' });
    }

    const actionItem = await prisma.actionItem.update({
      where: { id: actionItemId, meetingId },
      data: {
        ...(typeof isCompleted === 'boolean' && {
          isCompleted,
          ...(isCompleted && { completedAt: new Date() })
        }),
        ...(description && { description }),
        ...(dueDate && { dueDate: new Date(dueDate) }),
        ...(assignedTo !== undefined && { assignedTo })
      }
    });

    res.json({
      message: 'Action item updated successfully',
      actionItem
    });
  } catch (error) {
    console.error('Update action item error:', error);
    res.status(500).json({ error: 'Failed to update action item' });
  }
};

module.exports = {
  getMeetings,
  getMeeting,
  createMeeting,
  updateMeeting,
  deleteMeeting,
  updateActionItem
};
