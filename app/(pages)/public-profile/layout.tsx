import React from 'react'
import PublicProfileHeader from '@/components/talent/PublicProfileHeader'

export default function TalentLayout({ children }: { children: React.ReactNode }) {
  return (
    <main className={`min-h-screen bg-background`}>
      <PublicProfileHeader />
      <section>{children}</section>
    </main>
  )
}