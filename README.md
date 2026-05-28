# Chaptly

A mobile-first reading companion that helps you retain and reflect on what you read — powered by AI, spaced recall, and your own notes.

**Team:** Edgefielders | **Level of Achievement:** Apollo 11

---

## Table of Contents

- [Motivation](#motivation)
- [Features](#features)
- [Tech Stack](#tech-stack)
- [Architecture](#architecture)
- [Getting Started](#getting-started)
- [Testing](#testing)
- [Navigation Flow](#navigation-flow)

---

## Motivation

Studies show people retain only ~10% of what they read without active reinforcement. Chaptly addresses this by combining book logging, AI-generated recall prompts, journaling, and a RAG-powered Q&A system that answers questions directly from your own notes.

---

## Features

### Book Logging (CRUD)
- Organize books into **To Read**, **Currently Reading**, and **Completed**
- Search and add books via the Google Books API
- Add personal **learning points** to each book
- Long-press to delete books; add/remove learning points from the detail screen

### RAG-Powered Ask Notes
- Ask natural language questions about any book you've logged
- Firebase Cloud Function generates **OpenAI embeddings** (`text-embedding-3-small`) for each learning point on creation
- At query time, your question is embedded and matched against your notes using **cosine similarity**
- GPT returns a contextual answer grounded in your personal highlights — not generic web knowledge

### Daily Recall Notifications
- A scheduled Firebase Cloud Function (`dailyJob`) runs every minute to check if any user's preferred notification time matches the current time
- Selects a random completed book, calls OpenAI GPT to generate a recall question + key insights, saves to Firestore, and delivers a push notification via FCM
- The **Recall screen** displays today's question and AI-generated answer points

### Journaling
- Write daily reflections linked to specific dates
- Tap **Analyze Reflection** to get AI-generated book recommendations based on your entry's theme (GPT-3.5-turbo, returns structured JSON)
- Full CRUD: create, view, edit, delete entries

### Gamification
- **XP System:** +100 XP for journal entries, +30 XP per learning point, +200 XP bonus at a 7-day streak
- **Leveling:** `xpNeeded = floor(100 * level^1.5)` with XP rollover
- **Streak Tracker:** resets if a day is missed; 7-day milestone triggers bonus XP
- **XPCard** on the home screen shows level, progress bar, and streak count in real time via Firestore `onSnapshot`

### Community & Social
- **Friend System:** unique username enforcement with Firestore lookup; debounced search modal
- **Posts:** create and share reading reflections with friends
- **Feed:** view friends' posts, updated on screen focus via `useFocusEffect`

### Authentication
- Firebase Auth (email/password) with `signInWithEmailAndPassword` / `createUserWithEmailAndPassword`
- User profile stored in Firestore (`users/{uid}`) with display name, FCM token, preferred notification time, XP, level, streak
- Custom `useAuth()` context tracks auth state app-wide

---

## Tech Stack

| Layer | Technology |
|---|---|
| Frontend | React Native (Expo 53), TypeScript, NativeWind (Tailwind) |
| Routing | Expo Router (file-based) |
| Backend | Firebase Cloud Functions (Node 20) |
| Database | Cloud Firestore |
| Auth | Firebase Authentication |
| Push Notifications | Firebase Cloud Messaging (FCM) |
| AI / LLM | OpenAI API (GPT-3.5-turbo, text-embedding-3-small) |
| Embeddings / RAG | Cosine similarity over Firestore-stored vectors |
| Book Search | Google Books API |
| Testing | Jest, React Native Testing Library |
| Design | Figma |
| CI / Version Control | GitHub, Trello |

---

## Architecture

```
React Native App (Expo)
        │
        ├─── Firebase Authentication
        ├─── Cloud Firestore (real-time CRUD)
        ├─── Firebase Cloud Messaging (push notifications)
        │
        └─── Firebase Cloud Functions
                ├── dailyJob (scheduled)        → OpenAI → FCM push
                ├── onLearningPointCreate        → OpenAI embeddings → Firestore
                └── askNotes (callable)          → RAG retrieval → GPT answer

OpenAI API
  ├── text-embedding-3-small   (vector creation for learning points)
  ├── GPT-3.5-turbo            (recall questions, journal analysis, Q&A)
```

### RAG Pipeline

1. **Indexing** — When a learning point is saved, `onLearningPointCreate` fires, calls `createEmbeddings()`, and stores the vector alongside the content in Firestore.
2. **Retrieval** — `askNotes` callable receives the user's question, embeds it, and calls `topk()` which scores all the user's learning point vectors using `cosineSimilarity()`.
3. **Generation** — The top-k relevant notes are injected as context into a GPT prompt, which returns a grounded answer.

---

## Getting Started

> **Note:** This repository is shared for reference and portfolio purposes. API keys and credentials are not included, so the app cannot be run as-is. The steps below document how the project was set up.

### Prerequisites
- Node.js (v18+)
- Expo CLI (`npm install -g expo-cli`)
- Android Studio emulator or a physical Android device (iOS not currently supported)
- Firebase project with Auth, Firestore, Cloud Messaging, and Cloud Functions enabled
- OpenAI API key
- Google Books API key

### Frontend Setup

```bash
# Clone the repo
git clone <repo-url>
cd Orbital25/my-Chaptly

# Install dependencies
npm install

# Add environment variables
# Create a .env file with the following keys (values not provided):
# EXPO_PUBLIC_OPENAI_API_KEY=
# EXPO_PUBLIC_GOOGLE_BOOKS_API_KEY=
# EXPO_PUBLIC_FIREBASE_API_KEY=
# EXPO_PUBLIC_FIREBASE_AUTH_DOMAIN=
# EXPO_PUBLIC_FIREBASE_PROJECT_ID=
# EXPO_PUBLIC_FIREBASE_STORAGE_BUCKET=
# EXPO_PUBLIC_FIREBASE_MESSAGING_SENDER_ID=
# EXPO_PUBLIC_FIREBASE_APP_ID=
# EXPO_PUBLIC_FIREBASE_MEASUREMENT_ID=

# Start the dev server
npx expo start --dev-client
```

**Using an Android emulator:**
```bash
# Install the APK first
adb install path/to/myChaptly.apk

# Then start the dev server and press 'a'
npx expo start --dev-client
```

**Using a physical device:**
1. Install the APK on your device
2. Run `npx expo start --dev-client`
3. Scan the QR code

### Backend Setup

```bash
cd Orbital25/my-Chaptly-backend/functions

npm install

# Set OpenAI key as a Firebase secret
firebase functions:secrets:set OPENAI_API_KEY

# Deploy functions
firebase deploy --only functions
```

---

## Testing

```bash
cd Orbital25/my-Chaptly
npm test
```

---

## Navigation Flow

```
App Launch
  ├── Login Screen  ──────────────────┐
  └── Sign Up Screen → Firebase Auth ─┤
                                      ↓
                              Home (tabs)
                    ┌──────────────────────────────┐
                  Books    Journal    Social    Profile
                    │         │         │          │
                 Add Book   New Entry  Add Post  Edit Profile
                 Details    [date]     Friends   Notification Time
                 Ask Notes  Analyze
                            Reflection
```

