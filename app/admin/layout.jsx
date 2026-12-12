// Admin area: kept out of search, with its own title. Access is checked by middleware.js.
export const metadata = {
  title: 'Admin | Yo Marketing',
  robots: { index: false, follow: false },
}

export default function Layout({ children }) {
  return children
}
