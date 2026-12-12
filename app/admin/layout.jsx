// Admin area: kept out of search, with its own title. (Auth and data calls are unchanged here.)
export const metadata = {
  title: 'Admin | Yo Marketing',
  robots: { index: false, follow: false },
}

export default function Layout({ children }) {
  return children
}
