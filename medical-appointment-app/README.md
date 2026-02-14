# Medical Appointment Management App

A React Native Expo application for managing medical appointments with Firebase backend.

## 📱 Features

- **Authentication** - Email/password login with Firebase Auth
- **Dashboard** - View all appointments in a list
- **Appointment Cards** - Expandable cards with patient details
- **CRUD Operations**:
  - **Create** - Add new appointments with validation
  - **Read** - View all appointments with pull-to-refresh
  - **Update** - Change appointment status (Scheduled/Completed/Cancelled)
  - **Delete** - Remove appointments
- **Validation** - Past dates not allowed, duplicate booking prevention
- **Real-time Updates** - Changes reflect immediately

## 🛠️ Tech Stack

- **Frontend**: React Native with Expo Router
- **State Management**: Redux Toolkit
- **Backend**: Firebase (Auth + Firestore)
- **Language**: TypeScript
- **Navigation**: Expo Router (file-based)

## 📁 Project Structure

```
medical-appointment-app/
│
├── app/                          # Expo Router screens
│   ├── _layout.tsx              # Root layout with auth check
│   ├── index.tsx                # Login screen
│   ├── (app)/                   # Protected routes
│   │   ├── _layout.tsx          # App layout with header
│   │   ├── dashboard.tsx        # Appointments list
│   │   └── add-appointment.tsx  # Add appointment form
│   ├── components/               # Reusable components
│   │   ├── AppointmentCard.tsx  # Expandable card with CRUD
│   │   └── LoadingSpinner.tsx   # Loading indicator
│   └── utils/                    # Helper functions
│       └── validation.ts         # Form validation
│
├── src/                          # Business logic
│   ├── config/
│   │   └── firebase.ts          # Firebase configuration
│   ├── services/
│   │   └── appointmentService.ts # Firebase operations
│   ├── store/
│   │   ├── store.ts              # Redux store
│   │   ├── authSlice.ts          # Auth state management
│   │   └── appointmentSlice.ts   # Appointments state
│   └── types/
│       └── index.ts              # TypeScript interfaces
│
├── .env                          # Environment variables
└── package.json
```

## 🚀 Installation

### Prerequisites

- Node.js (v18 or newer)
- npm or yarn
- Expo Go app on your phone
- Firebase account

### Steps

1. **Clone the repository**

```bash
git clone <your-repo-url>
cd medical-appointment-app
```

2. **Install dependencies**

```bash
npm install
```

3. **Set up Firebase**
   - Create a Firebase project at [console.firebase.google.com](https://console.firebase.google.com)
   - Enable Email/Password authentication
   - Create a Firestore database (start in test mode)
   - Add a web app to get your config

4. **Configure environment variables**
   Create a `.env` file in the root:

```env
EXPO_PUBLIC_FIREBASE_API_KEY=your_api_key
EXPO_PUBLIC_FIREBASE_AUTH_DOMAIN=your_auth_domain
EXPO_PUBLIC_FIREBASE_PROJECT_ID=your_project_id
EXPO_PUBLIC_FIREBASE_STORAGE_BUCKET=your_storage_bucket
EXPO_PUBLIC_FIREBASE_MESSAGING_SENDER_ID=your_sender_id
EXPO_PUBLIC_FIREBASE_APP_ID=your_app_id
```

5. **Create a test user**
   - Go to Firebase Console → Authentication → Users
   - Click "Add User"
   - Email: `doctor@cabinet.com`
   - Password: `123456`

6. **Set Firestore Rules**
   In Firebase Console → Firestore Database → Rules:

```
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    match /{document=**} {
      allow read, write: if true;
    }
  }
}
```

7. **Start the app**

```bash
npm start
```

8. **Scan QR code** with Expo Go app

## 📱 Usage

### Login

- Use `doctor@cabinet.com` / `123456` to login

### View Appointments

- Dashboard shows all appointments
- Pull down to refresh
- Tap card to expand/collapse

### Add Appointment

- Tap "+ Add" button
- Fill form (patient name, doctor, date, time, duration)
- Date must not be in the past
- Duration must be positive
- Duplicate doctor/time prevented

### Update Status

- Tap status badge (colored button)
- Select new status: Scheduled/Completed/Cancelled

### Delete Appointment

- Expand card
- Tap "Delete" button
- Confirm deletion

## 🔧 Troubleshooting

### Login Issues

- Verify Firebase Authentication is enabled
- Check test user exists in Firebase Console
- Clear app cache: `npx expo start -c`

### Delete/Update Not Working

- Check Firestore rules are set to `allow read, write: if true`
- Verify you're using the correct Firebase project
- Check console for specific error messages

## 📝 Architecture Overview

The app uses a clean architecture with separation of concerns:

- **Screens**: Handle UI and user interaction
- **Components**: Reusable UI elements
- **Services**: Firebase communication
- **Store**: Redux state management
- **Types**: TypeScript interfaces for type safety

Authentication flow:

1. App checks for existing session
2. If authenticated, redirects to dashboard
3. If not, shows login screen
4. Login success updates Redux state and navigates

Data flow:

1. User action triggers Redux thunk
2. Thunk calls Firebase service
3. Service returns promise
4. Redux updates state
5. UI re-renders with new data

## 🎥 Demo Video

https://drive.google.com/file/d/1OCjFmXigw4mJOhIpSs_wrWculTiNMlxK/view?usp=sharing

## 👨‍💻 Author

## 📄 License

This project was created for the Informatech Tunisia Fullstack Internship Challenge.
