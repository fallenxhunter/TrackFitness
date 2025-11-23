# TrackFitness

A minimalistic fitness tracking application built with React Native (Expo) for Android devices. TrackFitness helps you log workouts, track progress, and monitor your fitness journey with an intuitive and clean interface.

## 🚀 Features

- **User Profile Management**: Set up and customize your fitness profile
- **Workout Tracking**: Log exercises with sets, reps, and weights
- **Exercise Library**: Quick access to common exercises
- **Rest Timer**: Built-in timer for rest periods between sets
- **Workout History**: View past workout sessions and track progress over time
- **Analytics Dashboard**: 
  - Per-exercise analytics and progress graphs
  - 7-day activity widget
  - Personal record (PR) tracking
- **Progress Visualization**: Charts and graphs to monitor your fitness improvements
- **Clean UI**: Minimalistic design with intuitive navigation

## 🛠️ Tech Stack

- **Framework**: React Native with Expo
- **Language**: TypeScript
- **State Management**: React Context API
- **Navigation**: React Navigation
- **UI Components**: Custom components with theming support
- **Data Persistence**: AsyncStorage

## 📋 Requirements

- Node.js (v14 or higher)
- npm or yarn
- Expo CLI
- Android Studio (for Android development)
- Xcode (for iOS development, macOS only)

## 🔧 Setup Instructions

1. **Install Node.js**: Download and install Node.js from [nodejs.org](https://nodejs.org/)

2. **Install Dependencies**: 
   ```bash
   npm install
   ```

3. **Run the App**:
   - For Android: 
     ```bash
     npm run android
     ```
   - For iOS: 
     ```bash
     npm run ios
     ```
   - For Web: 
     ```bash
     npm run web
     ```

4. **Development Mode**:
   ```bash
   npx expo start
   ```

## 📁 Project Structure

```
TrackFitness/
├── src/
│   ├── components/     # Reusable UI components
│   ├── screens/        # App screens (Home, Workout, Profile, etc.)
│   ├── context/        # State management (User, Workout contexts)
│   ├── theme.ts        # Design tokens (Colors, Typography, Spacing)
│   └── types.ts        # TypeScript type definitions
├── assets/             # Images, fonts, and other static resources
├── App.tsx             # Main application entry point
└── package.json        # Project dependencies and scripts
```

## 📱 Key Screens

- **Home Screen**: Dashboard with quick access to start workouts and view stats
- **Workout Screen**: Active workout session with exercise logging
- **History Screen**: Past workout sessions and progress timeline
- **Analytics Screen**: Detailed charts and performance metrics
- **Profile Screen**: User settings and preferences

## 🎨 Design Philosophy

TrackFitness follows a minimalistic design approach with:
- Clean, intuitive interface
- Consistent color scheme and typography
- Easy-to-read data visualization
- Smooth navigation and user experience

## 📄 License

[![License: CC BY-NC-SA 4.0](https://img.shields.io/badge/License-CC%20BY--NC--SA%204.0-lightgrey.svg)](https://creativecommons.org/licenses/by-nc-sa/4.0/)

This work is licensed under the **Creative Commons Attribution-NonCommercial-ShareAlike 4.0 International License**.

### You are free to:

- **Share** — copy and redistribute the material in any medium or format
- **Adapt** — remix, transform, and build upon the material

### Under the following terms:

- **Attribution** — You must give appropriate credit, provide a link to the license, and indicate if changes were made. You may do so in any reasonable manner, but not in any way that suggests the licensor endorses you or your use.

- **NonCommercial** — You may not use the material for commercial purposes.

- **ShareAlike** — If you remix, transform, or build upon the material, you must distribute your contributions under the same license as the original.

- **No additional restrictions** — You may not apply legal terms or technological measures that legally restrict others from doing anything the license permits.

### Notices:

You do not have to comply with the license for elements of the material in the public domain or where your use is permitted by an applicable exception or limitation.

No warranties are given. The license may not give you all of the permissions necessary for your intended use. For example, other rights such as publicity, privacy, or moral rights may limit how you use the material.

---

**For the full legal text, see:** [CC BY-NC-SA 4.0 Legal Code](https://creativecommons.org/licenses/by-nc-sa/4.0/legalcode)

