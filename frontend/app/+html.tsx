import React from 'react';
import { ScrollViewStyleReset } from 'expo-router/html';

// HTML shell for the static web export.
export default function RootHtml({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <head>
        <meta charSet="utf-8" />
        <meta httpEquiv="X-UA-Compatible" content="IE=edge" />
        <meta name="viewport" content="width=device-width, initial-scale=1, shrink-to-fit=no" />
        {/* PWA: installable home-screen icon (Add to Home Screen). */}
        <link rel="manifest" href="/manifest.json" />
        <meta name="theme-color" content="#0B6E4F" />
        <link rel="icon" href="/icons/icon-192.png" />
        <link rel="apple-touch-icon" href="/icons/apple-touch-icon.png" />
        <meta name="apple-mobile-web-app-capable" content="yes" />
        <meta name="apple-mobile-web-app-status-bar-style" content="default" />
        <meta name="apple-mobile-web-app-title" content="TideTrail" />
        <ScrollViewStyleReset />
      </head>
      <body>{children}</body>
    </html>
  );
}
