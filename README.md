# AI Music App 🎵

React Native app được xây dựng với Expo, tích hợp Firebase và các dependencies cần thiết.

## 📋 Yêu cầu

- Node.js >= 20.19.4
- npm hoặc yarn
- Expo Go app (để test trên thiết bị thật)

## 🚀 Bắt đầu

### 1. Cài đặt dependencies

```bash
npm install
```

### 2. Cấu hình Firebase

1. Tạo project Firebase tại [Firebase Console](https://console.firebase.google.com/)
2. Copy Firebase config từ project settings
3. Mở file `.env` và điền thông tin Firebase của bạn:

```env
FIREBASE_API_KEY=your_api_key_here
FIREBASE_AUTH_DOMAIN=your_auth_domain_here
FIREBASE_PROJECT_ID=your_project_id_here
FIREBASE_STORAGE_BUCKET=your_storage_bucket_here
FIREBASE_MESSAGING_SENDER_ID=your_messaging_sender_id_here
FIREBASE_APP_ID=your_app_id_here

API_BASE_URL=http://your-backend-url/api
```

### 3. Chạy ứng dụng

```bash
# Android
npm run android

# iOS (chỉ trên macOS)
npm run ios

# Web
npm run web

# Hoặc sử dụng Expo Go
npm start
```

## 📁 Cấu trúc thư mục

```
src/
├── components/         # Reusable components
├── config/            # Configuration files (Firebase, etc.)
├── constants/         # Constants (colors, sizes, etc.)
├── contexts/          # React Context (Auth, etc.)
├── hooks/             # Custom hooks
├── navigation/        # Navigation setup
├── screens/           # Screen components
├── services/          # API services
└── utils/             # Utility functions
```

## 📦 Dependencies chính

- **React Navigation**: Điều hướng trong app
- **Firebase**: Authentication, Firestore, Storage
- **Axios**: HTTP client cho backend API
- **AsyncStorage**: Lưu trữ local
- **React Native Vector Icons**: Icons
- **Expo**: Build tools và native features

## 🔐 Authentication

App sử dụng Firebase Authentication với email/password. AuthContext cung cấp:

- `user`: Thông tin user hiện tại
- `login(email, password)`: Đăng nhập
- `register(email, password)`: Đăng ký
- `logout()`: Đăng xuất

## 🌐 API Service

File `src/services/api.js` cung cấp axios instance đã setup:

- Tự động thêm token vào headers
- Xử lý refresh token khi expired
- Base URL từ `.env`

Sử dụng:

```javascript
import api from '../services/api';

// GET request
const response = await api.get('/endpoint');

// POST request
const response = await api.post('/endpoint', { data });
```

## 🎨 Theme & Colors

Colors được định nghĩa trong `src/constants/colors.js`:

```javascript
import { COLORS } from '../constants';

// Sử dụng
<View style={{ backgroundColor: COLORS.primary }} />
```

## 📱 Screens hiện có

- **LoginScreen**: Màn hình đăng nhập
- **RegisterScreen**: Màn hình đăng ký
- **HomeScreen**: Màn hình chính (sau khi login)

## 🔧 Mở rộng

### Thêm screen mới

1. Tạo file trong `src/screens/`
2. Thêm vào navigation trong `src/navigation/AppNavigator.js`

### Gọi API backend

```javascript
import api from '../services/api';

const fetchData = async () => {
  try {
    const response = await api.get('/your-endpoint');
    console.log(response.data);
  } catch (error) {
    console.error(error);
  }
};
```

### Thêm context mới

1. Tạo file trong `src/contexts/`
2. Wrap provider trong `App.js`

## 🐛 Debug

```bash
# Clear cache
npm start -- --clear

# Reset project
rm -rf node_modules
npm install
```

## 📝 License

MIT
