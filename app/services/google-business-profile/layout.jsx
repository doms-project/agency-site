import { serviceMetadata } from '@/lib/serviceMetadata'

// Server layout so this client page gets its own title, description and canonical.
export const metadata = serviceMetadata('google-business-profile')

export default function Layout({ children }) {
  return children
}
