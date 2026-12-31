<div align="center">

<img src="images/icon.png" width="128" alt="NoMac icon">

# NoMac

**Create, build and test iPhone apps on Windows and Linux, without a Mac.**

[![Download for Windows](https://img.shields.io/badge/Download-Windows_11-0078D4?style=for-the-badge)](https://github.com/lucaslessapacheco/NoMac/releases/latest/download/NoMac-0.18.1-setup.exe)
[![Download for Linux](https://img.shields.io/badge/Download-Linux_beta-E95420?style=for-the-badge)](https://github.com/lucaslessapacheco/NoMac/releases/latest/download/NoMac-0.18.1-linux.deb)
[![Downloads](https://img.shields.io/github/downloads/lucaslessapacheco/NoMac/total?style=for-the-badge&label=Downloads&color=8957e5)](https://github.com/lucaslessapacheco/NoMac/releases)
[![Version 0.18.1](https://img.shields.io/badge/Version-0.18.1-2ea44f?style=for-the-badge)](#download)
[![License GPL 3.0](https://img.shields.io/badge/License-GPL_3.0-blue?style=for-the-badge)](LICENSE)
[![Sponsor](https://img.shields.io/badge/Sponsor-%E2%9D%A4-EA4AAA?style=for-the-badge&logo=githubsponsors&logoColor=white)](https://github.com/sponsors/lucaslessapacheco)

NoMac opens **Xcode (Swift)**, **Flutter**, **Expo** and **React Native** projects, builds them, shows the app on a simulated iPhone and points out errors in the editor.

![NoMac with an Expo app, the assistant and the simulated iPhone](images/nomac-en.png)

</div>

## What it does

- **New app** in Swift, Expo, React Native or Flutter, already organized: simple, MVVM or layered. NoMac checks what is missing on the computer first and installs it.
- **Code intelligence** for Swift, Dart, TypeScript and JavaScript: completion, errors as you type, quick fixes, go to definition, find usages and rename across the project.
- **Project search and files**: search and replace in every file, open a file by name (`Ctrl+P`), and create, rename, move or delete files. Imports and the Xcode project follow the change, and deleted files go to the Recycle Bin.
- **Simulated iPhone** next to the code, with live touch, typing, rotation and dark mode. Pinch and rotate with two fingers by holding Alt and dragging, or zoom with Ctrl and the mouse wheel. A bar beside the phone has home, lock, rotate, dark mode, photo, video, sizes and simulation. It also runs on its own, with no project.
- **Docked or floating iPhone**: keep it next to the code, or detach it and only the phone stays on the desktop, with no window around it. It can stay on top and be resized.
- **Debugger**: click next to a line number and the app stops there, in Swift, Flutter, Expo and React Native. See the variables, go line by line and set conditions. If the app quits by itself, the **Crashes** tab shows why and on which line.
- **SwiftUI preview**: the `#Preview` screens of the open file update as you type.
- **Performance**: memory, CPU and every freeze while you use the app, with the function and the line that caused it.
- **Several sizes side by side**: the same app on up to five devices at once, from the iPhone SE to the iPad, each with its own touch. A new build reaches all of them, and so does every file saved in Expo, React Native and Flutter.
- **Record the screen** to a video, or take a photo, with one click. In Sizes, one button takes a photo of every device, in the sizes the App Store accepts.
- **Simulate** the camera with your own photo or video, notifications, links, location (standing still, walking, driving or following a GPX file), Face ID and low memory.
- **Motion**: tilt, turn and shake a small phone with the mouse, and the app's gyroscope, accelerometer and magnetometer follow.
- **Slow or no internet**, only for the simulated iPhone: like 3G, very bad, or off. Your PC and live editing keep the normal connection.
- **Text size and accessibility**: any of the twelve iOS text sizes, bold text, more contrast and less motion, changed while the app is open.
- **App settings on screen**: name, icon, version, permissions and libraries, without editing project files by hand.
- **Git**: see what changed, save versions, use branches, and push to or pull from GitHub. AI can write the message.
- **Works from your own terminal and editor**: `nomac run`, in the project folder, opens any app on the iPhone. With Expo you can also run `npx expo start` in VS Code or any terminal and press `i`. The iPhone opens with your app, as on a Mac, using your Metro: reload and logs stay in your terminal. NoMac does not need to be open.
- **Live editing** for Flutter and Expo: save the file and the app updates.
- **Your real iPhone, with nothing to install or sign**: scan a code and any app, in Swift, Flutter, React Native or Expo, opens in the iPhone's browser over Wi-Fi, with touch. The app keeps running on the computer. Expo projects can also run on the iPhone itself, in Expo Go.
- **Install on your iPhone**: a GitHub Mac builds the project without any Apple key, NoMac signs it on your computer with your paid developer account and installs it over the USB cable. A finished `.ipa` of your own app works too, signed or not. Read [Apple's rules](#apples-rules) first.
- **App Store check**: the Publish tab reads the project in moments and lists what Apple would reject, what to review and what only you can do, each with its rule. With the app running, it also checks the layout of the open screen: text or buttons cut off, under the camera or home bar, overlapping, or too small to tap. Claude or Codex can fix the items, with Undo.
- **App Store images**: one click, and Claude or Codex walks through the app on the simulated iPhone, picks the screens, draws the background and writes the headlines, the description and the keywords in English, Portuguese or Spanish. Or say how you want it, and choose the screens yourself. It also works without AI: drop or paste your screenshots, pick the colors, frame and font, and write the text. NoMac keeps the draft of each project. NoMac makes the images at the size Apple asks for and saves everything in your Pictures folder. Use it with test data: AI taps the app by itself, and the photos go to your AI account.
- **Upload guide**: step by step to the App Store without a Mac, through a cloud service. NoMac creates the build file, for Expo's EAS, Codemagic or GitHub Actions, and with Expo it starts the build and upload in a terminal.
- **Claude and Codex** inside the app, using your own account. Sign in with your browser (Google, email or company account) or with the terminal. The gear next to them sets the model, the effort and the account, from what your account offers. They can change the open project, with Undo. Past conversations stay in the history of each project.
- **Settings**: language, themes and accounts (Apple, GitHub, Claude and Codex) in one place, on the gear or with Ctrl+,.
- **Themes**: Dark, Dracula and eight more, or one created by AI from your description.
- **File icons**: Material by default, Catppuccin, VSCode Icons and four sets of our own.
- **One-click setup**: NoMac downloads everything it needs, including iTunes from Apple, which talks to the iPhone over the cable.
- **Report a problem**: a button gathers the version and the last messages, removes the names, folders and passwords it recognizes, and shows you everything before opening GitHub.
- **New version notice**: NoMac asks GitHub at most every 12 hours if there is a newer version, sending nothing about you or your projects. It never installs by itself.
- **English, Portuguese and Spanish**, in the interface and on the simulated iPhone.

![App Store images made by AI from the screens of a sample app](images/app-store.png)

![Choosing a theme in Settings](images/themes.png)

## Download

**[NoMac 0.18.1 for Windows](https://github.com/lucaslessapacheco/NoMac/releases/latest/download/NoMac-0.18.1-setup.exe)** (117 MB)

It is not code-signed yet, so Windows may show a warning. The app downloads everything else.

1. Install and open NoMac.
2. Click **Install everything**. iTunes (about 200 MB, from Apple) is only needed for the cable, and you can untick it. If the computer has no WSL, Windows asks for permission and needs one restart; NoMac continues afterwards.
3. Create or open an app and click **Run**.

You need Windows 11, 8 GB of memory and 20 GB of free disk space. NoMac creates its own Linux system, separate from any other you have, with no user name or password to choose. Uninstalling NoMac offers to remove it.

### Linux (beta)

**[NoMac 0.18.1 for Linux](https://github.com/lucaslessapacheco/NoMac/releases/latest/download/NoMac-0.18.1-linux.deb)** (103 MB, `.deb`)

1. In the folder of the download, run `sudo apt install ./NoMac-0.18.1-linux.deb`.
2. Open NoMac from the applications menu, or type `nomac` in the terminal, and click **Install everything**.
3. Create or open an app and click **Run**.

You need a 64-bit Intel or AMD computer, 8 GB of memory and 20 GB of free disk space. It runs directly on your Linux, with no virtual machine, and uses usbmuxd instead of iTunes for the cable.

It was tested on a clean Ubuntu 26.04 running inside Windows, with the Swift, Flutter and Expo examples. A computer that only has Linux, other Ubuntu versions, Debian and the cable have not been tested yet. Fedora, Arch and other systems without `apt` are not supported yet.

## Your real iPhone

### In the browser, for any app

1. Put the iPhone on the same Wi-Fi as the computer and run the app in NoMac.
2. Click **Install on my iPhone**, then **Open without installing** and point the iPhone camera at the code.
3. For full screen, tap Share, then **Add to Home Screen**. The icon keeps working until you change the code.

There is no Apple account, key or signature involved. The app runs on the computer, and the iPhone shows the screen and sends your touches. The round button on the screen has Home, Keyboard and Rotate. This does not test the iPhone's own camera, sensors or speed.

Only someone who scans the code can connect, and access ends when you click **Turn off** or close NoMac. The connection stays inside your network and is not encrypted, so use a network you trust. If Windows asks, allow NoMac on the network. Some company networks block the connection between devices.

### In Expo Go, for Expo projects

Install **Expo Go** from the App Store, choose **In Expo Go** in the same window and scan the code. The app runs on the iPhone itself. Only the iPhone that scans the code can connect, and access ends when the app stops.

### Installed, by cable

Click **Install on my iPhone**. The first time, it asks for three things.

1. **iPhone**: connect the cable, unlock it and tap Trust. If iTunes is missing, click **Install iTunes** and allow it.
2. **Apple account**: you need the paid Apple Developer Program. In App Store Connect, create a team key with the App Manager role, paste the Issuer ID and choose the `.p8` file.
3. **Build**: connect the project to GitHub, sign in to GitHub (NoMac shows a code, you paste it on GitHub's site) and let NoMac create `.github/workflows/ios-device.yml`. Push it to the main branch. Or choose a finished `.ipa`.

Then **Install** builds, signs and installs. Apps signed this way only open with Developer Mode on, in Settings, Privacy & Security.

What is kept where:

- The Apple key and the certificate stay on your computer, encrypted by Windows for your user account. They are never sent to GitHub. **Disconnect** deletes them from the computer. To revoke the key, use App Store Connect.
- NoMac only uses Apple's official App Store Connect API and never asks for your Apple ID password. It creates a development certificate, registers your iPhone and the app identifier, and creates one profile per app, named NoMac.
- GitHub gets no secret. It keeps the unsigned app for one day, and anyone who can see the repository can download it in that time.
- GitHub Macs are free for public repositories. Private ones use the included monthly allowance of your GitHub plan.

Apps with extensions, such as widgets, cannot be signed yet, and capabilities such as push notifications are not turned on for you.

### Apple's rules

We read the [Apple Developer Program License Agreement](https://developer.apple.com/support/terms/apple-developer-program-license-agreement/) (December 2026) with NoMac in mind. This is our reading, not legal advice, and Apple has not reviewed or approved NoMac.

- **Use only your own key.** You are responsible for keeping keys and certificates safe and may not hand them to others (sections 2.1 and 5). NoMac has no server: the key stays on your computer, and nobody at NoMac receives it. Never send your `.p8` to anyone, us included, and never put it in a repository.
- **Sign only your own apps.** Apple does not allow using your certificate to sign someone else's app. The `.ipa` option is for apps you made.
- **Apple's SDKs run only on Apple computers** (section 2.6). That is why the build happens on a GitHub Mac and not on Windows.
- **What is not clear.** Section 2.1 says account services are used through Apple's website or Apple's products, as authorized by Apple. Section 2.6 limits provisioning profiles to Apple devices. NoMac calls Apple's official API from Windows and puts the profile inside the app that goes to your iPhone, and the agreement does not say whether that is accepted. The simulated iPhone, the browser mode and Expo Go use no Apple account. If this matters to you, ask Apple before using the cable option.

## From the terminal

1. Install NoMac and finish the setup once.
2. Open a new terminal (or reopen VS Code) in your Expo project and run `npx expo start`.
3. Press `i`. The first time builds the native part and takes a few minutes; after that it takes seconds. `Shift+i` chooses the device.

The installer adds one folder to your user `Path` for this. The checkbox under **In the terminal**, on the start screen, turns it off, and uninstalling removes it. Expo does not list `i` in its menu on Windows, but the key works. `npx expo run:ios` is not supported yet.

For any project (Expo, React Native, Flutter or Swift), go to its folder and use:

| Command | What it does |
| --- | --- |
| `nomac run` | Builds and opens the app on the iPhone. If your Metro is already running, it uses it. `r` runs again, `q` quits |
| `nomac devices` | Lists the iPhones |
| `nomac stop` | Closes the iPhone |

The React Native command `run-ios` needs a Mac. In its place, put `"ios": "nomac run"` in the `scripts` of `package.json` and `npm run ios` works.

## Run from source

You need Windows 11 or Ubuntu, and Node 20 or newer. NoMac installs the rest, as above.

```powershell
npm install
npm start
```

The first time, click **Install everything** on the start screen.

To use only the iPhone, with no project, click **Just the iPhone**.

Tests: `npm test`.

## How it works

| Folder | What it does |
| --- | --- |
| `main.js`, `server.js` | Window (Electron) and a local server protected by a key |
| `core/` | Project, build, session, errors, files, Git, debugger, performance, settings, assistant, account and App Store check |
| `ui/` | Editor (Monaco), panels and the iPhone screen; translations in `ui/strings.js` |
| `engine/` | What runs on Linux: the device, setup and engine fixes |
| `engine/screens/` | iPhone home screen, icons, wallpaper and apps |
| `engine/rn/` | Expo and React Native: setup, build and live editing |
| `engine/flutter/` | Flutter: setup, build, plugins and live editing (hot reload) |
| `engine/ide/` | Code intelligence: runs sourcekit-lsp, the Dart server or TypeScript for the open project |
| `engine/debug/` | The Swift debugger |
| `terminal/` | `nomac run`, and the Apple commands Expo looks for (`xcrun`, `open`…), answered by NoMac |
| `templates/` | The new-app templates, one file per technology and architecture |
| `installer/` | Installer settings; the installer itself is in Releases |
| `examples/` | A Swift app, a Flutter app and an Expo app to try |

Flutter, Expo and React Native projects are built in a **copy** inside Linux. The original folder only receives what you, or the assistant at your request, change in NoMac.

## Status

- Working: Swift apps, new Expo apps and new React Native 0.88 apps, with touch, typing and live editing (live editing is verified on Expo; on plain React Native it sometimes disconnects).
- Flutter: Flutter 3.50 apps run with touch, typing, plugins and hot reload. A plugin that needs a library the engine does not have is left out, with a warning; the rest of the app still opens. Firebase works (Core, Auth, Firestore, Storage, Analytics, Crashlytics, Messaging, Realtime Database, Performance, App Check and Installations), tested with a made-up project and local servers, not yet with a real one. App Attest and DeviceCheck are not available, as in Apple's simulator, so use the App Check debug provider. `google_sign_in` opens the real Google sign-in; finishing it with a real account has not been tested yet. `sentry_flutter` sends events with NoMac's own native part, without native crash reports or screen replay. Maps: `flutter_map` works, also following the simulated location with `geolocator`. `google_maps_flutter` opens with no key and no code changes, but NoMac draws the map with OpenStreetMap instead of Google's SDK: routes, markers, areas, camera and location work; satellite and terrain images, custom styles, traffic, tilt, marker clusters, heat maps and ground overlays do not.
- Assistant: Claude and Codex answer inside NoMac and change the files of the open project, with Undo. It uses the official programs (`claude` and `codex`) and the account you already have with them. The official program does the sign-in and keeps the credentials: NoMac never sees your password. It is the same account VS Code and the terminal use, so signing out in NoMac signs out there too.
- The App Store check does not build the app. The layout part sees one screen at a time, on the simulated iPhone that is on, and does not detect shortened text ("..."). Apple's review can still find other things. Apple only accepts builds made with Xcode on a Mac, so the final build is made by a cloud service: EAS for Expo, Codemagic for Swift, Flutter and React Native, or GitHub Actions for all of them. NoMac prepares the file and shows the steps. It needs a paid Apple developer account and an account with the service, and your app's code goes to that service. The files were checked against each service's documentation; a full upload has not been done from NoMac yet.
- Swift packages: 23 tested and working, among them Alamofire, Kingfisher, SDWebImage, Lottie, SnapKit, RxSwift, Nuke, KeychainAccess, MarkdownUI, PopupView, SwiftyJSON and swift-collections. Not working yet: ComposableArchitecture.
- Debugging Swift evaluates variables, fields and comparisons, not any expression.
- Performance is measured on your computer, so compare before and after a change instead of reading the numbers as an iPhone's.
- Native libraries in Expo and React Native: checked on screen are Reanimated, Gesture Handler, React Navigation, SVG, Lottie, WebView, AsyncStorage, SQLite, SecureStore, Clipboard, NetInfo, expo-image, gradient, blur, slider, date picker, picker, camera, video, pager view and FlashList. Haptics, biometrics, notification and location permissions also answer. A few others compile but were not tried one by one.
- Maps in Expo and React Native: `react-native-maps` works with NoMac's own map, drawn from OpenStreetMap, also when the app asks for Google. Markers, callouts, lines, areas, circles, GeoJSON, tiles, dragging, camera and user location respond like in the original. Not available: satellite pictures, rotation, tilt, `takeSnapshot` and `addressForCoordinate`.
- The simulated camera shows a sample picture. To use your own photo or video, click **Simulate** and choose it under Camera; it shows the next time the app opens the camera. Videos play without sound, up to one minute, and repeat. Camera, video and sound use ffmpeg, which NoMac downloads the first time an app needs it.
- Motion: the pedometer, the altimeter, activity detection and headphone motion are not simulated, and the compass of Core Location does not turn with the phone. ARKit does not follow faces.
- Web pages (WebView) use WebKit for Linux, not Apple's Safari. NoMac downloads it the first time an app needs it. Taps reach the page as script events, so a page that checks for real touches can behave differently.
- Touch is live: the screen follows your finger while you drag, including the swipe up to go home and the app switcher. Measured on one PC, scrolling draws about 40 to 50 frames per second in Swift and Expo apps, about 30 to 40 in Flutter apps and about 11 on the home screen. Flutter apps draw at 2 pixels per point, so `devicePixelRatio` is 2 instead of 3.
- Installer: `npm run installer` creates the Windows installer and `npm run installer:linux`, on Linux, creates the `.deb`. It is not code-signed yet, so Windows may show a warning.
- Real iPhone: Expo projects open over Wi-Fi with Expo Go. The connection was checked on the computer side; it has not been confirmed on a physical iPhone yet.
- Any app in the iPhone's browser: checked with a page the size of an iPhone on the same computer, where scrolling drew about 53 frames per second and the screen changed about 50 ms after a touch. It has not been confirmed on a physical iPhone yet.
- Install on the iPhone: a small Swift app and an Expo 58 app were built on a real GitHub Mac, signed by NoMac on Windows with a real Apple account and installed on a real iPhone 15 with iOS 27. The Expo one went from NoMac's button to the iPhone in 3 minutes. Real Flutter and bare React Native builds have not been tested yet, nor has the browser mode on a real iPhone.
- Experiment, not in NoMac yet: a small UIKit app in Objective-C and Swift was compiled, linked and signed entirely on Windows, with no Mac and no Apple SDK, and it opened on a real iPhone 15. SwiftUI, React Native, Expo and Flutter still need the GitHub Mac.
- Missing: app extensions, capabilities, and the mode that runs real iOS.

The simulated iPhone is a recreation of iOS, not Apple's iOS. Test on a real iPhone before publishing an app. NoMac is not affiliated with Apple.

## Credits

Interface fonts: Inter and JetBrains Mono (SIL OFL 1.1, in `ui/fonts`).

File icons: [Material Icon Theme](https://github.com/material-extensions/vscode-material-icon-theme), [Catppuccin](https://github.com/catppuccin/vscode-icons) and [vscode-icons](https://github.com/vscode-icons/vscode-icons), MIT license, in `ui/icons`. The other sets are NoMac's own.

Simulation engine: [isim](https://github.com/kolabs-dev/isim), Apache 2.0, downloaded during setup. The home screen in `engine/screens/SpringBoard` is based on its code, with our changes; the license and credits are in the same folder. The motion sensors in `engine/motion` are its Core Motion, changed to follow the phone, with the license in the same folder. The web page helper in `engine/isim-webkit.c` is its code, unchanged, with the license next to it. The Flutter drawing code in `engine/flutter/draw.c` and `draw.h` follows its Metal code and is under the same license, with our changes. The apps, icons and wallpaper are NoMac's own. Editor: Monaco, MIT license.

## License

Copyright (C) 2026 [lucaslessapacheco](https://github.com/lucaslessapacheco). NoMac is free software under the [GNU General Public License, version 3](LICENSE): you can use, change and share it, and if you distribute a modified version you must share its code under the same license. It comes with no warranty.

**The apps you create are yours.** The project templates in `templates` and the samples in `examples` can be used in your own apps under any terms, with no obligation to NoMac. The parts listed in Credits keep their own licenses.
