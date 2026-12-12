// Private feedback pages (/reviews/feedback, /reviews/[token]): kept out of search, with their own title.
export const metadata = {
  title: 'Share Your Feedback | Yo Marketing',
  robots: { index: false, follow: false },
}

export default function Layout({ children }) {
  return children
}
