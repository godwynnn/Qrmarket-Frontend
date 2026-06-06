import { NextResponse } from 'next/server';

export function middleware(req) {
  const url = req.nextUrl;
  const hostname = req.headers.get('host') || url.hostname;

  const isLocalhost = hostname.includes('localhost') || hostname.includes('127.0.0.1');
  
  let subdomain = null;
  if (isLocalhost) {
    const parts = hostname.split('.');
    if (parts.length > 1 && !parts[0].includes('localhost') && !parts[0].includes('127.0.0.1')) {
      subdomain = parts[0];
    }
  } else {
    const parts = hostname.split('.');
    if (parts.length > 2) {
      const firstPart = parts[0];
      if (firstPart !== 'www' && firstPart !== 'api' && firstPart !== 'app') {
        subdomain = firstPart;
      }
    }
  }

  if (subdomain) {
    const pathname = url.pathname;
    
    // Ignore internal paths, public files, API routes, or standard system paths
    if (
      pathname.startsWith('/_next') ||
      pathname.startsWith('/api') ||
      pathname.startsWith('/static') ||
      pathname.startsWith('/favicon.ico') ||
      pathname.startsWith('/dashboard') ||
      pathname.startsWith('/login') ||
      pathname.startsWith('/signup') ||
      pathname.includes('.')
    ) {
      return NextResponse.next();
    }

    // Rewrite the root path to the public store path using the subdomain as the slug
    if (pathname === '/') {
      url.pathname = `/s/${subdomain}`;
      return NextResponse.rewrite(url);
    }
  }

  return NextResponse.next();
}
