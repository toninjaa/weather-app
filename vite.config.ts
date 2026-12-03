import { defineConfig, Plugin } from 'vite'
import react from '@vitejs/plugin-react-swc'

// Content Security Policy for the deployed site. GitHub Pages can't set response
// headers, so it goes in a <meta> tag. Build-only: the dev server injects inline
// scripts and a websocket for hot reload that this policy would (rightly) block.
const CSP = [
  "default-src 'self'",
  "script-src 'self'",
  // MUI/emotion injects <style> tags at runtime
  "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com",
  "font-src 'self' https://fonts.gstatic.com",
  "img-src 'self'",
  "connect-src 'self' https://api.weather.gov",
  "manifest-src 'self'",
  "worker-src 'self'",
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'none'",
].join('; ')

function contentSecurityPolicy(): Plugin {
  return {
    name: 'content-security-policy',
    apply: 'build',
    transformIndexHtml: () => [
      { tag: 'meta', attrs: { 'http-equiv': 'Content-Security-Policy', content: CSP }, injectTo: 'head-prepend' },
    ],
  }
}

// https://vitejs.dev/config/
export default defineConfig({
  base: '/weather-app/',
  plugins: [react(), contentSecurityPolicy()]
})
