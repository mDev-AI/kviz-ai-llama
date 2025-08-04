# Quiz AI with Llama

A modern quiz application that uses AI (Llama 3) to generate questions and evaluate answers. Built with React, Node.js, and Prisma.

## Features

- 🤖 AI-powered question generation using Llama 3
- 📚 Multiple subjects support
- 🎯 Real-time answer evaluation with AI scoring
- 🏆 Points system and user progress tracking
- 🔐 User authentication and authorization
- 📱 Responsive design with Tailwind CSS
- ⚡ Optimized for CPU performance

## Tech Stack

### Backend
- **Node.js** with Express
- **Prisma** ORM with SQLite
- **JWT** authentication
- **Ollama** integration for AI (Llama 3)

### Frontend
- **React** with TypeScript
- **Vite** build tool
- **React Router** for navigation
- **Tailwind CSS** for styling
- **Axios** for API calls

## Prerequisites

- Node.js 18+ 
- Ollama with Llama 3 model installed
- Git

## Installation

1. **Clone the repository**
   ```bash
   git clone git@github.com:mDev-AI/kviz-ai-llama.git
   cd kviz-ai-llama
   ```

2. **Install backend dependencies**
   ```bash
   cd backend
   npm install
   ```

3. **Install frontend dependencies**
   ```bash
   cd ../frontend
   npm install
   ```

4. **Set up the database**
   ```bash
   cd ../backend
   npx prisma migrate dev
   npx prisma db seed
   ```

5. **Configure environment variables**
   
   Create `.env` file in the backend directory:
   ```env
   JWT_SECRET=your-secret-key-here
   OLLAMA_BASE_URL=http://localhost:11434
   CORS_ORIGIN=http://localhost:5173
   ```

## Running the Application

### Start Ollama with Llama 3
```bash
ollama run llama3
```

### Start the Backend
```bash
cd backend
npm start
```
The backend will run on `http://localhost:3000`

### Start the Frontend
```bash
cd frontend
npm run dev
```
The frontend will run on `http://localhost:5173`

## Usage

1. **Register/Login**: Create an account or log in
2. **Select Subject**: Choose from available subjects
3. **Start Quiz**: Click "Start quiz" to generate AI questions
4. **Answer Questions**: Select your answers from multiple choice options
5. **Get Feedback**: Receive AI-evaluated scores and correct answers
6. **Track Progress**: View your points and quiz history

## API Endpoints

### Authentication
- `POST /api/auth/register` - User registration
- `POST /api/auth/login` - User login

### Subjects
- `GET /api/subjects` - Get all subjects

### Quizzes
- `POST /api/quiz/start` - Start a new quiz
- `POST /api/quiz/answer` - Submit an answer

### User
- `GET /api/user/profile` - Get user profile
- `PUT /api/user/profile` - Update user profile

## Performance Optimizations

- **Question Count**: Limited to 3 questions for faster CPU performance
- **Token Limits**: AI responses capped at 700 tokens
- **Model Optimization**: Temperature 0.2, top_p 0.9 for consistent output
- **Keep Alive**: Model kept hot for 5 minutes between requests
- **Timeout Management**: 2-minute timeout with fallback mechanism

## Development

### Backend Development
```bash
cd backend
npm run dev  # Start with nodemon
```

### Frontend Development
```bash
cd frontend
npm run dev  # Start Vite dev server
```

### Database Management
```bash
cd backend
npx prisma studio  # Open Prisma Studio
npx prisma migrate dev  # Run migrations
npx prisma db seed  # Seed database
```

## Project Structure

```
kviz-ai-llama/
├── backend/
│   ├── app/
│   │   ├── controllers/
│   │   ├── middleware/
│   │   ├── routes/
│   │   ├── services/
│   │   └── utils/
│   ├── prisma/
│   └── package.json
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   ├── context/
│   │   ├── lib/
│   │   └── pages/
│   └── package.json
└── README.md
```

## Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add some amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## License

This project is licensed under the MIT License - see the LICENSE file for details.

## Support

For support, email support@mdev-ai.com or create an issue in the GitHub repository. 