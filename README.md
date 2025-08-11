# 🎵 Voicing Generator

A sophisticated jazz harmony tool for generating 3-note voicings across all 12 keys and 4 major scale families. Built with modern React and designed for musicians, composers, and jazz theory students.

## ✨ Features

### Core Functionality
- **Complete 12-Key Transposition** - Generate voicings in all chromatic keys
- **4 Scale Families** - Major, Melodic Minor, Harmonic Minor, Harmonic Major
- **28 Modes Total** - All 7 modes per scale family
- **Rootless Voicings** - Professional 3-note combinations without the root
- **Guide Tone Analysis** - Identifies and highlights 3rd and 7th intervals
- **Berklee Avoid-Note Filtering** - Removes theoretically problematic intervals

### Music Theory
- **Intelligent Note Spelling** - Auto-selects optimal sharp/flat preferences
- **Interval Labeling** - Shows harmonic function of each note
- **Role Classification** - Guide tones, tensions, and chord tones
- **Harmonic Function** - Displays associated chord types per mode

### User Experience
- **Modern UI** - Clean, minimalist design with professional typography
- **Responsive Layout** - Optimized for desktop and mobile devices
- **Real-time Updates** - Instant voicing generation as you change parameters
- **Accessible Controls** - Keyboard navigation and screen reader support

## 🚀 Quick Start

### Prerequisites
- Node.js 16+ 
- npm or yarn

### Installation
```bash
# Clone the repository
git clone https://github.com/your-username/voicing-generator.git

# Navigate to project directory
cd voicing-generator

# Install dependencies
npm install

# Start development server
npm start
```

The app will open at `http://localhost:3030`

### Build for Production
```bash
npm run build
```

## 🎼 Usage

### Basic Workflow
1. **Select Tonic** - Choose from all 12 chromatic pitches
2. **Pick Scale Family** - Major, Melodic Minor, Harmonic Minor, or Harmonic Major  
3. **Choose Mode** - Select from 7 available modes
4. **Review Voicings** - Browse generated 3-note combinations
5. **Analyze Theory** - Study guide tones, tensions, and avoid notes

### Advanced Options
- **Guide Tone Requirements** - Require both 3rd and 7th, or minimum one
- **Avoid Note Filtering** - Enable/disable Berklee-style avoid interval removal
- **Spelling Preference** - Auto, sharp-preference, or flat-preference notation

## 🏗️ Technical Stack

### Frontend
- **React 18** - Modern functional components with hooks
- **TailwindCSS** - Utility-first styling with custom design system
- **TypeScript/JavaScript** - Type-safe development with graceful fallbacks

### Development Tools
- **Create React App** - Zero-config build tooling
- **CRACO** - Custom React App Configuration Override
- **ESLint** - Code quality and consistency
- **Git** - Version control with conventional commits

### Music Theory Engine
- Custom algorithms for:
  - Chromatic transposition
  - Diatonic note spelling
  - Scale mode generation
  - Interval calculation
  - Avoid note detection

## 📚 Music Theory Background

### Voicing Philosophy
This tool generates **rootless voicings** - a fundamental technique in modern jazz harmony where the root is omitted, allowing for:
- Cleaner harmonic movement
- Reduced voice leading
- Professional comping techniques
- Advanced reharmonization possibilities

### Scale Systems
- **Major Modes** - Traditional diatonic harmony (Ionian through Locrian)
- **Melodic Minor** - Jazz minor scales including Altered and Lydian Dominant
- **Harmonic Minor** - Eastern European and Spanish Phrygian harmonies
- **Harmonic Major** - Exotic scales with characteristic augmented intervals

### Berklee Methodology
Avoid note filtering follows Berklee College of Music principles:
- **Natural 11** avoided on major and dominant chords
- **Minor 9** avoided on minor chords in certain contexts  
- **Minor 13** avoided where it creates tritones with guide tones

## 🤝 Contributing

Contributions welcome! Please read our contributing guidelines and submit pull requests for:
- Additional scale families
- Alternative voicing algorithms  
- UI/UX improvements
- Documentation enhancements

## 📄 License

MIT License - see LICENSE file for details

## 🎓 Educational Use

Perfect for:
- **Jazz Students** - Learning professional voicing techniques
- **Composers** - Exploring harmonic possibilities across keys
- **Pianists** - Developing comping vocabulary
- **Music Theorists** - Analyzing scale-chord relationships

---

Built with ❤️ for the jazz community