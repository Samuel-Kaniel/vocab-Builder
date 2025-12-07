# Vocab Builder Mobile App

This React application has been converted to a mobile app using Capacitor, allowing it to run natively on iOS and Android devices.

## Prerequisites

### For iOS Development:
- macOS with Xcode installed
- CocoaPods: `sudo gem install cocoapods`
- iOS development account (for device testing)

### For Android Development:
- Android Studio installed
- Java Development Kit (JDK)
- Android SDK

## Building the Mobile App

### 1. Build the Web App
```bash
npm run build
```

### 2. Sync with Native Platforms
```bash
npm run cap:sync
```

### 3. Open in Native IDE

**For iOS:**
```bash
npm run cap:open:ios
```
This will open Xcode where you can:
- Run on iOS Simulator
- Build for physical device
- Archive for App Store

**For Android:**
```bash
npm run cap:open:android
```
This will open Android Studio where you can:
- Run on Android Emulator
- Build APK for testing
- Generate signed bundle for Play Store

## Quick Commands

```bash
# Build and sync, then open iOS
npm run cap:run:ios

# Build and sync, then open Android
npm run cap:run:android

# Just sync (after making changes)
npm run cap:sync

# Copy web assets only
npm run cap:copy
```

## App Configuration

The app configuration is in `capacitor.config.ts`:
- **App ID**: `com.vocabbuilder.app`
- **App Name**: `Vocab Builder`
- **Web Directory**: `dist`

## Features Enabled

- ✅ Status Bar styling
- ✅ Splash Screen
- ✅ Native navigation
- ✅ Keyboard handling
- ✅ Haptic feedback support
- ✅ App lifecycle management

## API Configuration

The app uses the same API endpoints as the web version. Make sure your backend is accessible:
- Development: `http://localhost:4327/api`
- Production: Update `VITE_API_URL` in environment variables

For mobile, you may need to:
- Use your computer's IP address instead of localhost
- Or deploy the backend to a server accessible from mobile devices

## Building for Production

### iOS (App Store)
1. Open in Xcode: `npm run cap:open:ios`
2. Select your development team
3. Product → Archive
4. Distribute to App Store

### Android (Play Store)
1. Open in Android Studio: `npm run cap:open:android`
2. Build → Generate Signed Bundle / APK
3. Follow Play Store submission process

## Development Workflow

1. Make changes to React code
2. Run `npm run build`
3. Run `npm run cap:sync` to copy changes
4. Test in native IDE (Xcode/Android Studio)
5. Repeat

## Troubleshooting

**App not loading:**
- Make sure you ran `npm run build` first
- Run `npm run cap:sync` to copy files

**API not working:**
- Check network permissions in native config
- Use IP address instead of localhost
- Check CORS settings on backend

**Build errors:**
- Make sure all dependencies are installed: `npm install`
- Clean build folders in native IDEs
- Run `npm run cap:sync` again

## File Structure

```
frontend/
├── dist/              # Built web app (copied to native)
├── ios/               # iOS native project (generated)
├── android/           # Android native project (generated)
├── capacitor.config.ts # Capacitor configuration
└── src/               # React source code
```

## Next Steps

1. Customize app icons and splash screens
2. Configure app permissions (camera, storage, etc.)
3. Set up push notifications (if needed)
4. Configure deep linking
5. Test on physical devices
6. Submit to app stores

