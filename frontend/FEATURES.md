# Todoly - Feature Documentation

## 🎨 Design Features

### Premium Dark Theme
- **Background:** Deep black (#0A0A0A) - reduces eye strain
- **Elevated surfaces:** #111111 for cards and modals
- **Borders:** Subtle #262626 borders throughout
- **Primary color:** Refined indigo (#6366F1)
- **Typography:** Inter font with proper hierarchy

### Responsive Design
- **Mobile:** 320px+ with hamburger menu
- **Tablet:** 640px+ with optimized spacing
- **Desktop:** 1024px+ with full sidebar

### Accessibility
- WCAG AA compliant color contrast
- Keyboard navigation support
- Focus states on all interactive elements
- Semantic HTML structure
- Screen reader friendly

## 🚀 Core Features

### 1. Authentication
**Login Page** (`/login`)
- Email and password authentication
- Form validation
- Error handling with inline messages
- "Forgot password" link (placeholder)
- Link to signup page

**Signup Page** (`/signup`)
- Email and password registration
- Form validation (email format, password length)
- Error handling
- Terms and privacy policy links
- Link to login page

### 2. Dashboard (`/dashboard`)

#### Sidebar Navigation
- **Logo:** Todoly branding with icon
- **Navigation:** All Tasks (active)
- **User Profile:** 
  - Avatar with initial
  - Email display
  - "Premium" badge
  - Sign out button
- **Mobile:** Hamburger menu (slides in from left)

#### Stats Cards (4-column grid)
1. **Total Tasks:** Count of all tasks
2. **Completed:** Count of completed tasks
3. **Pending:** Count of pending tasks
4. **Progress:** Completion percentage

#### Task Management
- **Create Task:** Modal with title and description
- **Task List:** Table-style rows with:
  - Checkbox for completion toggle
  - Title and description
  - Creation date
  - Status badge (completed)
  - Delete button (hover)
- **Optimistic Updates:** Instant UI feedback
- **Error Handling:** Rollback on failure

### 3. Landing Page (`/`)
- Hero section with branding
- Feature highlights (3 cards)
- CTA buttons (Get Started, Sign In)
- Auto-redirect if authenticated

## ⌨️ Keyboard Shortcuts

| Shortcut | Action |
|----------|--------|
| `Cmd/Ctrl + K` | Open create task modal |
| `Esc` | Close modal |
| `Tab` | Navigate form fields |
| `Enter` | Submit form |

## 🎯 User Interactions

### Task Operations
1. **Create Task**
   - Click "New Task" button or press `Cmd+K`
   - Fill in title (required) and description (optional)
   - Click "Create Task" or press Enter
   - Modal closes, task appears at top of list

2. **Complete Task**
   - Click checkbox next to task
   - Task gets line-through styling
   - Green "Completed" badge appears
   - Stats update instantly

3. **Delete Task**
   - Hover over task row
   - Click delete icon (trash can)
   - Task removed instantly
   - Stats update

### Navigation
- **Sidebar:** Always visible on desktop
- **Mobile Menu:** Tap hamburger icon to open
- **Sign Out:** Click button in sidebar footer

## 🎨 UI Components

### Buttons
```css
.btn-primary - Indigo background, white text
.btn-secondary - Dark background, border, muted text
```

### Cards
```css
.card - Elevated background, subtle border, rounded corners
```

### Inputs
```css
.input - Dark background, border, focus ring
```

### Badges
```css
.badge-success - Green background, green text
.badge-warning - Amber background, amber text
.badge-danger - Red background, red text
```

## 📱 Responsive Breakpoints

```css
Mobile: < 640px
  - Single column layout
  - Hamburger menu
  - Stacked stats (2 columns)
  - Full-width buttons

Tablet: 640px - 1024px
  - Optimized spacing
  - 2-column stats
  - Sidebar visible

Desktop: > 1024px
  - Full sidebar (256px)
  - 4-column stats
  - Max-width content (1280px)
```

## 🔒 Security Features

1. **Authentication:**
   - JWT token storage (localStorage + cookies)
   - Protected routes via middleware
   - Auto-redirect on auth state change

2. **Form Validation:**
   - Email format validation
   - Password length requirements (8+ chars)
   - Required field validation

3. **Error Handling:**
   - User-friendly error messages
   - Graceful degradation
   - Rollback on failed operations

## 🎭 Animations & Transitions

### Subtle Animations
- **Fade in:** Page load (300ms)
- **Slide up:** Modal appearance (200ms)
- **Hover:** Background color change (200ms)
- **Loading:** Spinner animation

### Performance
- CSS-only transitions
- No heavy JavaScript animations
- Respects `prefers-reduced-motion`

## 📊 State Management

### Local State (React useState)
- User data
- Task list
- Loading states
- Modal visibility
- Form inputs

### Optimistic Updates
- Task completion toggle
- Task deletion
- Instant UI feedback
- Rollback on error

## 🔄 Data Flow

```
User Action → API Call → Optimistic Update → Server Response
                              ↓
                         Success: Keep update
                         Error: Rollback + Show toast
```

## 🎯 Future Enhancements

### High Priority
1. Task search and filter
2. Task sorting (date, status, title)
3. Task categories/tags
4. Task due dates
5. Bulk operations (select multiple)

### Medium Priority
6. Task priority levels
7. Task notes/comments
8. Keyboard shortcuts panel
9. Export tasks (CSV, JSON)
10. Task statistics/charts

### Low Priority
11. Drag-and-drop reordering
12. Task templates
13. Recurring tasks
14. Task sharing
15. Dark/light theme toggle

## 🐛 Known Limitations

1. **Mobile Sidebar:** Needs hamburger menu implementation
2. **Task Editing:** No inline edit (delete + recreate)
3. **Pagination:** No pagination for large task lists
4. **Search:** No search functionality yet
5. **Filters:** No filter options yet

## 📝 API Endpoints Used

```
POST   /api/v1/auth/login       - User login
POST   /api/v1/auth/signup      - User registration
GET    /api/v1/auth/me          - Get current user
GET    /api/v1/users/:id/tasks  - Get all tasks
POST   /api/v1/users/:id/tasks  - Create task
PATCH  /api/v1/users/:id/tasks/:taskId/complete - Toggle complete
DELETE /api/v1/users/:id/tasks/:taskId - Delete task
```

## 🎨 Design Inspiration

- **Linear:** Clean, minimal, professional
- **Vercel:** Dark theme, subtle accents
- **GitHub:** Table-style lists, hover actions
- **Notion:** Sidebar navigation, modal interactions

## 📚 Tech Stack

- **Framework:** Next.js 16 (App Router)
- **Language:** TypeScript 5
- **Styling:** Tailwind CSS 4 + Custom CSS
- **Fonts:** Inter (Google Fonts)
- **Icons:** Heroicons (inline SVG)
- **State:** React hooks (useState, useEffect)
- **Routing:** Next.js navigation
- **API:** Fetch API with custom client

---

**Version:** 2.0.0 (Premium Edition)
**Last Updated:** February 2026
