SentinelAI – Cybersecurity Monitoring Platform

A full-stack cybersecurity monitoring platform for security event ingestion, threat detection, risk scoring, and incident management.

Live Demo

https://sentinel-ai-security-platform-ten.vercel.app

GitHub Repository

https://github.com/ayesha-0717/sentinel-ai-security-platform

Features

- Secure user authentication and registration
- Security monitoring dashboard
- Security event explorer
- Threat detection
- Automated risk scoring
- High-risk incident creation
- Rule-based incident analysis
- Incident reports and CSV export
- Seven-day threat activity monitoring
- Supabase Row Level Security

Technology Stack

- Next.js 16
- React and TypeScript
- Tailwind CSS
- Supabase PostgreSQL and Authentication
- Zod
- Recharts
- Lucide React
- Vercel
- Git and GitHub

Getting Started

Clone the repository

git clone https://github.com/ayesha-0717/sentinel-ai-security-platform.git
cd sentinel-ai-security-platform

Install dependencies

npm install

Configure environment variables

Create ".env.local" in the project root:

NEXT_PUBLIC_SUPABASE_URL=your_supabase_project_url
NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=your_supabase_publishable_key

Never commit private credentials or ".env.local".

Run locally

npm run dev

Visit http://localhost:3000.

Production build

npm run build

Security

- Authenticated API routes
- User-specific database access
- Supabase Row Level Security
- Zod request validation
- Risk-based incident prioritization

Incident Analysis

The current incident analysis uses a deterministic, rule-based engine to provide explanations, risk assessments, and investigation recommendations. Analysts should verify findings before taking action.

Future Enhancements

- Threat intelligence integration
- Advanced anomaly detection
- Expanded audit logging
- Advanced incident response automation

Author

Developed as a full-stack cybersecurity portfolio project.

SentinelAI — Monitor. Detect. Respond.