export const dynamic = 'force-dynamic'

interface AppShellLayoutProps {
  readonly children: React.ReactNode
}

export default function AppShellLayout({ children }: AppShellLayoutProps) {
  return (
    <div className="max-w-lg mx-auto min-h-screen bg-background relative">
      {children}
    </div>
  )
}
