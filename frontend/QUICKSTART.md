# Todoly - Quick Start Guide

## 🚀 Getting Started

### Prerequisites
- Node.js 18+ installed
- npm or yarn package manager
- Backend API running (see backend setup)

### Installation

1. **Install dependencies:**
```bash
npm install
```

2. **Set up environment variables:**
Create a `.env.local` file:
```env
NEXT_PUBLIC_BACKEND_URL=http://localhost:8000
```

3. **Run development server:**
```bash
npm run dev
```

4. **Open in browser:**
```
http://localhost:3000
```

## 📖 User Guide

### First Time Setup

1. **Visit the landing page** (`/`)
   - Click "Get Started" to create an account
   - Or click "Sign In" if you already have one

2. **Create an account** (`/signup`)
   - Enter your email address
   - Create a password (minimum 8 characters)
   - Click "Create account"
   - You'll be automatically logged in and redirected to the dashboard

3. **Explore the dashboard** (`/dashboard`)
   - View your stats at the top (Total, Completed, Pending, Progress)
   - Click "New Task" to create your first task
   - Or press `Cmd+K` (Mac) or `Ctrl+K` (Windows/Linux)

### Creating Tasks

**Method 1: Button**
1. Click the "New Task" button
2. Enter a task title (required)
3. Add a description (optional)
4. Click "Create Task"

**Method 2: Keyboard Shortcut**
1. Press `Cmd+K` or `Ctrl+K`
2. Fill in the form
3. Press `Enter` to submit

### Managing Tasks

**Complete a task:**
- Click the checkbox next to the task
- Task will show a line-through and green "Completed" badge

**Delete a task:**
- Hover over the task row
- Click the trash icon on the right
- Task is removed immediately

**View task details:**
- Tasks show title, description, and creation date
- Completed tasks have a green badge

### Navigation

**Desktop:**
- Sidebar is always visible on the left
- Click "All Tasks" to view your tasks
- User profile is at the bottom of the sidebar
- Click "Sign out" to log out

**Mobile:**
- Tap the hamburger menu icon (top right)
- Sidebar slides in from the left
- Tap outside to close

### Keyboard Shortcuts

| Shortcut | Action |
|----------|--------|
| `Cmd/Ctrl + K` | Open create task modal |
| `Esc` | Close modal |
| `Tab` | Navigate between fields |
| `Enter` | Submit form |

## 🎨 UI Overview

### Color Scheme
- **Background:** Deep black (#0A0A0A)
- **Cards:** Elevated dark (#111111)
- **Primary:** Indigo (#6366F1)
- **Success:** Green (#10B981)
- **Text:** Light gray (#EDEDED)

### Layout
```
┌─────────────┬──────────────────────────────┐
│   Sidebar   │      Main Content            │
│   (256px)   │                              │
│             │  Header                      │
│   Logo      │  Stats (4 cards)             │
│   Nav       │  New Task Button             │
│   User      │  Task List                   │
└─────────────┴──────────────────────────────┘
```

## 🔧 Customization

### Changing Colors

Edit `app/globals.css`:
```css
:root {
  --primary: #6366F1;  /* Change primary color */
  --success: #10B981;  /* Change success color */
  --danger: #EF4444;   /* Change danger color */
}
```

### Changing Fonts

Edit `app/layout.tsx`:
```typescript
import { Inter } from "next/font/google";
// Change to your preferred font
```

### Changing Logo

Edit `app/dashboard/page.tsx` and `app/(auth)/layout.tsx`:
```tsx
{/* Replace the SVG icon with your logo */}
<div className="w-8 h-8 rounded-lg">
  <img src="/your-logo.png" alt="Logo" />
</div>
```

## 🐛 Troubleshooting

### Issue: "Failed to load dashboard"
**Solution:** Make sure the backend API is running and the `NEXT_PUBLIC_BACKEND_URL` is correct.

### Issue: "Login failed"
**Solution:** Check your email and password. Make sure you've created an account first.

### Issue: Tasks not loading
**Solution:** 
1. Check browser console for errors
2. Verify backend API is running
3. Check network tab for failed requests
4. Clear browser cache and reload

### Issue: Styles not loading
**Solution:**
1. Run `npm install` to ensure all dependencies are installed
2. Restart the development server
3. Clear browser cache

### Issue: Modal not closing
**Solution:** Press `Esc` key or click outside the modal.

## 📱 Mobile Usage

### Best Practices
1. Use portrait orientation for best experience
2. Tap the hamburger menu to access navigation
3. Swipe to scroll through long task lists
4. Use the "New Task" button (full width on mobile)

### Known Mobile Limitations
- Sidebar doesn't auto-close after navigation (coming soon)
- Delete button always visible (no hover on mobile)
- Stats cards show 2 columns instead of 4

## 🔒 Security Tips

1. **Use a strong password:**
   - Minimum 8 characters
   - Mix of letters, numbers, and symbols
   - Don't reuse passwords

2. **Keep your session secure:**
   - Always sign out on shared devices
   - Don't share your credentials
   - Clear browser data after use

3. **Data privacy:**
   - Your tasks are private to your account
   - Data is stored securely on the backend
   - No third-party tracking

## 📊 Understanding Stats

**Total Tasks:** All tasks you've created (completed + pending)

**Completed:** Tasks you've marked as done (checked)

**Pending:** Tasks still waiting to be completed (unchecked)

**Progress:** Percentage of completed tasks (Completed / Total × 100)

## 🎯 Tips & Tricks

1. **Use keyboard shortcuts** for faster task creation (`Cmd+K`)
2. **Write clear task titles** for better organization
3. **Add descriptions** for complex tasks
4. **Check off tasks immediately** when done for accurate stats
5. **Review your progress** regularly using the stats cards

## 🆘 Getting Help

### Resources
- **Documentation:** See `FEATURES.md` for detailed feature list
- **Design Guide:** See `DESIGN_OVERHAUL.md` for design system
- **API Docs:** See backend documentation for API details

### Common Questions

**Q: Can I edit a task after creating it?**
A: Currently, you need to delete and recreate the task. Inline editing is coming soon.

**Q: Can I sort or filter tasks?**
A: Not yet, but it's on the roadmap. Tasks are currently sorted by creation date (newest first).

**Q: Is there a mobile app?**
A: The web app is fully responsive and works great on mobile browsers. Native apps may come later.

**Q: Can I share tasks with others?**
A: Not yet, but task sharing is planned for a future release.

**Q: How many tasks can I create?**
A: There's no hard limit, but performance may degrade with thousands of tasks. Pagination is coming soon.

## 🚀 Next Steps

1. **Create your first task** and mark it as complete
2. **Explore the keyboard shortcuts** for faster workflow
3. **Check your progress** in the stats cards
4. **Customize the colors** to match your preference
5. **Provide feedback** to help improve the app

---

**Need more help?** Check out the full documentation in `FEATURES.md` or contact support.

**Happy task managing!** 🎉
