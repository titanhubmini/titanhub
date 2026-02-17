# TitanHub Design Vision - Retro-Futuristic CRT Aesthetic

**Inspiration:** Modern dark dashboard + Retro CRT/holographic monitor  
**Goal:** Modernized retro aesthetic that's both functional and visually stunning

---

## 🎨 Visual Style

### Core Aesthetic
- **Retro CRT Monitor Feel**
  - Subtle scan lines overlay
  - Blue/purple/cyan color palette
  - Slight chromatic aberration on edges
  - Glow effects on text and borders
  - Pixel/dot matrix fonts for headers
  
- **Modernized Elements**
  - Smooth gradients (not pixelated)
  - High-contrast readable text
  - Clean UI components
  - Professional spacing and layout

### Color Palette
```
Primary Colors:
- Electric Blue: #00D9FF
- Neon Purple: #B026FF  
- Cyan Glow: #00FFF0
- Hot Pink: #FF006E

Background:
- Deep Black: #0A0A0F
- Dark Navy: #0D1B2A
- Space Gray: #1B263B

Accents:
- Warning Orange: #FF9500
- Success Green: #00FF88
- Error Red: #FF3366
```

### Typography
- **Headers:** Monospace/pixel font (modernized, not actually pixelated)
- **Body:** Clean sans-serif (Inter, SF Pro)
- **Data:** Monospace for numbers and codes
- **Accent:** Glowing neon effect on key metrics

---

## 📊 Chart Types Needed

### 1. Area Charts
- Smooth gradient fills
- Multiple datasets with transparency
- Glow effect on lines
- Used for: Token usage over time, session activity

### 2. Radial Progress / Circular Gauges
- Animated circular progress bars
- Percentage display in center
- Gradient colors based on value
- Used for: Task completion, system health, uptime

### 3. Bar Charts
- Horizontal and vertical
- Gradient fills
- Glow on hover
- Used for: Agent comparison, project stats

### 4. Line Charts
- Multiple lines with different colors
- Smooth curves
- Glow effects
- Used for: Trends, historical data

### 5. Donut Charts
- Center value display
- Segment labels
- Gradient segments
- Used for: Distribution (tokens by model, tasks by project)

### 6. Bubble Charts
- Size represents value
- Color represents category
- Interactive hover states
- Used for: Multi-dimensional data

### 7. Mini Sparklines
- Inline with metrics
- Small, subtle
- No axes, just trend
- Used for: Quick trend indicators

---

## 🎯 Dashboard Layout

```
┌─────────────────────────────────────────────────┐
│  ╔═══════════════════════════════════════╗      │
│  ║  TITANHUB // MISSION CONTROL          ║      │
│  ╚═══════════════════════════════════════╝      │
├─────────────────────────────────────────────────┤
│                                                  │
│  ┌──────────┐  ┌──────────┐  ┌──────────┐      │
│  │ Active   │  │ Sessions │  │  Tokens  │      │
│  │ Agents   │  │  [area]  │  │ [radial] │      │
│  │   [#]    │  │          │  │          │      │
│  └──────────┘  └──────────┘  └──────────┘      │
│                                                  │
│  ┌────────────────────────────────────────┐     │
│  │  Token Usage Over Time                 │     │
│  │  [Large area chart with gradient]     │     │
│  │                                        │     │
│  └────────────────────────────────────────┘     │
│                                                  │
│  ┌──────────┐  ┌──────────┐  ┌──────────┐      │
│  │ Projects │  │ System   │  │ Memory   │      │
│  │ [donut]  │  │ [radial] │  │ [bars]   │      │
│  └──────────┘  └──────────┘  └──────────┘      │
│                                                  │
└─────────────────────────────────────────────────┘
```

---

## ✨ Special Effects

### CRT Effects
- **Scan Lines:** Subtle horizontal lines (10-20% opacity)
- **Glow:** Outer glow on borders and text (2-4px cyan/blue)
- **Chromatic Aberration:** Slight RGB shift on edges
- **Vignette:** Darkened corners
- **Noise:** Very subtle TV static texture (5-10% opacity)

### Interactive Effects
- **Hover:** Increase glow intensity
- **Click:** Brief flash/pulse effect
- **Loading:** Scanline animation
- **Transitions:** Smooth with slight blur

### Animations
- **Boot Sequence:** Quick scan effect on load
- **Data Update:** Pulse/glow when new data arrives
- **Charts:** Animate in from left/bottom
- **Numbers:** Count up animation for metrics

---

## 🛠️ Implementation Notes

### Libraries to Use
- **Recharts** - React charting library (customizable)
- **Chart.js** - Alternative, good animations
- **Victory** - React-native style charts
- **D3.js** - Full control, more complex

### CSS Effects
```css
/* Scan lines */
.scanlines {
  background: repeating-linear-gradient(
    0deg,
    rgba(0, 0, 0, 0.15) 0px,
    transparent 1px,
    transparent 2px,
    rgba(0, 0, 0, 0.15) 3px
  );
}

/* Glow effect */
.glow {
  box-shadow: 
    0 0 10px rgba(0, 217, 255, 0.5),
    0 0 20px rgba(0, 217, 255, 0.3);
  text-shadow:
    0 0 5px rgba(0, 217, 255, 0.8);
}

/* CRT curve */
.crt-curve {
  border-radius: 20px;
  transform: perspective(1000px) rotateX(0.5deg);
}
```

---

## 📝 Tasks

1. **Install charting libraries** (Recharts or Chart.js)
2. **Create CRT effect components** (Scanlines, Glow, etc.)
3. **Build chart components** (Area, Radial, Bar, Line, Donut, Bubble)
4. **Redesign Dashboard page** with new charts
5. **Apply retro aesthetic globally** (all pages)
6. **Add animations** (load, update, transitions)
7. **Test performance** (effects shouldn't slow down)

---

**Priority:** High  
**Estimated Time:** 2-3 hours with sub-agents  
**Dependencies:** None (can start after current agents finish)
