import Link from 'next/link'
import SharedNavbar from '@/components/SharedNavbar'
import SharedFooter from '@/components/SharedFooter'

// Temporary V11 placeholder. Pages using it must export `robots: { index: false }` metadata.
export default function ComingSoonPage({ title }) {
  return (
    <div className="flex min-h-screen flex-col bg-[#07090e] text-[#f5f7fa]">
      <SharedNavbar />
      <main className="flex flex-1 items-center justify-center px-5 py-24 text-center">
        <div className="max-w-2xl">
          <h1 className="mb-4 text-[clamp(32px,5vw,54px)] font-extrabold leading-tight tracking-[-0.035em]">{title}</h1>
          <p className="mb-8 text-lg text-[#b7c0ca]">Coming soon.</p>
          <Link
            href="/"
            className="inline-block rounded-[10px] bg-[#7cbde3] px-[22px] py-[14px] font-bold text-[#07131d] hover:brightness-110 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
          >
            Back to home
          </Link>
        </div>
      </main>
      <SharedFooter />
    </div>
  )
}
