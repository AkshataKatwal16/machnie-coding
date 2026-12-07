# React Native question folder conventions

Each question lives in `src/rn/rNN/` (NN = zero-padded 01..30) with exactly 3 files.
`r01` is the reference example: copy its style.

- `meta.json`: the same shape as the React track:
  ```json
  {
    "id": 1,
    "title": "Create a Counter App with +, −, Reset",
    "level": "basic",                 // basic (1–10) | intermediate (11–20) | advanced (21–30)
    "concepts": ["useState", "Pressable"],
    "description": "1-3 sentence problem statement, interview style.",
    "requirements": ["Concrete, testable requirement", "..."],   // 4-7 items
    "edgeCases": ["...", "..."],                                // 2-4 items
    "hints": ["...", "..."]                                     // 2-3 items: nudge, don't give the answer away
  }
  ```
- `starter.jsx`: what the learner starts with: imports, `export default function App()`, a minimal
  skeleton with `// TODO:` comments and a `StyleSheet.create` block. It must compile and render something.
- `solution.jsx`: a complete, idiomatic, interview-quality React Native solution. Clean, commented where
  it teaches something, handles the listed edge cases. Usually 60–200 lines.

There is no CSS file: style with `StyleSheet.create` (flexbox, `gap`, `borderRadius`, and so on).

## Runtime rules (the code runs in the browser on react-native-web, inside a 375 px wide phone frame)
- `export default function App()` is the root. It is rendered inside a `flex: 1` View that fills the screen.
  Give the root View `flex: 1`. Add about 48 px of top padding for a status bar look (SafeAreaView does nothing on web).
- Only these imports are available:
  - `react`
  - `react-native`: every core component and API: View, Text, TextInput, Pressable, TouchableOpacity, FlatList,
    SectionList, ScrollView, Modal, Image, Switch, ActivityIndicator, KeyboardAvoidingView, Keyboard,
    Animated, Easing, PanResponder, Dimensions, useWindowDimensions, Alert, RefreshControl, StyleSheet, Platform, ...
  - `@react-native-async-storage/async-storage`: the usual API (getItem, setItem, removeItem, multiGet, ...), backed by localStorage. Values must be strings.
  - `expo-image-picker`: `requestMediaLibraryPermissionsAsync`, `launchImageLibraryAsync`, `launchCameraAsync`, `MediaTypeOptions`
    (opens the browser file chooser and returns `{ canceled, assets: [{ uri, width, height, fileName, fileSize, mimeType, type }] }`).
  - `@react-native-community/netinfo`: `NetInfo.addEventListener`, `NetInfo.fetch`, `useNetInfo` (follows the browser's online/offline state).
  - `@reduxjs/toolkit` and `react-redux`.
  - NOT available: react-navigation, react-native-gesture-handler, reanimated, vector icons, other libraries.
    For navigation, write a small state-based navigator (a stack array in state or context).
    For gestures, use `PanResponder` + `Animated` (`useNativeDriver: false`).
    For icons, use emoji or text.
- `Alert.alert(title, message, buttons)` works (it uses browser dialogs). `RefreshControl` and FlatList's
  `onRefresh` work: pull down with the mouse, or scroll up with the wheel at the top of the list.
- `Dimensions` and `useWindowDimensions` report the phone screen size.
- Modern JS is fine. No TypeScript. Everything in ONE file (custom hooks, contexts, screens and App).
- Network: use public APIs: `https://dummyjson.com/...` (products, users, posts, carts, quotes, `auth/login`)
  or `https://jsonplaceholder.typicode.com/...`. Always handle loading and error states, and ignore stale
  responses (AbortController or an "ignore" flag in the effect cleanup).
- Simulate server behaviour with `setTimeout` where no API exists (chat replies, OTP sending, login).
- `console.log` output is shown in the platform's console panel.
- Render must not touch `window`/`document` (the checker server-renders every file). Use effects for side effects.
- Every list item needs a stable `key` / `keyExtractor`.

Validate with `npm run check:rn` (or `node scripts/check-rn.mjs r02 r03`). It compiles both files, checks
the imports, and server-renders them, failing on render errors and React warnings.
