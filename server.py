#!/usr/bin/env python3
"""
Production-Grade Local Development Server & Security Gateway
Surya Vignesh Portfolio
- Clean routing without .html (/home, /about, /skills, /project, /certification, /experience)
- 301 redirects from .html to clean URLs
- Full HTTP security headers (CSP, X-Content-Type-Options, X-Frame-Options, etc.)
- Path traversal protection and hidden file shields
"""

import http.server
import socketserver
import os
import urllib.parse
import mimetypes

PORT = 8000
BASE_DIR = os.path.abspath(os.path.dirname(__file__))

ROUTE_MAP = {
    '/': 'index.html',
    '/home': 'index.html',
    '/about': 'index.html',
    '/skills': 'index.html',
    '/project': 'index.html',
    '/certification': 'index.html',
    '/certifications': 'certifications/index.html',
    '/experience': 'index.html',
    '/enter': 'index.html',
    '/favicon.ico': 'logoo.png',
}

REDIRECT_MAP = {
    '/index.html': '/home',
    '/home.html': '/home',
    '/about.html': '/about',
    '/skills.html': '/skills',
    '/project.html': '/project',
    '/certification.html': '/certification',
    '/certifications.html': '/certification',
    '/experience.html': '/experience',
}

SECURITY_HEADERS = {
    'Content-Security-Policy': (
        "default-src 'self' 'unsafe-inline' 'unsafe-eval' https: blob: data:; "
        "img-src 'self' data: https: blob:; "
        "font-src 'self' data: https://fonts.gstatic.com https://cdn.jsdelivr.net; "
        "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com https://cdn.jsdelivr.net https://cdn.tailwindcss.com https://unpkg.com; "
        "script-src 'self' 'unsafe-inline' 'unsafe-eval' https://cdnjs.cloudflare.com https://cdn.tailwindcss.com https://cdn.jsdelivr.net https://unpkg.com; "
        "frame-src 'self' https://drive.google.com; "
        "object-src 'none'; "
        "base-uri 'self'; "
        "form-action 'self';"
    ),
    'X-Content-Type-Options': 'nosniff',
    'X-Frame-Options': 'SAMEORIGIN',
    'Referrer-Policy': 'strict-origin-when-cross-origin',
    'Permissions-Policy': 'camera=(), microphone=(), geolocation=()',
    'X-XSS-Protection': '1; mode=block',
    'Server': 'Surya-Portfolio-SecureGateway'
}

class SecureRouterHandler(http.server.BaseHTTPRequestHandler):
    def end_headers(self):
        for header, val in SECURITY_HEADERS.items():
            self.send_header(header, val)
        super().end_headers()

    def do_HEAD(self):
        self.handle_request(is_head=True)

    def do_GET(self):
        self.handle_request(is_head=False)

    def handle_request(self, is_head=False):
        parsed = urllib.parse.urlparse(self.path)
        path = parsed.path.rstrip('/') or '/'

        if path in ('/projects', '/projects.html', '/projects/index.html'):
            query = '?' + parsed.query if parsed.query else ''
            self.send_response(301)
            self.send_header('Location', '/home' + query + '#work')
            self.end_headers()
            return

        # 1. 301 Canonical Redirect for legacy .html
        if path in REDIRECT_MAP:
            target = REDIRECT_MAP[path]
            if parsed.query:
                target += '?' + parsed.query
            self.send_response(301)
            self.send_header('Location', target)
            self.end_headers()
            return

        if path.endswith('.html'):
            clean = path[:-5]
            if clean.endswith('/index'):
                clean = clean[:-6] or '/home'
            if parsed.query:
                clean += '?' + parsed.query
            self.send_response(301)
            self.send_header('Location', clean)
            self.end_headers()
            return

        # 2. Check clean route mapping
        if path in ROUTE_MAP:
            rel_file = ROUTE_MAP[path]
            self.serve_file(rel_file, is_head)
            return

        # 3. Static file resolution
        rel_path = path.lstrip('/')
        self.serve_file(rel_path, is_head)

    def serve_file(self, rel_path, is_head=False, status=200):
        full_path = os.path.abspath(os.path.join(BASE_DIR, rel_path))

        # Security check: Path Traversal
        if not full_path.startswith(BASE_DIR):
            self.send_error(403, "Access Forbidden: Path Traversal Detected")
            return

        # Security check: Deny hidden files
        base_name = os.path.basename(full_path)
        if base_name.startswith('.') and base_name != '.well-known':
            self.send_error(403, "Access Forbidden: Restricted Resource")
            return

        if os.path.isdir(full_path):
            index_path = os.path.join(full_path, 'index.html')
            if os.path.exists(index_path):
                full_path = index_path
            else:
                self.serve_file('404.html', is_head, 404)
                return

        if not os.path.exists(full_path) or not os.path.isfile(full_path):
            # Check if .html exists
            if os.path.exists(full_path + '.html'):
                full_path = full_path + '.html'
            else:
                if status == 404:
                    self.send_error(404, "File Not Found")
                else:
                    self.serve_file('404.html', is_head, 404)
                return

        mime_type, _ = mimetypes.guess_type(full_path)
        if mime_type is None:
            mime_type = 'application/octet-stream'

        try:
            with open(full_path, 'rb') as f:
                content = f.read()

            self.send_response(status)
            self.send_header('Content-Type', mime_type)
            self.send_header('Content-Length', str(len(content)))
            self.end_headers()

            if not is_head:
                self.wfile.write(content)
        except Exception as e:
            self.send_error(500, f"Internal Error: {str(e)}")

def run():
    socketserver.TCPServer.allow_reuse_address = True
    with socketserver.TCPServer(("", PORT), SecureRouterHandler) as httpd:
        print(f"=======================================================")
        print(f"🚀 Surya Vignesh Portfolio Gateway (Python)")
        print(f"📍 Local:   http://localhost:{PORT}/home")
        print(f"🛡️  Security: Strict CSP, Headers & Traversal Shields ON")
        print(f"🔗 Routing: /home, /about, /skills, /project, /certification, /experience")
        print(f"=======================================================")
        try:
            httpd.serve_forever()
        except KeyboardInterrupt:
            print("\nShutting down server.")

if __name__ == '__main__':
    run()
