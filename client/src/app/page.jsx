import Link from 'next/link';

export default function HomePage() {
  return (
    <div className="mx-auto max-w-6xl px-4 py-20">
      <div className="text-center">
        <h1 className="mx-auto max-w-2xl text-4xl font-bold tracking-tight text-neutral-900 sm:text-5xl">
          Learn at your own pace, prove what you know.
        </h1>
        <p className="mx-auto mt-5 max-w-xl text-lg text-neutral-600">
          Courses, quizzes, certificates, and progress tracking — built for learners
          who want more than just videos.
        </p>
        <div className="mt-8 flex items-center justify-center gap-3">
          <Link href="/register" className="btn-primary">
            Get started — it's free
          </Link>
          <Link href="/login" className="btn-ghost">
            I have an account
          </Link>
        </div>
      </div>
    </div>
  );
}
