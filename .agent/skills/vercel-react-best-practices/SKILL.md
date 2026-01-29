---
name: vercel-react-best-practices
description: A collection of React and Next.js best practices from Vercel.
---

# Vercel React Best Practices

Adopt these practices to ensure optimal performance and code quality in Next.js and React applications.

## Key Principles

- **Eliminate Waterfalls**: Prevent sequential async operations. Use `Promise.all()` for independent data fetching and place Suspense boundaries strategically.
- **Bundle Size Optimization**: Use dynamic imports for heavy components, avoid barrel file imports, and conditionally load modules.
- **Server Component Usage**: Prefer Server Components for data fetching to reduce client-side JavaScript.
- **Re-render Optimization**: Use `memo`, `useMemo`, and `useCallback` judiciously to prevent unnecessary re-renders.
- **LCP & TTI**: Prioritize Largest Contentful Paint and Time to Interactive by optimizing the critical rendering path.
