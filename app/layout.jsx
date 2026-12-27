import '@fontsource-variable/dm-sans'
import './globals.css'
import Workspace from '@/components/Workspace'

export const metadata = {
  title: { default: 'Dashboard · TaskBoard', template: '%s · TaskBoard' },
  description: 'Plan projects, organise tasks and keep track of deadlines with TaskBoard.',
}

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>
        <Workspace>{children}</Workspace>
      </body>
    </html>
  )
}
