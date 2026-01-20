# Profile Picture Feature - Setup Guide

## Overview
Users can now select and change their profile pictures from a collection of images stored in the `frontend/src/ProfilePics` folder.

## Features Implemented

### 1. **Backend Updates**
- **File**: `backend/controllers/authController.js`
- **Changes**: Updated `updateProfile` endpoint to accept and save `avatar` field
- The avatar field stores the filename of the selected profile picture

### 2. **Frontend - Profile Page**
- **File**: `frontend/src/pages/Profile.jsx`
- **New Features**:
  - Avatar selection from ProfilePics folder
  - "Change Photo" button appears in edit mode
  - Modal popup with grid of available profile pictures
  - Visual selection indicator (checkmark on selected image)
  - Selected avatar displays immediately
  
- **Available Profile Pictures**:
  ```
  - WhatsApp Image 2025-10-16 at 19.48.34_7e8de764.jpg
  - WhatsApp Image 2025-10-16 at 19.52.45_e77bd296.jpg
  - WhatsApp Image 2025-10-16 at 20.09.30_14982cc7.jpg
  - WhatsApp Image 2025-10-16 at 20.11.33_78a08c18.jpg
  - WhatsApp Image 2025-10-16 at 20.12.25_5a231c36.jpg
  - WhatsApp Image 2025-10-16 at 20.13.26_897e26ab.jpg
  - WhatsApp Image 2025-10-16 at 20.20.09_ffb60124.jpg
  - WhatsApp Image 2025-10-16 at 20.21.06_f80f346a.jpg
  - WhatsApp Image 2025-10-16 at 20.25.21_fbdfdddf.jpg
  - WhatsApp Image 2025-10-16 at 20.27.23_c3690e44.jpg
  - WhatsApp Image 2025-10-16 at 20.31.49_dd33c89d.jpg
  ```

### 3. **Navbar Avatar Display**
- **File**: `frontend/src/components/Navbar.jsx`
- **Changes**: Updated to display profile picture if set, otherwise shows initials
- Profile picture also appears in the navbar across all pages

### 4. **Styling**
- **Files**: 
  - `frontend/src/pages/Profile.css` - Avatar picker modal, grid layout, animations
  - `frontend/src/components/Navbar.css` - Navbar avatar image support

## How It Works

### User Flow:
1. User clicks "Edit Profile" button
2. "📷 Change Photo" button appears below the avatar
3. Click "Change Photo" to open the avatar picker modal
4. Modal displays all available profile pictures in a 3-column grid
5. Click on any image to select it (checkmark appears)
6. Selected image displays immediately in the avatar
7. Click "Save Changes" to persist the selection
8. Avatar updates across the entire application (profile, navbar, etc.)

### Technical Details:
- Images are loaded from `/src/ProfilePics/` directory
- Avatar filename is stored in the user's database record
- If no avatar is set, displays user's initial letter
- Responsive design - grid adapts to mobile screens (2 columns on mobile)

## Styling Features:
- 🎨 Dark theme with neon green accents
- ✨ Smooth animations (fade in, slide up)
- 🖼️ 3-column grid layout (responsive)
- ✓ Selected state with checkmark badge
- 🖱️ Hover effects with glow
- 📱 Mobile-responsive (2 columns on small screens)
- 🎯 Click outside to close modal

## Future Enhancements (Optional):
1. Add ability to upload custom profile pictures
2. Add image cropping functionality
3. Support for avatars in Chat, Sessions, and other pages
4. Add default avatar images for users without selections
5. Image optimization and lazy loading

## Notes:
- All profile pictures must be placed in `frontend/src/ProfilePics/` folder
- Supported formats: JPG, PNG, GIF
- Images should be square for best display results
- File names are stored exactly as they appear in the folder
