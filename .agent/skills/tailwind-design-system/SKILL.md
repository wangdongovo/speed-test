---
name: tailwind-design-system
description: Guidelines for building a robust design system using Tailwind CSS.
---

# Tailwind Design System

Leverage Tailwind CSS to build a scalable and consistent design system.

## Key Practices

- **Utility-First**: Style directly in markup using utility classes for speed and consistency.
- **Theme Extension**: Define brand colors, custom spacing, and typography in `tailwind.config.ts`.
- **Responsive Utilities**: Use mobile-first breakpoints (`sm:`, `md:`, `lg:`) to build responsive layouts.
- **Component Patterns**: Extract common patterns into reusable React components rather than `@apply` in CSS.
- **Semantic Tokens**: Use descriptive names for theme extensions (e.g., `primary`, `background`, `accent`) to allow for easy theme switching.
- **Hover & Focus States**: Always implement interactive states for a premium, responsive feel.
