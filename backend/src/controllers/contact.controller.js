const prisma = require('../config/database');
const { sanitizeObject } = require('../middleware/validation');

/**
 * Get All Contacts for User
 */
const getContacts = async (req, res) => {
  try {
    const { type, search, tags, page = 1, limit = 50 } = req.query;
    const skip = (page - 1) * limit;

    // Build filter
    const where = {
      userId: req.user.id
    };

    if (type && ['personal', 'professional'].includes(type)) {
      where.contactType = type;
    }

    if (search) {
      where.OR = [
        { firstName: { contains: search, mode: 'insensitive' } },
        { lastName: { contains: search, mode: 'insensitive' } },
        { email: { contains: search, mode: 'insensitive' } },
        { company: { contains: search, mode: 'insensitive' } }
      ];
    }

    if (tags) {
      where.tags = { contains: tags };
    }

    // Fetch contacts
    const [contacts, total] = await Promise.all([
      prisma.contact.findMany({
        where,
        skip: parseInt(skip),
        take: parseInt(limit),
        orderBy: { updatedAt: 'desc' },
        include: {
          _count: {
            select: {
              meetings: true,
              followUps: true
            }
          }
        }
      }),
      prisma.contact.count({ where })
    ]);

    res.json({
      contacts,
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        total,
        pages: Math.ceil(total / limit)
      }
    });
  } catch (error) {
    console.error('Get contacts error:', error);
    res.status(500).json({ error: 'Failed to fetch contacts' });
  }
};

/**
 * Get Single Contact
 */
const getContact = async (req, res) => {
  try {
    const { id } = req.params;

    const contact = await prisma.contact.findFirst({
      where: {
        id,
        userId: req.user.id
      },
      include: {
        meetings: {
          include: {
            meeting: {
              select: {
                id: true,
                title: true,
                meetingDate: true,
                meetingType: true
              }
            }
          },
          orderBy: {
            meeting: {
              meetingDate: 'desc'
            }
          },
          take: 10
        },
        followUps: {
          where: {
            status: 'pending'
          },
          orderBy: {
            followUpDate: 'asc'
          },
          take: 5
        }
      }
    });

    if (!contact) {
      return res.status(404).json({ error: 'Contact not found' });
    }

    res.json({ contact });
  } catch (error) {
    console.error('Get contact error:', error);
    res.status(500).json({ error: 'Failed to fetch contact' });
  }
};

/**
 * Create New Contact
 */
const createContact = async (req, res) => {
  try {
    const data = sanitizeObject(req.body);

    // Parse tags if string
    if (typeof data.tags === 'string') {
      data.tags = data.tags;
    } else if (Array.isArray(data.tags)) {
      data.tags = JSON.stringify(data.tags);
    }

    const contact = await prisma.contact.create({
      data: {
        ...data,
        userId: req.user.id
      }
    });

    res.status(201).json({
      message: 'Contact created successfully',
      contact
    });
  } catch (error) {
    console.error('Create contact error:', error);
    res.status(500).json({ error: 'Failed to create contact' });
  }
};

/**
 * Update Contact
 */
const updateContact = async (req, res) => {
  try {
    const { id } = req.params;
    const data = sanitizeObject(req.body);

    // Parse tags if string
    if (typeof data.tags === 'string') {
      data.tags = data.tags;
    } else if (Array.isArray(data.tags)) {
      data.tags = JSON.stringify(data.tags);
    }

    // Check ownership
    const existingContact = await prisma.contact.findFirst({
      where: { id, userId: req.user.id }
    });

    if (!existingContact) {
      return res.status(404).json({ error: 'Contact not found' });
    }

    const contact = await prisma.contact.update({
      where: { id },
      data
    });

    res.json({
      message: 'Contact updated successfully',
      contact
    });
  } catch (error) {
    console.error('Update contact error:', error);
    res.status(500).json({ error: 'Failed to update contact' });
  }
};

/**
 * Delete Contact
 */
const deleteContact = async (req, res) => {
  try {
    const { id } = req.params;

    // Check ownership
    const contact = await prisma.contact.findFirst({
      where: { id, userId: req.user.id }
    });

    if (!contact) {
      return res.status(404).json({ error: 'Contact not found' });
    }

    await prisma.contact.delete({
      where: { id }
    });

    res.json({ message: 'Contact deleted successfully' });
  } catch (error) {
    console.error('Delete contact error:', error);
    res.status(500).json({ error: 'Failed to delete contact' });
  }
};

/**
 * Get Contact Statistics
 */
const getContactStats = async (req, res) => {
  try {
    const stats = await prisma.contact.groupBy({
      by: ['contactType'],
      where: { userId: req.user.id },
      _count: true
    });

    const total = await prisma.contact.count({
      where: { userId: req.user.id }
    });

    res.json({
      total,
      byType: stats.reduce((acc, stat) => {
        acc[stat.contactType] = stat._count;
        return acc;
      }, {})
    });
  } catch (error) {
    console.error('Get contact stats error:', error);
    res.status(500).json({ error: 'Failed to fetch contact statistics' });
  }
};

module.exports = {
  getContacts,
  getContact,
  createContact,
  updateContact,
  deleteContact,
  getContactStats
};
