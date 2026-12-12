import { serviceMetadata } from '@/lib/serviceMetadata'

// Server layout so this client page gets its own title, description and canonical.
export const metadata = serviceMetadata('lead-generation')

export default function Layout({ children }) {
  return children
}
