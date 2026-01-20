# GreyMatter Connect - Theme Documentation

## Overview
This document outlines the unified theme and design system used throughout the GreyMatter Connect application.

## Color Palette

### Primary Colors
- **Background**: `#0E0E0E` (Dark black)
- **Secondary Background**: `#121212`
- **Card Background**: `#1A1A1A`
- **Accent/Primary**: `#00FF8C` (Neon green)
- **Accent Hover**: `#00CC70`

### Text Colors
- **Primary Text**: `#FFFFFF` (White)
- **Secondary Text**: `#E8F1EE` (Off-white)
- **Muted Text**: `#BFC8C0` (Light gray)

### Glass/Overlay Effects
- **Glass**: `rgba(255,255,255,0.03)`
- **Glass with Accent**: `rgba(0,255,140,0.04)`

## Typography

### Font Families
1. **Orbitron** (Primary - Headers & Navigation)
   - Used for:
     - All headings (h1, h2, h3, h4, h5, h6)
     - Logo/Brand text
     - Section titles
     - Statistics values
     - Important callouts
     - Card names and titles
     - Navigation links and tabs
     - User names in cards
   - **Properties**: Bold (600-900), letter-spacing: 0.5px - 1.5px

2. **Inter, Roboto, Open Sans** (Secondary - Body Text)
   - Font stack: `"Inter", "Roboto", "Open Sans", sans-serif`
   - Used for:
     - Body text and paragraphs
     - Descriptions
     - Button text
     - Form inputs and labels
     - Helper text
     - Timestamps
     - Secondary information
   - **Properties**: Light to Bold (300-700), primarily 400-600 for body text

### Font Sizes
- **Hero Title**: `clamp(2rem, 4vw, 3.5rem)`
- **Page Headings**: `36px - 42px`
- **Section Titles**: `clamp(2rem, 4vw, 2.8rem)`
- **Card Titles**: `1.3rem`
- **Body Text**: `14px - 16px`
- **Small Text**: `12px - 13px`

## Components

### Buttons

#### Primary Button
```css
background: #00FF8C;
color: #000000;
border: 1px solid #00FF8C;
font-weight: 700;
box-shadow: 0 0 10px rgba(0, 255, 140, 0.3);
```

#### Secondary Button
```css
background: rgba(0, 255, 140, 0.1);
border: 1px solid rgba(0, 255, 140, 0.3);
color: #00FF8C;
```

#### Standard Button
```css
background: transparent;
border: 1px solid rgba(255, 255, 255, 0.08);
color: #FFFFFF;
```

### Cards
- Background: `#1A1A1A`
- Border: `1px solid rgba(255, 255, 255, 0.05)`
- Border Radius: `16px`
- Padding: `24px`
- Hover Effect: Border color changes to `rgba(0, 255, 140, 0.2)`

### Inputs
- Background: `#1A1A1A`
- Border: `1px solid rgba(0, 255, 140, 0.2)`
- Border Radius: `12px`
- Padding: `14px 16px`
- Focus: Green glow effect

### Tags/Badges
- Background: `rgba(0, 255, 140, 0.1)`
- Border: `1px solid rgba(0, 255, 140, 0.3)`
- Color: `#00FF8C`
- Border Radius: `24px`
- Padding: `10px 24px`
- Font: Inter, uppercase, bold

## Effects

### Glow Effects
- **Small**: `0 0 10px rgba(0, 255, 140, 0.3)`
- **Medium**: `0 0 20px rgba(0, 255, 140, 0.4)`
- **Large**: `0 0 30px rgba(0, 255, 140, 0.5)`

### Text Shadows
- Headings: `0 0 30px rgba(0,255,140,0.3)`
- Accent Text: `0 0 20px rgba(0, 255, 140, 0.5)`

### Hover Transitions
- Duration: `300ms`
- Easing: `ease`
- Transform: `translateY(-2px)` for buttons and cards

## Layout

### Spacing
- Small gap: `8px`
- Medium gap: `16px`
- Large gap: `24px`
- Extra large: `32px`

### Border Radius
- Standard: `16px`
- Buttons: `12px`
- Tags: `24px`
- Small elements: `8px`

### Container
- Max width: `1200px - 1400px`
- Padding: `20px - 40px`

## Special Components

### Omnitrix (Logo/Icon)
- Circular design with neon green accent
- Multiple concentric circles
- Glowing effect
- Rotation animation for some variants

### Navbar
- Fixed position
- Backdrop blur
- Semi-transparent background
- Green border bottom

### Hero Section
- Grid layout (2 columns)
- Animated circular elements on right
- Green glowing effects
- Large typography

## Animations

### Pulse
```css
@keyframes pulse {
  0%, 100% { opacity: 1; transform: scale(1); }
  50% { opacity: 0.85; transform: scale(1.02); }
}
```

### Rotate
```css
@keyframes rotate {
  from { transform: rotate(0deg); }
  to { transform: rotate(360deg); }
}
```

### Fade In Up
```css
@keyframes fadeInUp {
  from {
    opacity: 0;
    transform: translateY(20px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}
```

## Consistency Guidelines

1. **All headings** must use the Orbitron font family
2. **All body text** must use the Inter font family
3. **Accent color** (#00FF8C) should be used sparingly for emphasis
4. **Maintain consistent spacing** using the defined gap utilities
5. **Apply hover effects** to all interactive elements
6. **Use border radius** consistently (16px for cards, 12px for buttons)
7. **Keep backgrounds dark** with the defined palette
8. **Apply glow effects** to important elements and on hover
9. **Letter spacing** should be added to uppercase text and headings

## Implementation Notes

### Font Import
All fonts are imported via Google Fonts in `index.css`:
```css
@import url('https://fonts.googleapis.com/css2?family=Orbitron:wght@400;500;600;700;800;900&family=Inter:wght@300;400;500;600;700&family=Roboto:wght@300;400;500;700&family=Open+Sans:wght@300;400;600;700&display=swap');
```

### Font Hierarchy
- **Primary (Orbitron)**: Headers, titles, names, navigation → Tech/Futuristic feel
- **Secondary (Inter/Roboto/Open Sans)**: Body text, descriptions → Clean readability

### CSS Variables
All colors and common values are defined as CSS variables in `:root` for easy theming and consistency.

### Responsive Design
The theme adapts to different screen sizes using:
- `clamp()` for fluid typography
- CSS Grid with `auto-fit` and `minmax()`
- Media queries for specific breakpoints

## Page-Specific Implementations

All pages follow the same theme with consistent:
- Header styling (Orbitron font, green accent)
- Card layouts
- Button styles
- Input fields
- Navigation
- Footer (if present)

This ensures a cohesive user experience throughout the entire application.
