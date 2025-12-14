# 🏗️ Architecture Documentation - AI Music App

## 📁 Cấu trúc thư mục

```
src/
├── adapters/           # Data adapters (chuyển đổi data giữa API và App)
│   ├── UserAdapter.ts
│   ├── MusicAdapter.ts
│   └── index.ts
│
├── components/         # Reusable UI components
│   └── (chưa có)
│
├── config/            # Configuration files
│   ├── env.config.ts  # Environment variables
│   ├── env.ts         # Fallback config
│   └── firebase.tsx   # Firebase initialization
│
├── constants/         # App constants
│   ├── colors.tsx     # Color theme
│   └── index.tsx      # Export constants
│
├── contexts/          # React Contexts
│   └── AuthContext.tsx # Authentication context
│
├── hooks/             # Custom React Hooks
│   ├── useUser.ts     # User data hook
│   ├── useMusic.ts    # Music data hook
│   └── index.ts
│
├── models/            # Data models & types
│   ├── User.model.ts  # User models & DTOs
│   ├── Music.model.ts # Music models & DTOs
│   └── index.ts
│
├── navigation/        # Navigation setup
│   └── AppNavigator.tsx
│
├── screens/           # App screens
│   ├── Auth/
│   │   ├── LoginScreen.tsx
│   │   └── RegisterScreen.tsx
│   └── Home/
│       └── HomeScreen.tsx
│
├── services/          # Business logic & API calls
│   ├── api.tsx        # Axios instance with interceptors
│   ├── UserService.ts # User related API calls
│   ├── MusicService.ts # Music related API calls
│   └── index.ts
│
├── types/             # TypeScript types
│   ├── index.ts       # Common types
│   └── env.d.ts       # Environment type definitions
│
└── utils/             # Utility functions
    └── helpers.tsx
```

## 🔄 Data Flow Pattern

### 1. **Models** (Data Definition)
- Định nghĩa cấu trúc data cho toàn app
- Bao gồm interfaces, types, DTOs (Data Transfer Objects)
- **Ví dụ**: `User`, `Music`, `Playlist`

### 2. **Adapters** (Data Transformation)
- Chuyển đổi data giữa API response và App models
- Xử lý naming convention khác nhau (snake_case ↔ camelCase)
- **Ví dụ**: `UserAdapter.fromApiResponse()`, `MusicAdapter.toApiRequest()`

### 3. **Services** (Business Logic)
- Xử lý tất cả API calls
- Implement business logic
- Sử dụng Adapters để transform data
- **Ví dụ**: `UserService.getCurrentUser()`, `MusicService.getMusicList()`

### 4. **Hooks** (State Management)
- Custom hooks để manage state và side effects
- Kết nối Services với UI components
- **Ví dụ**: `useUser()`, `useMusic()`

### 5. **Screens/Components** (UI Layer)
- Sử dụng hooks để lấy data
- Render UI dựa trên state
- **Ví dụ**: `HomeScreen`, `LoginScreen`

## 📊 Example Flow: Lấy danh sách Music

```
1. Component gọi hook
   HomeScreen.tsx: const { musicList } = useMusic();

2. Hook gọi Service
   useMusic.ts: MusicService.getMusicList()

3. Service gọi API
   MusicService.ts: api.get('/music')

4. Service nhận response và transform data
   MusicService.ts: MusicAdapter.fromApiResponse(item)

5. Hook update state
   useMusic.ts: setMusicList(transformedData)

6. Component re-render với data mới
   HomeScreen.tsx: musicList.map(...)
```

## 🎯 Best Practices

### Models
```typescript
// ✅ GOOD - Rõ ràng, có type safety
export interface User {
  id: string;
  email: string;
  displayName?: string;
}

// ❌ BAD - Không có type
const user = {
  id: "123",
  email: "test@example.com"
}
```

### Services
```typescript
// ✅ GOOD - Return ApiResponse với error handling
async getCurrentUser(): Promise<ApiResponse<User>> {
  try {
    const response = await api.get('/users/me');
    return { success: true, data: UserAdapter.fromApiResponse(response.data) };
  } catch (error: any) {
    return { success: false, error: {...} };
  }
}

// ❌ BAD - Throw error, không handle
async getCurrentUser(): Promise<User> {
  const response = await api.get('/users/me');
  return response.data; // No transformation, no error handling
}
```

### Adapters
```typescript
// ✅ GOOD - Transform từ API format sang App format
static fromApiResponse(apiData: any): User {
  return {
    id: apiData.id,
    email: apiData.email,
    displayName: apiData.display_name, // snake_case → camelCase
    createdAt: new Date(apiData.created_at), // string → Date
  };
}

// ❌ BAD - Không transform
static fromApiResponse(apiData: any): User {
  return apiData; // Just return raw data
}
```

### Hooks
```typescript
// ✅ GOOD - Manage loading, error states
export const useUser = () => {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  
  // ... implementation
  
  return { user, loading, error, updateUser, refresh };
};

// ❌ BAD - Chỉ return data
export const useUser = () => {
  const [user, setUser] = useState<User | null>(null);
  return user;
};
```

## 🔧 How to Add New Features

### Example: Thêm feature Comments cho Music

#### 1. Create Model
```typescript
// src/models/Comment.model.ts
export interface Comment {
  id: string;
  musicId: string;
  userId: string;
  content: string;
  createdAt: Date;
}

export interface CreateCommentDTO {
  musicId: string;
  content: string;
}
```

#### 2. Create Adapter
```typescript
// src/adapters/CommentAdapter.ts
export class CommentAdapter {
  static fromApiResponse(apiData: any): Comment {
    return {
      id: apiData.id,
      musicId: apiData.music_id,
      userId: apiData.user_id,
      content: apiData.content,
      createdAt: new Date(apiData.created_at),
    };
  }
}
```

#### 3. Create Service
```typescript
// src/services/CommentService.ts
class CommentService {
  async getComments(musicId: string): Promise<ApiResponse<Comment[]>> {
    // Implementation
  }
  
  async createComment(data: CreateCommentDTO): Promise<ApiResponse<Comment>> {
    // Implementation
  }
}
```

#### 4. Create Hook (optional)
```typescript
// src/hooks/useComments.ts
export const useComments = (musicId: string) => {
  const [comments, setComments] = useState<Comment[]>([]);
  // Implementation
  return { comments, loading, error, addComment };
};
```

#### 5. Use in Component
```typescript
// src/screens/MusicDetail/MusicDetailScreen.tsx
const MusicDetailScreen = ({ route }) => {
  const { musicId } = route.params;
  const { comments, addComment } = useComments(musicId);
  
  return (
    // UI implementation
  );
};
```

## 📝 Naming Conventions

- **Files**: PascalCase cho components/screens, camelCase cho utilities
  - Components: `HomeScreen.tsx`, `MusicCard.tsx`
  - Services: `UserService.ts`, `MusicService.ts`
  - Utils: `helpers.ts`, `validation.ts`

- **Variables**: camelCase
  - `const userData = ...`
  - `const isLoading = ...`

- **Types/Interfaces**: PascalCase
  - `interface User { ... }`
  - `type ApiResponse<T> = ...`

- **Constants**: UPPER_SNAKE_CASE
  - `const API_BASE_URL = ...`
  - `const MAX_FILE_SIZE = ...`

## 🚀 Quick Start Guide for Team Members

1. **Đọc file này trước** để hiểu architecture
2. **Xem examples** trong các files có sẵn
3. **Follow pattern** khi implement features mới:
   - Model → Adapter → Service → Hook → Screen
4. **Sử dụng TypeScript** đúng cách, tránh `any`
5. **Handle errors** ở mọi layer
6. **Test** trước khi commit

## 📚 Additional Resources

- [React Native Documentation](https://reactnative.dev/)
- [TypeScript Handbook](https://www.typescriptlang.org/docs/)
- [Firebase Documentation](https://firebase.google.com/docs)
- [Axios Documentation](https://axios-http.com/docs/intro)
