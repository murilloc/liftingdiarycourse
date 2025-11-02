# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Development Commands

- **Development server**: `npm run dev` - Starts Next.js development server at http://localhost:3000
- **Build**: `npm run build` - Creates production build
- **Production**: `npm run start` - Starts production server
- **Linting**: `npm run lint` - Runs ESLint with Next.js config

## Project Architecture

This is a **Next.js 16** application with the App Router pattern using:

- **Framework**: Next.js 16 with App Router (`src/app/` directory structure)
- **TypeScript**: Strict TypeScript configuration with path aliases (`@/*` maps to `./src/*`)
- **Styling**: Tailwind CSS 4 with dark mode support
- **Fonts**: Geist Sans and Geist Mono from Google Fonts
- **Linting**: ESLint with Next.js TypeScript and Core Web Vitals configurations

### Key Directory Structure

- `src/app/` - App Router pages and layouts
- `src/app/layout.tsx` - Root layout with font configuration and global styling
- `src/app/page.tsx` - Home page component
- `src/app/globals.css` - Global CSS with Tailwind directives

### Configuration Files

- `tsconfig.json` - TypeScript configuration with Next.js plugin and path mapping
- `eslint.config.mjs` - ESLint configuration using Next.js presets
- `next.config.ts` - Next.js configuration (currently minimal)
- `package.json` - Project dependencies and scripts

### Development Notes

- Uses React 19.2.0 with concurrent features
- Configured for strict TypeScript with ES2017 target
- Path aliases configured: `@/*` maps to `src/*`
- ESLint ignores: `.next/`, `out/`, `build/`, `next-env.d.ts`
- Tailwind CSS configured with dark mode class strategy