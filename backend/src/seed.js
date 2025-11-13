const bcrypt = require('bcrypt');
const prisma = require('./config/database');
require('dotenv').config();

async function main() {
  console.log('🌱 Starting seed...');

  try {
    // Clean existing data (optional - comment out in production)
    console.log('Cleaning existing data...');
    await prisma.actionItem.deleteMany();
    await prisma.followUp.deleteMany();
    await prisma.meetingContact.deleteMany();
    await prisma.meeting.deleteMany();
    await prisma.contact.deleteMany();
    await prisma.user.deleteMany();

    // Create demo user
    console.log('Creating demo user...');
    const hashedPassword = await bcrypt.hash('demo1234', 12);

    const demoUser = await prisma.user.create({
      data: {
        email: 'demo@crm.com',
        password: hashedPassword,
        firstName: 'Demo',
        lastName: 'User',
        lastLogin: new Date()
      }
    });

    console.log(`✅ Created demo user: ${demoUser.email}`);

    // Create contacts
    console.log('Creating contacts...');
    const contacts = await Promise.all([
      // Professional Contacts
      prisma.contact.create({
        data: {
          userId: demoUser.id,
          firstName: 'John',
          lastName: 'Smith',
          email: 'john.smith@techcorp.com',
          phone: '+1-555-0101',
          company: 'TechCorp Solutions',
          jobTitle: 'CEO',
          contactType: 'professional',
          tags: JSON.stringify(['client', 'decision-maker', 'tech']),
          notes: 'Key decision maker at TechCorp. Interested in our enterprise solutions.',
          linkedin: 'https://linkedin.com/in/johnsmith'
        }
      }),
      prisma.contact.create({
        data: {
          userId: demoUser.id,
          firstName: 'Sarah',
          lastName: 'Johnson',
          email: 'sarah.j@innovate.io',
          phone: '+1-555-0102',
          company: 'Innovate Inc',
          jobTitle: 'Product Manager',
          contactType: 'professional',
          tags: JSON.stringify(['partner', 'product', 'collaboration']),
          notes: 'Exploring partnership opportunities. Very responsive.'
        }
      }),
      prisma.contact.create({
        data: {
          userId: demoUser.id,
          firstName: 'Michael',
          lastName: 'Chen',
          email: 'mchen@startupventures.com',
          phone: '+1-555-0103',
          company: 'Startup Ventures',
          jobTitle: 'Investor',
          contactType: 'professional',
          tags: JSON.stringify(['investor', 'vc', 'funding']),
          notes: 'Interested in Series A funding round.'
        }
      }),
      // Personal Contacts
      prisma.contact.create({
        data: {
          userId: demoUser.id,
          firstName: 'Emily',
          lastName: 'Davis',
          email: 'emily.davis@email.com',
          phone: '+1-555-0104',
          contactType: 'personal',
          tags: JSON.stringify(['friend', 'mentor']),
          notes: 'Met at conference last year. Great mentor and advisor.'
        }
      }),
      prisma.contact.create({
        data: {
          userId: demoUser.id,
          firstName: 'Robert',
          lastName: 'Williams',
          email: 'rob.williams@email.com',
          phone: '+1-555-0105',
          contactType: 'personal',
          tags: JSON.stringify(['family-friend', 'networking']),
          notes: 'Family friend with connections in finance industry.'
        }
      })
    ]);

    console.log(`✅ Created ${contacts.length} contacts`);

    // Create meetings
    console.log('Creating meetings...');
    const now = new Date();
    const yesterday = new Date(now.getTime() - 24 * 60 * 60 * 1000);
    const twoDaysAgo = new Date(now.getTime() - 2 * 24 * 60 * 60 * 1000);
    const tomorrow = new Date(now.getTime() + 24 * 60 * 60 * 1000);
    const threeDaysFromNow = new Date(now.getTime() + 3 * 24 * 60 * 60 * 1000);

    const meeting1 = await prisma.meeting.create({
      data: {
        userId: demoUser.id,
        title: 'Initial Discovery Call with TechCorp',
        description: 'First meeting to understand their needs and pain points',
        notes: `# Meeting Notes\n\n## Attendees\n- John Smith (CEO)\n- Tech team lead\n\n## Discussion Points\n- Current infrastructure challenges\n- Budget considerations: $100K-$150K\n- Timeline: Q2 2025\n- Decision committee: 3 people\n\n## Next Steps\n- Send proposal by end of week\n- Schedule technical demo\n- Share case studies`,
        meetingDate: twoDaysAgo,
        duration: 60,
        location: 'Zoom',
        isVirtual: true,
        meetingUrl: 'https://zoom.us/j/example',
        meetingType: 'discovery',
        tags: JSON.stringify(['sales', 'discovery', 'important']),
        contacts: {
          create: [
            {
              contact: { connect: { id: contacts[0].id } }
            }
          ]
        },
        actionItems: {
          create: [
            {
              description: 'Prepare and send detailed proposal',
              dueDate: new Date(now.getTime() + 2 * 24 * 60 * 60 * 1000)
            },
            {
              description: 'Share 3 relevant case studies',
              dueDate: new Date(now.getTime() + 3 * 24 * 60 * 60 * 1000)
            }
          ]
        }
      }
    });

    const meeting2 = await prisma.meeting.create({
      data: {
        userId: demoUser.id,
        title: 'Partnership Discussion - Innovate Inc',
        description: 'Exploring collaboration opportunities',
        notes: `# Partnership Meeting\n\n## Key Points\n- Mutual interest in co-marketing\n- Complementary products\n- Potential revenue share model\n\n## Action Items\n- Draft partnership agreement\n- Schedule follow-up with legal teams`,
        meetingDate: yesterday,
        duration: 45,
        location: 'Coffee Shop Downtown',
        isVirtual: false,
        meetingType: 'partnership',
        tags: JSON.stringify(['partnership', 'business-development']),
        contacts: {
          create: [
            {
              contact: { connect: { id: contacts[1].id } }
            }
          ]
        }
      }
    });

    const meeting3 = await prisma.meeting.create({
      data: {
        userId: demoUser.id,
        title: 'Product Demo - TechCorp',
        description: 'Technical demonstration of platform capabilities',
        meetingDate: tomorrow,
        duration: 90,
        location: 'Zoom',
        isVirtual: true,
        meetingType: 'demo',
        tags: JSON.stringify(['demo', 'technical', 'sales']),
        contacts: {
          create: [
            {
              contact: { connect: { id: contacts[0].id } }
            }
          ]
        }
      }
    });

    console.log(`✅ Created 3 meetings`);

    // Create follow-ups
    console.log('Creating follow-ups...');
    const followUps = await Promise.all([
      prisma.followUp.create({
        data: {
          userId: demoUser.id,
          contactId: contacts[0].id,
          meetingId: meeting1.id,
          title: 'Follow up on proposal submission',
          description: 'Check if John received the proposal and answer any questions',
          priority: 'high',
          status: 'pending',
          followUpDate: new Date(now.getTime() + 24 * 60 * 60 * 1000),
          reminderDate: new Date(now.getTime() + 20 * 60 * 60 * 1000),
          recommendedSecondaryOutreach: 'If no response, send a brief email with key highlights from proposal'
        }
      }),
      prisma.followUp.create({
        data: {
          userId: demoUser.id,
          contactId: contacts[1].id,
          meetingId: meeting2.id,
          title: 'Share partnership draft agreement',
          description: 'Send initial partnership agreement for review',
          priority: 'medium',
          status: 'pending',
          followUpDate: new Date(now.getTime() + 5 * 24 * 60 * 60 * 1000)
        }
      }),
      prisma.followUp.create({
        data: {
          userId: demoUser.id,
          contactId: contacts[2].id,
          title: 'Schedule investor pitch meeting',
          description: 'Book 30-minute intro call to discuss funding opportunities',
          priority: 'high',
          status: 'pending',
          followUpDate: new Date(now.getTime() + 2 * 24 * 60 * 60 * 1000)
        }
      }),
      prisma.followUp.create({
        data: {
          userId: demoUser.id,
          contactId: contacts[3].id,
          title: 'Coffee catch-up with Emily',
          description: 'Monthly mentorship coffee meeting',
          priority: 'low',
          status: 'pending',
          followUpDate: new Date(now.getTime() + 7 * 24 * 60 * 60 * 1000)
        }
      }),
      // Overdue follow-up
      prisma.followUp.create({
        data: {
          userId: demoUser.id,
          contactId: contacts[0].id,
          title: 'Send thank you note',
          description: 'Follow up from previous meeting',
          priority: 'medium',
          status: 'pending',
          followUpDate: new Date(now.getTime() - 24 * 60 * 60 * 1000) // Yesterday
        }
      })
    ]);

    console.log(`✅ Created ${followUps.length} follow-ups`);

    console.log('\n🎉 Seed completed successfully!');
    console.log('\n📧 Demo User Credentials:');
    console.log('   Email: demo@crm.com');
    console.log('   Password: demo1234');
    console.log('\n📊 Seeded Data Summary:');
    console.log(`   - Users: 1`);
    console.log(`   - Contacts: ${contacts.length}`);
    console.log(`   - Meetings: 3`);
    console.log(`   - Follow-ups: ${followUps.length}`);

  } catch (error) {
    console.error('❌ Seed failed:', error);
    throw error;
  }
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
