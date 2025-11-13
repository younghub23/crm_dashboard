# CRM Platform - Contact & Meeting Management System

A sophisticated, easy-to-use Contact Relationship Management (CRM) platform for personal and professional contact management with emphasis on meeting documentation and follow-up tracking.

## 🎯 Features

### Core Features
- **Contact Management**: Organize personal and professional contacts with detailed profiles
- **Meeting Documentation**: Create and document meetings with text or voice input
- **Follow-up Tracking**: Never miss a follow-up with priority-based task management
- **Dashboard**: At-a-glance view of upcoming meetings and follow-ups
- **Voice-to-Text**: Hands-free meeting note-taking with Web Speech API
- **Search & Filter**: Quickly find contacts and meetings
- **Secure Authentication**: JWT-based authentication with bcrypt password hashing

### Tech Stack

**Backend:**
- Node.js + Express
- Prisma ORM
- SQLite (development) / PostgreSQL (production)
- JWT for authentication
- Bcrypt for password hashing
- Express Validator for input validation

**Frontend:**
- React 18
- React Router v6
- TailwindCSS (custom blue/silver theme)
- Zustand for state management
- Axios for API calls
- Day.js for date handling
- React Hot Toast for notifications
- Lucide React for icons

## 🚀 Quick Start

### Prerequisites
- Node.js (v16 or higher)
- npm or yarn

### Installation

1. **Clone the repository**
```bash
git clone <repository-url>
cd crm_dashboard
```

2. **Backend Setup**
```bash
cd backend
npm install

# Create .env file
cp .env.example .env

# Generate Prisma client
npm run prisma:generate

# Run migrations
npm run prisma:migrate

# Seed database with demo data
npm run seed
```

3. **Frontend Setup**
```bash
cd ../frontend
npm install

# Create .env file (optional)
# VITE_API_URL=http://localhost:5000/api
```

4. **Start Development Servers**

In one terminal (Backend):
```bash
cd backend
npm run dev
```

In another terminal (Frontend):
```bash
cd frontend
npm run dev
```

5. **Access the Application**
- Frontend: http://localhost:3000
- Backend API: http://localhost:5000

### Demo Credentials
```
Email: demo@crm.com
Password: demo1234
```

## 📁 Project Structure

```
crm_dashboard/
├── backend/
│   ├── prisma/
│   │   └── schema.prisma          # Database schema
│   ├── src/
│   │   ├── config/
│   │   │   └── database.js        # Prisma client configuration
│   │   ├── controllers/           # Route controllers
│   │   │   ├── auth.controller.js
│   │   │   ├── contact.controller.js
│   │   │   ├── meeting.controller.js
│   │   │   ├── followup.controller.js
│   │   │   └── dashboard.controller.js
│   │   ├── middleware/            # Custom middleware
│   │   │   ├── auth.js
│   │   │   ├── errorHandler.js
│   │   │   └── validation.js
│   │   ├── routes/                # API routes
│   │   │   ├── auth.routes.js
│   │   │   ├── contact.routes.js
│   │   │   ├── meeting.routes.js
│   │   │   ├── followup.routes.js
│   │   │   └── dashboard.routes.js
│   │   ├── seed.js                # Database seeder
│   │   └── server.js              # Express app entry point
│   ├── .env.example
│   └── package.json
│
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   │   └── Layout/            # Layout components
│   │   ├── lib/
│   │   │   └── api.js             # Axios API client
│   │   ├── pages/                 # Page components
│   │   │   ├── Auth/
│   │   │   ├── Dashboard/
│   │   │   ├── Contacts/
│   │   │   ├── Meetings/
│   │   │   ├── FollowUps/
│   │   │   └── Profile/
│   │   ├── store/
│   │   │   └── authStore.js       # Zustand auth store
│   │   ├── App.jsx                # Main app component
│   │   ├── main.jsx               # React entry point
│   │   └── index.css              # Global styles
│   ├── index.html
│   ├── vite.config.js
│   ├── tailwind.config.js
│   └── package.json
│
└── README.md
```

## 🔐 Security Features

- **Password Hashing**: Bcrypt with 12 rounds
- **JWT Authentication**: Secure token-based authentication
- **Input Validation**: Express Validator for all inputs
- **Input Sanitization**: XSS prevention
- **CORS**: Configured for specific origins
- **Rate Limiting**: API rate limiting to prevent abuse
- **Helmet**: Security headers
- **HTTPS Ready**: SSL/TLS support for production

## 📊 Database Schema

### Users
- Authentication and profile information
- One-to-many relationship with contacts, meetings, and follow-ups

### Contacts
- Personal and professional contact information
- Tags, notes, and privacy settings
- Many-to-many relationship with meetings

### Meetings
- Meeting details, notes, and metadata
- Support for virtual and physical meetings
- Voice note transcription support
- Related action items

### Follow-ups
- Task tracking with priority levels
- Reminder system
- Secondary outreach recommendations

### Action Items
- Meeting-related tasks
- Completion tracking

## 🎨 Design System

### Color Palette
- **Primary Blue**: `#2C5F9F` (Professional and trustworthy)
- **Silver/Gray**: `#C0C0C0`, `#E8E8E8` (Clean and modern)
- **Success**: Green shades
- **Warning**: Yellow/Orange shades
- **Danger**: Red shades

### Components
- Custom button styles (primary, secondary, outline)
- Form inputs with consistent styling
- Card components for content grouping
- Badge system for status indicators
- Responsive grid layouts

## 📱 Features Detail

### Contact Management
- Add/Edit/Delete contacts
- Differentiate between personal and professional
- Search and filter by name, email, company
- Track meeting history per contact
- View pending follow-ups per contact

### Meeting Documentation
- **Text Entry**: Rich text editor for notes
- **Voice Entry**: Web Speech API integration for hands-free note-taking
- Date/time with timezone support
- Duration tracking
- Virtual vs. physical meeting designation
- Attendee management
- Action items with checkboxes
- Auto-save functionality

### Follow-up System
- Priority levels (Low, Medium, High, Urgent)
- Due date tracking
- Overdue indicators
- Reminder scheduling
- Secondary outreach recommendations
- Completion tracking
- Contact and meeting association

### Dashboard
- Upcoming follow-ups (next 7 days)
- Overdue follow-ups with alerts
- Upcoming meetings
- Recent activity
- Statistics overview
- Priority-based organization

## 🔧 API Endpoints

See [API_DOCUMENTATION.md](./API_DOCUMENTATION.md) for detailed API documentation.

**Base URL**: `http://localhost:5000/api`

### Authentication
- `POST /auth/register` - Register new user
- `POST /auth/login` - Login user
- `GET /auth/me` - Get current user
- `PUT /auth/profile` - Update profile
- `PUT /auth/change-password` - Change password

### Contacts
- `GET /contacts` - Get all contacts (with filters)
- `GET /contacts/:id` - Get single contact
- `POST /contacts` - Create contact
- `PUT /contacts/:id` - Update contact
- `DELETE /contacts/:id` - Delete contact
- `GET /contacts/stats` - Get contact statistics

### Meetings
- `GET /meetings` - Get all meetings
- `GET /meetings/:id` - Get single meeting
- `POST /meetings` - Create meeting
- `PUT /meetings/:id` - Update meeting
- `DELETE /meetings/:id` - Delete meeting
- `PUT /meetings/:meetingId/action-items/:actionItemId` - Update action item

### Follow-ups
- `GET /follow-ups` - Get all follow-ups
- `GET /follow-ups/:id` - Get single follow-up
- `POST /follow-ups` - Create follow-up
- `PUT /follow-ups/:id` - Update follow-up
- `DELETE /follow-ups/:id` - Delete follow-up
- `POST /follow-ups/:id/complete` - Mark as complete
- `GET /follow-ups/stats` - Get follow-up statistics

### Dashboard
- `GET /dashboard/overview` - Get dashboard overview
- `GET /dashboard/timeline` - Get activity timeline
- `GET /dashboard/activity` - Get activity summary

## 🧪 Testing

### Running Tests
```bash
cd backend
npm test
```

### Manual Testing
1. Register a new account
2. Create contacts (both personal and professional)
3. Schedule meetings with contacts
4. Document meetings using text or voice input
5. Create follow-ups from meetings
6. Test dashboard views and filters
7. Complete follow-ups and verify status updates

## 🚢 Production Deployment

### Backend Deployment
1. Set `NODE_ENV=production` in environment
2. Update `DATABASE_URL` to PostgreSQL connection string
3. Change Prisma provider to `postgresql` in schema.prisma
4. Run migrations: `npx prisma migrate deploy`
5. Set secure `JWT_SECRET`
6. Configure CORS for production domain
7. Enable HTTPS/TLS

### Frontend Deployment
1. Build the frontend: `npm run build`
2. Set `VITE_API_URL` to production API URL
3. Deploy to static hosting (Vercel, Netlify, etc.)
4. Configure environment variables

### Database Migration
To migrate from SQLite to PostgreSQL:
```bash
# Update schema.prisma datasource to postgresql
# Update DATABASE_URL in .env
npx prisma migrate dev
npm run seed  # If you want demo data
```

## 🔮 Future Enhancements

### Phase 2 Features
- [ ] Communication integration (Gmail, Outlook, SMS, WhatsApp)
- [ ] Email templates for follow-ups
- [ ] Calendar sync (Google Calendar, Outlook)
- [ ] Advanced reporting and analytics
- [ ] Export functionality (CSV, PDF)
- [ ] Team collaboration features
- [ ] Mobile app (React Native)
- [ ] Two-factor authentication (2FA)
- [ ] Custom tags and categories
- [ ] File attachments for meetings
- [ ] Meeting templates
- [ ] Bulk operations

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Commit your changes
4. Push to the branch
5. Create a Pull Request

## 📄 License

MIT License

## 👥 Support

For issues and questions:
- Create an issue on GitHub
- Check existing documentation
- Review API documentation

## 🎉 Acknowledgments

Built with modern web technologies and best practices for security, performance, and user experience.

---

**Note**: This is an MVP (Minimum Viable Product) with core features implemented. Future enhancements will add communication integrations and advanced features.
