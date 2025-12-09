# Generator README AI - Frontend

A modern Next.js frontend application for generating professional project documentation using AI. Users answer a series of structured questions, and GPT generates comprehensive README files.

## 📋 Features

- 🎯 **Interactive Q&A Workflow** - 7-step questionnaire for complete project specification
- 📝 **Real-time Preview** - See project definition as you fill forms
- 🔍 **Conflict Detection** - Automatic validation of project configuration
- 📊 **Test Planning** - Auto-generate comprehensive test plans
- 💾 **State Management** - Zustand-based persistent project state
- 📱 **Responsive Design** - Works seamlessly on desktop and mobile
- 🎨 **Modern UI** - Tailwind CSS + clean component architecture

## 🛠️ Tech Stack

- **Framework**: Next.js 15+ (App Router)
- **Language**: TypeScript (strict mode)
- **Styling**: Tailwind CSS
- **State**: Zustand
- **Markdown**: react-markdown
- **Dev Tools**: ESLint, Prettier, TypeScript

## 🚀 Quick Start

```bash
# Install dependencies
npm install

# Set environment variables
echo "NEXT_PUBLIC_BACKEND_URL=http://localhost:3001" > .env.local

# Start development server
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) to see the application.

## 📖 Documentation

See [full documentation](./docs/README.md) for:
- Project structure
- Workflow steps
- State management
- Deployment guides
- Contributing guidelines

## 🚢 Deployment

**Vercel** (recommended):
```bash
npm install -g vercel
vercel
```

**Railway**, **Netlify**, **Fly.io** also supported.

## 📄 License

MIT - See LICENSE file

## Deploy on Vercel

The easiest way to deploy your Next.js app is to use the [Vercel Platform](https://vercel.com/new?utm_medium=default-template&filter=next.js&utm_source=create-next-app&utm_campaign=create-next-app-readme) from the creators of Next.js.

Check out our [Next.js deployment documentation](https://nextjs.org/docs/app/building-your-application/deploying) for more details.
