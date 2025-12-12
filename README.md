# Tamil Video AI - Educational Video Generator

A React Native/Expo application that generates AI-powered educational short videos in Tamil using Google Gemini for script generation and Replicate SDXL for image creation.

## 🎯 Overview

Tamil Video AI is an educational content creation tool that allows users to input topics and automatically generate Tamil educational videos with:
- AI-generated Tamil scripts
- Custom visual content
- Text-to-speech narration
- Multiple visual styles
- Configurable video durations

## 🚀 Features

### Core Functionality
- **Topic Input**: Users can enter any educational topic
- **Visual Styles**: Choose from Realistic, Cartoon, or Watercolor styles
- **Duration Options**: 30, 60, or 90-second videos
- **AI Script Generation**: Powered by Google Gemini API
- **Image Generation**: Using Replicate SDXL Lightning model
- **Tamil Text Display**: Educational content in Tamil language
- **Processing Animation**: Real-time progress tracking

### User Interface
- **Dark Theme**: Modern, professional interface
- **Responsive Design**: Works on web and mobile
- **Form Validation**: User-friendly input handling
- **Navigation Flow**: Smooth transitions between screens
- **Progress Tracking**: Visual feedback during video generation

## 🛠 Tech Stack

### Frontend
- **React Native** with Expo SDK 54
- **TypeScript** for type safety
- **React Hook Form** for form handling
- **AsyncStorage** for data persistence (Expo Go compatible)

### AI Services
- **Google Gemini API** - Tamil script generation
- **Replicate SDXL Lightning** - Image generation
- **Google TTS API** - Tamil text-to-speech (planned)

### Development Tools
- **Metro Bundler** for JavaScript bundling
- **Expo CLI** for development and deployment
- **React Native Web** for web compatibility

## 📁 Project Structure

```
tamil-video-ai/
├── App.tsx                 # Main application component
├── app.json               # Expo configuration
├── package.json           # Dependencies and scripts
├── babel.config.js        # Babel configuration
├── .env                   # Environment variables (API keys)
├── types/
│   └── env.d.ts          # TypeScript environment declarations
├── assets/
│   ├── images/           # App images and icons
│   ├── icon.png          # App icon
│   └── splash-icon.png   # Splash screen
└── lib/ (legacy)
    ├── types.ts          # TypeScript interfaces
    ├── storage.ts        # AsyncStorage utilities
    └── ai-service.ts     # AI API integrations
```

## 🔧 Setup Instructions

### Prerequisites
- Node.js (v16 or higher)
- npm or yarn
- Expo CLI (`npm install -g @expo/cli`)

### Installation
1. **Clone the repository**
   ```bash
   cd tamil-video-ai
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Configure environment variables**
   Create a `.env` file with your API keys:
   ```env
   GEMINI_API_KEY=your_google_gemini_api_key
   GOOGLE_TTS_API_KEY=your_google_tts_api_key
   REPLICATE_API_TOKEN=your_replicate_api_token
   SDXL_MODEL_VERSION=5599ed30703defd1d160a25a63321b4dec97101d98b4674bcc56e41f62f35637
   ```

4. **Start the development server**
   ```bash
   npx expo start
   ```

5. **Access the app**
   - **Web**: Open `http://localhost:8081`
   - **Mobile**: Scan QR code with Expo Go app

## 📱 Usage Guide

### Creating a Video
1. **Launch the app** and tap "🎬 Create Video"
2. **Enter your topic** (e.g., "History of Tamil Literature")
3. **Select visual style** (Realistic, Cartoon, or Watercolor)
4. **Choose duration** (30, 60, or 90 seconds)
5. **Tap "🎬 Generate Video"** to start processing
6. **Watch the progress** as AI generates content
7. **Preview your video** with Tamil text and navigation

### Navigation
- **Home Screen**: Main landing page with create button
- **Create Screen**: Form for video parameters
- **Processing Screen**: Real-time generation progress
- **Player Screen**: Video preview with Tamil content

## 🔌 API Integrations

### Google Gemini API
- **Purpose**: Tamil script generation
- **Endpoint**: `https://generativelanguage.googleapis.com/v1beta/models/gemini-pro:generateContent`
- **Features**: Educational content creation, Tamil language support

### Replicate SDXL Lightning
- **Purpose**: Image generation
- **Model**: `bytedance/sdxl-lightning-4step`
- **Features**: Fast image generation, multiple styles, 9:16 aspect ratio

### Google Text-to-Speech (Planned)
- **Purpose**: Tamil audio narration
- **Features**: Natural Tamil voice synthesis

## 📊 Data Models

### VideoProject Interface
```typescript
interface VideoProject {
  id: string;
  topic: string;
  style: 'realistic' | 'cartoon' | 'watercolor';
  duration: 30 | 60 | 90;
  customPrompt?: string;
  status: 'draft' | 'processing' | 'completed' | 'failed';
  createdAt: string;
}
```

### VideoScene Interface
```typescript
interface VideoScene {
  id: number;
  tamilText: string;
  imagePrompt: string;
  duration: number;
  imagePath?: string;
  audioPath?: string;
}
```

### GeneratedScript Interface
```typescript
interface GeneratedScript {
  title: string;
  scenes: VideoScene[];
}
```

## 🎨 Design Specifications

### Color Scheme
- **Background**: `#111827` (Dark gray)
- **Primary**: `#1D4ED8` (Blue)
- **Text Primary**: `#FFFFFF` (White)
- **Text Secondary**: `#9CA3AF` (Light gray)
- **Cards**: `#374151` (Medium gray)

### Typography
- **Headers**: 24-32px, Bold
- **Body Text**: 16-18px, Regular
- **Captions**: 14-16px, Medium

## 🚧 Current Status

### Working Features ✅
- Complete UI/UX flow
- Form validation and input handling
- Processing animation with progress tracking
- Tamil text display
- Navigation between screens
- Web and mobile compatibility

### In Development 🔄
- Real AI API integration
- Data persistence
- Project history
- Enhanced error handling

### Planned Features 📋
- Video export functionality
- Custom prompt support
- Multiple language support
- Advanced visual effects
- User authentication
- Cloud storage integration

## 🔧 Development Notes

### Architecture Decisions
- **Single File App**: Used `App.tsx` instead of Expo Router for simplicity
- **State Management**: React hooks for local state management
- **Styling**: Inline styles for better web compatibility
- **Navigation**: Custom screen switching logic

### Performance Optimizations
- **Lazy Loading**: Components loaded on demand
- **Efficient Rendering**: Minimal re-renders with proper state management
- **Memory Management**: Cleanup of resources and timers

### Known Issues
- Expo Router compatibility issues (resolved by using standard approach)
- Metro bundler slow compilation (resolved with optimized configuration)
- Touch event warnings in web (harmless development warnings)

## 🤝 Contributing

### Development Workflow
1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Test thoroughly
5. Submit a pull request

### Code Standards
- TypeScript for type safety
- Consistent naming conventions
- Comprehensive error handling
- Performance-conscious implementations

## 📄 License

This project is developed for educational purposes. Please ensure you have proper API keys and follow the terms of service for all integrated APIs.

## 🆘 Support

### Common Issues
- **Expo Welcome Page**: Ensure `package.json` main entry is correct
- **API Errors**: Verify environment variables are set
- **Slow Loading**: Clear Metro bundler cache with `--clear` flag

### Getting Help
- Check the console for error messages
- Verify API key configuration
- Ensure all dependencies are installed
- Test with simplified configurations first

---

**Built with ❤️ for Tamil education and AI-powered content creation**
