'use client'

import React from 'react'
import { ClusterUiChecker } from '@/features/cluster/ui/cluster-ui-checker'
import { AccountUiChecker } from '@/features/account/ui/account-ui-checker'
import { ThemeProvider } from './theme-provider'
import { Toaster } from './ui/sonner'
import { AppHeader } from './app-header'
import { AppFooter } from './app-footer'

export function AppLayout({
  children,
  links,
}: {
  children: React.ReactNode
  links: { label: string; path: string }[]
}) {
  return (
    <ThemeProvider attribute="class" defaultTheme="system" enableSystem disableTransitionOnChange>
      <div className="relative min-h-screen overflow-hidden">
        <div className="absolute inset-0 -z-20 bg-gradient-to-b from-sky-50 via-white to-fuchsia-50 dark:from-slate-950 dark:via-slate-900 dark:to-indigo-950" />
        <div className="pointer-events-none absolute inset-0 -z-10">
          <div className="absolute left-1/2 top-[-220px] h-[480px] w-[780px] -translate-x-1/2 rounded-full bg-[radial-gradient(circle,_rgba(14,165,233,0.45)_0%,_rgba(14,165,233,0)_70%)] blur-3xl" />
          <div className="absolute right-[-120px] top-1/3 h-[360px] w-[360px] rounded-full bg-[radial-gradient(circle,_rgba(244,114,182,0.35)_0%,_rgba(244,114,182,0)_70%)] blur-3xl" />
          <div className="absolute left-[-160px] bottom-[-80px] h-[380px] w-[380px] rounded-full bg-[radial-gradient(circle,_rgba(129,140,248,0.35)_0%,_rgba(129,140,248,0)_70%)] blur-3xl" />
        </div>
        <div className="relative z-10 flex min-h-screen flex-col">
          <AppHeader links={links} />
          <main className="container mx-auto flex-grow px-4 py-10">
            <div className="rounded-3xl border border-white/40 bg-background/80 p-4 shadow-2xl shadow-sky-500/5 dark:border-white/5 dark:bg-background/80 dark:shadow-none md:p-8">
              <ClusterUiChecker>
                <AccountUiChecker />
              </ClusterUiChecker>
              {children}
            </div>
          </main>
          <AppFooter />
        </div>
      </div>
      <Toaster closeButton />
    </ThemeProvider>
  )
}
