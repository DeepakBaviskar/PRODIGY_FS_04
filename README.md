# Real-Time Chat Application

A modern, full-stack real-time chat application built with Next.js 16, Supabase, and TypeScript. Features public chat rooms, private messaging, user presence tracking, and real-time updates.

![License](https://img.shields.io/badge/license-MIT-blue.svg)
![Next.js](https://img.shields.io/badge/Next.js-16-black)
![TypeScript](https://img.shields.io/badge/TypeScript-5.0-blue)
![Supabase](https://img.shields.io/badge/Supabase-Realtime-green)

## Features

### Core Functionality
- **User Authentication**: Secure email/password authentication with Supabase Auth
- **Public Chat Rooms**: Join and participate in public channels
- **Private Messaging**: One-on-one conversations with other users
- **Real-Time Updates**: Instant message delivery using Supabase real-time subscriptions
- **User Presence**: Live online/offline status indicators
- **Message History**: Browse past conversations and chat history
- **Unread Indicators**: Visual badges for unread messages
- **Read Receipts**: Automatic message read status tracking

### Technical Features
- **Row Level Security (RLS)**: Database-level security policies
- **Responsive Design**: Mobile-first UI that works on all devices
- **Type Safety**: Full TypeScript coverage
- **Modern UI**: Clean interface with Tailwind CSS v4
- **Optimistic Updates**: Instant UI feedback with server reconciliation
- **Session Management**: Automatic token refresh and session handling

## Tech Stack

- **Framework**: [Next.js 16](https://nextjs.org/) with App Router
- **Language**: [TypeScript](https://www.typescriptlang.org/)
- **Database**: [Supabase](https://supabase.com/) (PostgreSQL)
- **Real-Time**: Supabase Real-time Subscriptions
- **Authentication**: Supabase Auth
- **Styling**: [Tailwind CSS v4](https://tailwindcss.com/)
- **UI Components**: [shadcn/ui](https://ui.shadcn.com/)
- **Icons**: [Lucide React](https://lucide.dev/)

## Prerequisites

Before you begin, ensure you have the following installed:
- **Node.js** 18.x or higher
- **npm** or **yarn** or **pnpm**
- **Supabase Account** (free tier available at [supabase.com](https://supabase.com))

## Getting Started

### 1. Clone the Repository

```bash
git clone https://github.com/DeepakBaviskar/PRODIGY_FS_04.git
cd realtime-chat-app
```

### 2. Install Dependencies

```bash
npm install
# or
yarn install
# or
pnpm install
```

### 3. Set Up Supabase

#### Create a Supabase Project
1. Go to [supabase.com](https://supabase.com) and create a new project
2. Wait for the project to be provisioned (takes ~2 minutes)
3. Navigate to **Project Settings** → **API**
4. Copy your project URL and anon/public key

#### Run Database Migrations
The project includes SQL scripts in the `scripts/` directory. Run them in order:

1. Open your Supabase project dashboard
2. Navigate to **SQL Editor**
3. Execute each script in numerical order:
   - `001_create_profiles_table.sql`
   - `002_create_chat_rooms_table.sql`
   - `003_create_room_messages_table.sql`
   - `004_create_private_messages_table.sql`
   - `005_create_user_presence_table.sql`
   - `006_create_trigger_for_profiles.sql`
   - `007_seed_default_rooms.sql`

Alternatively, if using the v0 environment, these scripts will run automatically.

### 4. Configure Environment Variables

Create a `.env.local` file in the root directory:

```env
NEXT_PUBLIC_SUPABASE_URL=your_supabase_project_url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key
NEXT_PUBLIC_DEV_SUPABASE_REDIRECT_URL=http://localhost:3000
```

Replace the placeholder values with your actual Supabase credentials from Step 3.

### 5. Run the Development Server

```bash
npm run dev
# or
yarn dev
# or
pnpm dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser to see the application.

## Project Structure

```
realtime-chat-app/
├── app/                          # Next.js app directory
│   ├── api/                      # API routes
│   │   └── presence/             # User presence endpoints
│   ├── auth/                     # Authentication pages
│   │   ├── login/                # Login page
│   │   ├── sign-up/              # Sign-up page
│   │   └── check-email/          # Email verification page
│   ├── chat/                     # Chat room pages
│   ├── messages/                 # Private messaging pages
│   ├── layout.tsx                # Root layout
│   ├── page.tsx                  # Home/landing page
│   └── globals.css               # Global styles
├── components/                   # React components
│   ├── chat/                     # Chat-related components
│   │   ├── chat-layout.tsx       # Main chat layout
│   │   ├── chat-room.tsx         # Chat room view
│   │   ├── message-input.tsx     # Message input field
│   │   ├── message-list.tsx      # Message display list
│   │   ├── online-users.tsx      # Online users sidebar
│   │   ├── room-list.tsx         # Room navigation
│   │   └── user-menu.tsx         # User dropdown menu
│   ├── messages/                 # Private messaging components
│   │   ├── conversation-view.tsx # 1-on-1 conversation
│   │   ├── messages-layout.tsx   # Messages page layout
│   │   └── user-list.tsx         # User list sidebar
│   └── ui/                       # Reusable UI components
├── lib/                          # Utility functions and hooks
│   ├── hooks/                    # Custom React hooks
│   │   ├── use-presence.ts       # User presence tracking
│   │   └── use-presence-subscription.ts
│   └── supabase/                 # Supabase client utilities
│       ├── client.ts             # Browser client
│       ├── server.ts             # Server client
│       └── proxy.ts              # Middleware helper
├── scripts/                      # Database migration scripts
│   ├── 001_create_profiles_table.sql
│   ├── 002_create_chat_rooms_table.sql
│   ├── 003_create_room_messages_table.sql
│   ├── 004_create_private_messages_table.sql
│   ├── 005_create_user_presence_table.sql
│   ├── 006_create_trigger_for_profiles.sql
│   └── 007_seed_default_rooms.sql
├── proxy.ts                      # Next.js middleware
├── next.config.mjs               # Next.js configuration
├── tsconfig.json                 # TypeScript configuration
└── package.json                  # Project dependencies
```

## Database Schema

### Tables

#### `profiles`
User profile information linked to Supabase Auth.
- `id` (uuid, primary key) - References auth.users
- `username` (text, unique) - User's unique username
- `display_name` (text) - Display name
- `avatar_url` (text, nullable) - Profile picture URL
- `created_at` (timestamp)
- `updated_at` (timestamp)

#### `chat_rooms`
Public chat room definitions.
- `id` (uuid, primary key)
- `name` (text, unique) - Room name
- `description` (text, nullable) - Room description
- `created_at` (timestamp)

#### `room_messages`
Messages sent in public chat rooms.
- `id` (uuid, primary key)
- `room_id` (uuid, foreign key → chat_rooms)
- `user_id` (uuid, foreign key → profiles)
- `content` (text) - Message content
- `created_at` (timestamp)

#### `private_messages`
One-on-one private messages between users.
- `id` (uuid, primary key)
- `sender_id` (uuid, foreign key → profiles)
- `recipient_id` (uuid, foreign key → profiles)
- `content` (text) - Message content
- `is_read` (boolean) - Read status
- `created_at` (timestamp)

#### `user_presence`
Tracks online/offline status of users.
- `user_id` (uuid, primary key, foreign key → profiles)
- `is_online` (boolean) - Online status
- `last_seen` (timestamp) - Last activity timestamp

### Row Level Security (RLS)

All tables have RLS enabled with policies that:
- Allow users to read public data (rooms, messages, profiles)
- Allow users to insert their own data
- Allow users to update only their own data
- Prevent unauthorized data modification

## Key Features Explained

### Real-Time Messaging

Messages are delivered instantly using Supabase Real-time subscriptions:
- Subscribe to `postgres_changes` on `room_messages` and `private_messages` tables
- Automatic UI updates when new messages arrive
- No polling required - true push notifications

### User Presence

The app tracks user online/offline status:
- Heartbeat mechanism updates presence every 30 seconds
- Automatic offline detection on page close/navigate away
- Visual indicators next to user avatars
- Real-time presence subscription for instant status updates

### Authentication Flow

1. Users sign up with email/password
2. Email confirmation sent via Supabase Auth
3. Users click confirmation link
4. Profile automatically created via database trigger
5. Session managed with HTTP-only cookies
6. Automatic token refresh via middleware

## Deployment

### Deploy to Vercel

The easiest way to deploy this Next.js app is using [Vercel](https://vercel.com):

1. Push your code to GitHub
2. Import your repository in Vercel
3. Add environment variables in Vercel dashboard:
   - `NEXT_PUBLIC_SUPABASE_URL`
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY`
4. Deploy

[![Deploy with Vercel](https://vercel.com/button)](https://vercel.com/new/clone?repository-url=https://github.com/yourusername/realtime-chat-app)

### Post-Deployment Configuration

After deploying, update your Supabase project:
1. Go to **Authentication** → **URL Configuration**
2. Add your Vercel domain to **Site URL**
3. Add `https://your-domain.vercel.app/**` to **Redirect URLs**

## Development

### Available Scripts

```bash
# Start development server
npm run dev

# Build for production
npm run build

# Start production server
npm run start

# Run linting
npm run lint
```

### Code Style

This project uses:
- **TypeScript** for type safety
- **ESLint** for code linting
- **Prettier** (recommended) for code formatting

## Troubleshooting

### Environment Variables Not Found
**Problem**: Error message about missing Supabase URL/Key

**Solution**: 
- Ensure `.env.local` exists in root directory
- Verify environment variables start with `NEXT_PUBLIC_`
- Restart development server after adding environment variables

### Messages Not Updating in Real-Time
**Problem**: Messages don't appear without page refresh

**Solution**:
- Check that Realtime is enabled in Supabase (Project Settings → API → Realtime)
- Verify RLS policies allow reading new data
- Check browser console for WebSocket connection errors

### Authentication Errors
**Problem**: Cannot sign up or log in

**Solution**:
- Verify email confirmation is enabled in Supabase Auth settings
- Check that redirect URLs are configured correctly
- Ensure database trigger for profile creation ran successfully

### Database Connection Issues
**Problem**: Cannot connect to Supabase

**Solution**:
- Verify project URL and anon key are correct
- Check that Supabase project is active (not paused)
- Ensure database migrations ran successfully

## Security Considerations

- All database access is protected by Row Level Security (RLS)
- Authentication tokens stored in HTTP-only cookies
- User passwords never stored directly (handled by Supabase Auth)
- SQL injection prevented through parameterized queries
- XSS protection through React's built-in escaping

## Performance Optimization

- Server Components used for initial page loads
- Client Components only for interactive features
- Real-time subscriptions only active when needed
- Automatic cleanup of subscriptions on unmount
- Optimized database queries with proper indexes

## Contributing

Contributions are welcome! Please follow these steps:

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add some amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

### Contribution Guidelines

- Follow the existing code style
- Write meaningful commit messages
- Add tests for new features
- Update documentation as needed
- Ensure all tests pass before submitting PR

## License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## Acknowledgments

- [Next.js](https://nextjs.org/) - React framework
- [Supabase](https://supabase.com/) - Backend infrastructure
- [shadcn/ui](https://ui.shadcn.com/) - UI component library
- [Tailwind CSS](https://tailwindcss.com/) - Utility-first CSS framework
- [Lucide](https://lucide.dev/) - Beautiful icon library

## Support

For support, email support@example.com or open an issue in the GitHub repository.

## Roadmap

- [ ] File/image sharing in messages
- [ ] Voice/video calling
- [ ] Message reactions and emojis
- [ ] Message editing and deletion
- [ ] User blocking and reporting
- [ ] Push notifications
- [ ] Mobile app (React Native)
- [ ] Message search functionality
- [ ] User roles and permissions
- [ ] Custom chat room themes

---

**Built with ❤️ using Next.js and Supabase**
```
