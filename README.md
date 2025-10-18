# Project Aura - AI-Powered Hand Gesture Controller

![Project Aura](https://img.shields.io/badge/Project-Aura-blue?style=for-the-badge&logo=react)
![Status](https://img.shields.io/badge/Status-Beta-yellow?style=for-the-badge)
![Tech Stack](https://img.shields.io/badge/Tech-React%20%7C%20MediaPipe%20%7C%20TensorFlow.js-lightblue?style=for-the-badge)

## 🎯 Overview

Project Aura is a cutting-edge web application that demonstrates the future of human-computer interaction through real-time hand gesture control. Built entirely client-side, it showcases the power of modern browser APIs and machine learning models running locally on your device.

> NOTE: Project Aura is currently in BETA testing. Expect occasional bugs, experimental features, and breaking changes. Your feedback is appreciated—please file issues on the repository.

**Note:** This project is currently in the beta testing phase. Some features may not be fully stable.

## ✨ Features

### Core Gestures
- **Pointing**: Control cursor movement with your index finger
- **Pinch**: Grab and drag interactive elements with thumb and index finger
- **Swipe**: Navigate between modes with horizontal swipe gestures
- **Open Palm**: Trigger particle scattering in physics mode

### Interactive Modes
1. **Cursor Mode**: Drag and drop interface with custom cursor
2. **Physics Mode**: Push particles around with your palm
3. **Gallery Mode**: Navigate through images with swipe gestures

### Technical Highlights
- 🔒 **Privacy-First**: All processing happens locally - no data sent anywhere
- ⚡ **Real-time Performance**: 20+ FPS hand tracking with MediaPipe
- 🎨 **Glassmorphism UI**: Modern, futuristic design with electric blue accents
- 📱 **Responsive**: Optimized for desktop browsers

## 🚀 Quick Start
_Beta note: this project is actively being developed; instructions may change._

### Prerequisites
- Modern web browser with camera access
- Node.js 16+ (for development)

### Installation
```bash
# Clone the repository
git clone https://github.com/aumle/Aura.git
cd Aura

# Install dependencies
npm install

# Start development server
npm run dev
```

### Deployment
The app is ready for deployment on any static hosting service:

```bash
# Build for production
npm run build

# Preview production build
npm run preview
```

Deploy the `dist` folder to:
- [Vercel](https://vercel.com)
- [Netlify](https://netlify.com)
- [GitHub Pages](https://pages.github.com)

## 🛠️ Tech Stack

- **Frontend**: React 18 with Vite
- **Machine Learning**: MediaPipe Hands + TensorFlow.js
- **Styling**: CSS3 with Glassmorphism design
- **Deployment**: Static hosting ready

## 🎮 How to Use

1. **Start**: Click "Start Experience" and allow camera access
2. **Point**: Extend your index finger to control the cursor
3. **Pinch**: Bring thumb and index finger together to grab objects
4. **Swipe**: Move your hand left/right to switch modes
5. **Open Palm**: Hold your palm open in physics mode to scatter particles

## 🏗️ Architecture

```
src/
├── components/
│   ├── WebcamHandTracker.jsx    # Main ML processing
│   ├── Playground.jsx           # Cursor mode interactions
│   ├── PhysicsPlayground.jsx    # Particle physics system
│   ├── GalleryMode.jsx          # Image gallery with gestures
│   ├── Onboarding.jsx           # Welcome flow
│   ├── ModeSwitcher.jsx         # Mode selection UI
│   ├── FPSCounter.jsx           # Performance monitoring
│   └── ProjectInfo.jsx          # Tech stack display
├── utils/
│   └── gestureUtils.js          # Gesture recognition logic
└── App.jsx                      # Main application
```

## 🎯 Success Metrics

- ✅ **Performance**: Maintains 20+ FPS on standard laptops
- ✅ **Usability**: Users can interact within 10 seconds
- ✅ **Visual Appeal**: "Wow factor" achieved with smooth animations
- ✅ **Technical**: Clean, documented code ready for portfolio

## 🤝 Contributing

This project was built as a hackathon demonstration. Feel free to fork and extend with additional features:

- Custom gesture recognition
- Multi-hand support
- Mobile optimization
- Additional interactive modes

## 📄 License

MIT License - feel free to use this project for your own portfolio or learning!

## 🙏 Acknowledgments

- MediaPipe team for the excellent hand tracking model
- TensorFlow.js for client-side ML capabilities
- React team for the amazing framework
- Vite for lightning-fast development experience

---

**Built with ❤️ for the future of human-computer interaction**
