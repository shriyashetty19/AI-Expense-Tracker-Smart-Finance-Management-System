# SaaS Expense Tracker - Design System

## Core Aesthetic: SaaS Bento
A precise, high-density, mathematical approach to data interfaces. Avoids organic blobs, glassmorphism, and neon glow. Prioritizes sharp borders, solid surfaces, and realistic 3D emphasis.

## Color Palette
### Base Foundations
- **Background**: Deep Obsidian `#0B0F1A`
- **Cards/Surfaces**: Midnight `#161B26`
- **Borders/Strokes**: Subtle Sharp `#2D333F`

### Typography & Actions
- **Primary Action (Brand)**: Electric Indigo `#6366F1`
- **Primary Text**: Crisp White `#F8FAFC`
- **Secondary Text**: Slate `#94A3B8`
- **Tertiary Text (Labels)**: Muted Slate `#64748B`

### Status Indicators
- **Positive/Growth**: Emerald Tone (Not Neon)
- **Warning/Critical**: Solid Red Tone (Not Neon)

## Layout Structure
- **Global**: Hard, fixed left-docked sidebar (no transparency).
- **Navigation**: Command Palette (`Cmd+K`) embedded permanently at the top.
- **Bento Grid**: Data blocks tightly packed into 12-column grid tracks. Use 1px borders and distinct card backgrounds to delineate territory.

## 3D Isometric Rules
- Only applied to core data visualizations (Bar/Pie Charts).
- Use `drop-shadow` drop shadow filters to simulate a light source coming from `top-left`.
- E.g. `drop-shadow(3px 3px 4px rgba(0,0,0,0.8)) drop-shadow(-1px -1px 2px rgba(255,255,255,0.05))`

## Typography Stack
- Primary: `Geist, Inter, system-ui, sans-serif`
- Size Base: 13px - 14px (SaaS data-density standard)
- Monospace: `JetBrains Mono` for precise numbers.
