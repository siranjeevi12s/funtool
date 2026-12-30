'use client'
export default function ErrorPage({ reset }: { reset: () => void }) {
  return (
    <main className="game">
      <h2>Something went wrong</h2>
      <button className="btn" onClick={reset}>
        Retry
      </button>{' '}
      <a href="/">Home</a>
    </main>
  )
}
