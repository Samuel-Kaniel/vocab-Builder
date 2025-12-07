# Vocab Builder

A comprehensive vocabulary learning platform built with React (TypeScript) frontend and Spring Boot backend. The application helps users expand their English vocabulary through interactive word discovery, quizzes, and progress tracking.

## 🚀 Features

- **Interactive Word Carousel**: Discover new words with definitions and examples
- **Quiz System**: Test your knowledge with multiple-choice questions
- **Progress Tracking**: View your quiz history and statistics on the dashboard
- **Dark/Light Theme**: Toggle between themes for comfortable viewing
- **Responsive Design**: Works seamlessly on desktop and mobile devices
- **Mobile App Support**: Can be converted to iOS and Android apps using Capacitor

## 📋 Prerequisites

Before running the application, ensure you have the following installed:

- **Node.js** (v16 or higher) - [Download](https://nodejs.org/)
- **npm** (comes with Node.js) or **yarn**
- **Java JDK** (v11 or higher) - For backend (optional, if using backend)
- **Maven** (v3.6 or higher) - For backend (optional, if using backend)

## 🛠️ Installation & Setup

### 1. Clone the Repository

```bash
git clone <your-gitlab-repo-url>
cd projswe
```

### 2. Install Frontend Dependencies

```bash
cd frontend
npm install
```

### 3. (Optional) Backend Setup

If you want to run the backend:

```bash
# From the root directory
mvn clean install
```

## ▶️ Running the Application

### Frontend Only (Recommended for Quick Start)

The frontend can run standalone with mock authentication:

```bash
cd frontend
npm run dev
```

The application will be available at: **http://localhost:3000**

**Test Credentials:**
- Username: `admin`
- Password: `admin`

### Frontend with Backend

1. **Start the Backend** (from root directory):
   ```bash
   mvn spring-boot:run
   ```
   Backend runs on: `http://localhost:4327`

2. **Start the Frontend** (in a new terminal):
   ```bash
   cd frontend
   npm run dev
   ```
   Frontend runs on: `http://localhost:3000`

## 📱 Building for Production

### Web Build

```bash
cd frontend
npm run build
```

The production build will be in the `frontend/dist` directory.

### Preview Production Build

```bash
cd frontend
npm run preview
```

## 📱 Mobile App (iOS/Android)

### Prerequisites for Mobile

- **iOS**: macOS with Xcode installed
- **Android**: Android Studio installed

### Building Mobile Apps

1. **Build the web app:**
   ```bash
   cd frontend
   npm run build
   ```

2. **Sync with native platforms:**
   ```bash
   npm run cap:sync
   ```

3. **Open in native IDE:**
   ```bash
   # For iOS
   npm run cap:open:ios
   
   # For Android
   npm run cap:open:android
   ```

See `frontend/APP_README.md` for detailed mobile app instructions.

## 🗂️ Project Structure

```
projswe/
├── frontend/                 # React TypeScript frontend
│   ├── src/
│   │   ├── components/      # Reusable components
│   │   ├── pages/           # Page components
│   │   ├── services/        # API services
│   │   ├── contexts/        # React contexts
│   │   ├── utils/           # Utility functions
│   │   └── types/           # TypeScript types
│   ├── public/              # Static assets
│   └── package.json
├── src/                     # Spring Boot backend (Java)
│   └── main/java/com/vocabbuilder/
└── README.md
```

## 🎯 Key Features Explained

### Word Carousel
- Located at the top of the home page
- Navigate with Previous/Next buttons
- Swipe support on mobile devices
- Keyboard navigation (arrow keys)
- Auto-loads 5 random words

### Quiz System
- 10 multiple-choice questions per quiz
- Instant feedback on completion
- Results saved to dashboard
- Progress tracking

### Dashboard
- View quiz history
- See statistics (average score, total quizzes)
- Track learning progress

## 🔧 Configuration

### API Configuration

The frontend uses mock data by default when running standalone. To connect to a backend:

1. Create a `.env` file in the `frontend` directory:
   ```
   VITE_API_URL=http://localhost:4327/api
   ```

2. For mobile apps, update the API URL in `frontend/src/services/api.ts`

## 🧪 Testing

### Frontend Tests
```bash
cd frontend
npm run lint
```

## 📝 Available Scripts

### Frontend Scripts

- `npm run dev` - Start development server
- `npm run build` - Build for production
- `npm run preview` - Preview production build
- `npm run lint` - Run ESLint

### Mobile Scripts

- `npm run cap:sync` - Sync web assets to native platforms
- `npm run cap:open:ios` - Open iOS project in Xcode
- `npm run cap:open:android` - Open Android project in Android Studio

## 🐛 Troubleshooting

### Port Already in Use

If port 3000 is already in use:
```bash
# Kill the process using port 3000
lsof -ti:3000 | xargs kill -9
```

### Module Not Found Errors

```bash
cd frontend
rm -rf node_modules package-lock.json
npm install
```

### Backend Connection Issues

- Ensure backend is running on `http://localhost:4327`
- Check CORS settings in backend
- Verify API endpoints match frontend expectations

## 📄 License

This project is part of a software engineering course.

## 👥 Contributors

- Your Name/Team

## 📞 Support

For issues or questions, please create an issue in the GitLab repository.

---

**Happy Learning! 📚✨**

