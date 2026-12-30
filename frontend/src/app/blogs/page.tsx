import Image from "next/image";
import Link from "next/link";
import type { Metadata } from "next";
import { blogPosts } from "@/lib/blogPosts";

export const metadata: Metadata = {
  title: "Vedic Astrology Blog | Alok Ji Parivar",
  description:
    "Explore articles from Alok Ji Parivar on Vedic astrology, Kundli guidance and personal consultations.",
  alternates: {
    canonical: "/blogs",
  },
};

export default function BlogsPage() {
  const [featuredPost, ...morePosts] = blogPosts;

  return (
    <div className="mx-auto w-full max-w-7xl px-4 pb-16 pt-8 sm:px-6 lg:px-8 lg:pt-12">
      <div className="mb-6 text-sm text-[var(--text-muted)]">
        <Link href="/" className="transition hover:text-[var(--plum)]">
          Home
        </Link>
        <span className="mx-2" aria-hidden="true">
          /
        </span>
        <span className="font-medium text-[var(--plum)]">Blogs</span>
      </div>

      <header className="mb-8 sm:mb-10">
        <p className="mb-2 text-sm font-semibold uppercase tracking-[0.18em] text-[var(--magenta)]">
          Alok Ji Parivar journal
        </p>
        <h1 className="font-display text-4xl font-bold leading-tight text-[var(--plum)] sm:text-5xl">
          Insights for your journey
        </h1>
        <p className="mt-3 max-w-2xl text-base leading-7 text-[var(--text-secondary)]">
          Read thoughtful guides to Vedic astrology, birth charts and personal consultations.
        </p>
      </header>

      {featuredPost && (
        <article className="overflow-hidden rounded-3xl border border-[var(--demo-line)] bg-white shadow-[var(--shadow-card)]">
          <div className="grid md:grid-cols-[1.05fr_0.95fr]">
            <div className="relative min-h-64 bg-[var(--cream-dark)] md:min-h-[420px]">
              <Image
                src={featuredPost.image}
                alt={featuredPost.imageAlt}
                fill
                priority
                sizes="(max-width: 768px) 100vw, 52vw"
                className="object-cover"
              />
            </div>
            <div className="flex flex-col justify-center p-6 sm:p-9 lg:p-12">
              <span className="mb-4 w-fit rounded-full bg-[var(--t-pink)] px-3 py-1 text-xs font-semibold uppercase tracking-wide text-[var(--plum)]">
                Featured · {featuredPost.category}
              </span>
              <h2 className="font-display text-3xl font-bold leading-tight text-[var(--plum)] sm:text-4xl">
                {featuredPost.title}
              </h2>
              <p className="mt-4 leading-7 text-[var(--text-secondary)]">{featuredPost.excerpt}</p>
              <Link
                href={`/blogs/${featuredPost.slug}`}
                className="demo-btn-amber mt-7 inline-flex w-fit items-center justify-center rounded-full px-6 py-3 text-sm font-semibold"
              >
                Read the article
                <span className="ml-2" aria-hidden="true">
                  →
                </span>
              </Link>
            </div>
          </div>
        </article>
      )}

      <section className="mt-12 sm:mt-16" aria-labelledby="latest-stories">
        <div className="mb-5 flex items-end justify-between border-b border-[var(--demo-line)] pb-4">
          <div>
            <p className="text-sm font-semibold uppercase tracking-[0.16em] text-[var(--magenta)]">
              Keep exploring
            </p>
            <h2 id="latest-stories" className="font-display mt-1 text-2xl font-bold text-[var(--plum)] sm:text-3xl">
              More stories
            </h2>
          </div>
          <span className="text-sm text-[var(--text-muted)]">{blogPosts.length} article{blogPosts.length === 1 ? "" : "s"}</span>
        </div>

        {morePosts.length > 0 ? (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {morePosts.map((post) => (
              <article
                key={post.slug}
                className="overflow-hidden rounded-2xl border border-[var(--demo-line)] bg-white shadow-[var(--shadow-soft)] transition hover:-translate-y-1 hover:shadow-[var(--shadow-card)]"
              >
                <Link href={`/blogs/${post.slug}`} className="group block">
                  <div className="relative aspect-[16/10] bg-[var(--cream-dark)]">
                    <Image
                      src={post.image}
                      alt={post.imageAlt}
                      fill
                      sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                      className="object-cover transition duration-300 group-hover:scale-[1.03]"
                    />
                  </div>
                  <div className="p-5">
                    <p className="text-xs font-semibold uppercase tracking-wide text-[var(--magenta)]">
                      {post.category}
                    </p>
                    <h3 className="font-display mt-2 text-xl font-bold leading-snug text-[var(--plum)]">
                      {post.title}
                    </h3>
                    <p className="mt-3 line-clamp-3 text-sm leading-6 text-[var(--text-secondary)]">{post.excerpt}</p>
                    <span className="mt-5 inline-flex items-center text-sm font-semibold text-[var(--plum)]">
                      Read article <span className="ml-2" aria-hidden="true">→</span>
                    </span>
                  </div>
                </Link>
              </article>
            ))}
          </div>
        ) : (
          <div className="rounded-2xl border border-[var(--demo-line)] bg-white/80 px-6 py-8 text-center sm:px-10">
            <h3 className="font-display text-xl font-bold text-[var(--plum)]">More stories are on the way</h3>
            <p className="mx-auto mt-2 max-w-xl leading-7 text-[var(--text-secondary)]">
              We’ll keep adding practical articles and traditional perspectives here. In the meantime, explore our
              consultation services.
            </p>
            <Link
              href="/#services"
              className="mt-5 inline-flex rounded-full border border-[var(--gold-border)] px-5 py-2.5 text-sm font-semibold text-[var(--plum)] transition hover:bg-[var(--t-cream)]"
            >
              Explore consultations
            </Link>
          </div>
        )}
      </section>
    </div>
  );
}
