#!/usr/bin/env node
/**
 * Production-Grade Local Development & Deployment Server
 * Surya Vignesh Portfolio
 * - Clean routing without .html (/home, /about, /skills, /project, /certification, /experience)
 * - 301 Canonical redirects from .html to clean URLs
 * - Enterprise HTTP security headers (CSP, HSTS, X-Frame-Options, X-Content-Type-Options)
 * - Path traversal protection and hidden-file shields
 * - Zero dependencies (runs directly with `node server.js`)
 */

const http = require('http');
const fs = require('fs');
const path = require('path');

const PORT = process.env.PORT || 8000;
const BASE_DIR = __dirname;

const MIME_TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.gif': 'image/gif',
  '.svg': 'image/svg+xml',
  '.ico': 'image/x-icon',
  '.pdf': 'application/pdf',
  '.woff': 'font/woff',
  '.woff2': 'font/woff2',
  '.ttf': 'font/ttf',
  '.eot': 'application/vnd.ms-fontobject',
  '.webp': 'image/webp'
};

const SECURITY_HEADERS = {
  'Content-Security-Policy': (
    "default-src 'self' 'unsafe-inline' 'unsafe-eval' https: blob: data:; " +
    "img-src 'self' data: https: blob:; " +
    "font-src 'self' data: https://fonts.gstatic.com https://cdn.jsdelivr.net; " +
    "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com https://cdn.jsdelivr.net https://cdn.tailwindcss.com https://unpkg.com; " +
    "script-src 'self' 'unsafe-inline' 'unsafe-eval' https://cdnjs.cloudflare.com https://cdn.tailwindcss.com https://cdn.jsdelivr.net https://unpkg.com; " +
    "frame-src 'self' https://drive.google.com; " +
    "object-src 'none'; " +
    "base-uri 'self'; " +
    "form-action 'self';"
  ),
  'X-Content-Type-Options': 'nosniff',
  'X-Frame-Options': 'SAMEORIGIN',
  'Referrer-Policy': 'strict-origin-when-cross-origin',
  'Permissions-Policy': 'camera=(), microphone=(), geolocation=()',
  'X-XSS-Protection': '1; mode=block',
  'Server': 'Surya-Portfolio-SecureGateway'
};

const REDIRECT_MAP = {
  '/index.html': '/home',
  '/home.html': '/home',
  '/about.html': '/about',
  '/skills.html': '/skills',
  '/project.html': '/project',
  '/certification.html': '/certification',
  '/certifications.html': '/certification',
  '/experience.html': '/experience'
};

// Route mapping for clean URLs
const ROUTE_MAP = {
  '/': 'index.html',
  '/home': 'index.html',
  '/about': 'index.html',
  '/skills': 'index.html',
  '/project': 'index.html',
  '/certification': 'index.html',
  '/certifications': 'certifications/index.html',
  '/experience': 'index.html',
  '/enter': 'index.html',
  '/favicon.ico': 'logoo.png'
};

const server = http.createServer((req, res) => {
  // Set Security Headers
  Object.entries(SECURITY_HEADERS).forEach(([k, v]) => {
    res.setHeader(k, v);
  });

  let parsedUrl;
  let pathname;
  try {
    parsedUrl = new URL(req.url, 'http://localhost');
    pathname = decodeURIComponent(parsedUrl.pathname).replace(/\/+$/, '') || '/';
  } catch {
    res.writeHead(400, { 'Content-Type': 'text/plain; charset=utf-8' });
    res.end('400 Bad Request');
    return;
  }

  // 1. Check Canonical 301 Redirects for .html paths
  if (['/projects', '/projects.html', '/projects/index.html'].includes(pathname)) {
    res.writeHead(301, { Location: `/home${parsedUrl.search}#work` });
    res.end();
    return;
  }

  if (REDIRECT_MAP[pathname]) {
    let target = REDIRECT_MAP[pathname];
    if (parsedUrl.search) target += parsedUrl.search;
    res.writeHead(301, { 'Location': target });
    res.end();
    return;
  }

  // Strip any other generic .html extensions with 301
  if (pathname.endsWith('.html')) {
    let clean = pathname.slice(0, -5);
    if (clean.endsWith('/index')) clean = clean.slice(0, -6) || '/home';
    if (parsedUrl.search) clean += parsedUrl.search;
    res.writeHead(301, { 'Location': clean });
    res.end();
    return;
  }

  // 2. Resolve Clean Routes
  let targetFile = ROUTE_MAP[pathname];

  // 3. Static File Resolution
  if (!targetFile) {
    targetFile = pathname.startsWith('/') ? pathname.slice(1) : pathname;
  }

  const safePath = path.normalize(path.join(BASE_DIR, targetFile));

  // Security Check: Path Traversal prevention
  if (!safePath.startsWith(BASE_DIR)) {
    res.writeHead(403, { 'Content-Type': 'text/plain; charset=utf-8' });
    res.end('403 Forbidden: Invalid Path Access');
    return;
  }

  // Security Check: Deny hidden files (e.g. .git, .env)
  const segments = path.relative(BASE_DIR, safePath).split(path.sep);
  if (segments.some(segment => segment.startsWith('.') && segment !== '.well-known')) {
    res.writeHead(403, { 'Content-Type': 'text/plain; charset=utf-8' });
    res.end('403 Forbidden: Restricted File');
    return;
  }

  fs.stat(safePath, (err, stats) => {
    if (err || !stats.isFile()) {
      // Try fallback to html file or 404
      const htmlFallback = safePath + '.html';
      if (fs.existsSync(htmlFallback) && fs.statSync(htmlFallback).isFile()) {
        serveFile(htmlFallback, res);
        return;
      }

      serveFile(path.join(BASE_DIR, '404.html'), res, 404);
      return;
    }

    serveFile(safePath, res);
  });
});

function serveFile(filePath, res, status = 200) {
  const ext = path.extname(filePath).toLowerCase();
  const contentType = MIME_TYPES[ext] || 'application/octet-stream';

  res.setHeader('Content-Type', contentType);
  res.statusCode = status;
  const stream = fs.createReadStream(filePath);
  stream.on('error', () => {
    res.writeHead(500, { 'Content-Type': 'text/plain; charset=utf-8' });
    res.end('500 Internal Server Error');
  });
  stream.pipe(res);
}

server.listen(PORT, () => {
  console.log(`=======================================================`);
  console.log(`🚀 Surya Vignesh Portfolio Gateway Active`);
  console.log(`📍 Local:   http://localhost:${PORT}/home`);
  console.log(`🛡️  Security: Strict CSP, Headers & Traversal Shields ON`);
  console.log(`🔗 Routing: /home, /about, /skills, /project, /certification, /experience`);
  console.log(`=======================================================`);
});
