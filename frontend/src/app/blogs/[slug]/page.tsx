import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { blogPosts, type BlogTextLink } from "@/lib/blogPosts";
import { siteBrand } from "@/config/site";

type BlogPostPageProps = {
  params: Promise<{ slug: string }>;
};

function findPost(slug: string) {
  return blogPosts.find((post) => post.slug === slug);
}

function headingId(text: string) {
  return text.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
}

function renderParagraph(text: string, links: BlogTextLink[] = []) {
  const matches = links
    .map((link) => ({ ...link, index: text.indexOf(link.text) }))
    .filter((link) => link.index >= 0)
    .sort((a, b) => a.index - b.index);

  if (matches.length === 0) return text;

  const parts: React.ReactNode[] = [];
  let cursor = 0;

  matches.forEach((link, index) => {
    parts.push(text.slice(cursor, link.index));
    parts.push(
      <Link
        key={`${link.href}-${index}`}
        href={link.href}
        className="font-semibold text-[var(--plum)] underline decoration-[var(--magenta)] underline-offset-4"
      >
        {link.text}
      </Link>,
    );
    cursor = link.index + link.text.length;
  });

  parts.push(text.slice(cursor));
  return parts;
}

export function generateStaticParams() {
  return blogPosts.map((post) => ({ slug: post.slug }));
}

export async function generateMetadata({ params }: BlogPostPageProps): Promise<Metadata> {
  const { slug } = await params;
  const post = findPost(slug);

  if (!post) {
    return { title: "Blog | Alok Ji Parivar" };
  }

  return {
    title: post.seoTitle,
    description: post.description,
    alternates: {
      canonical: `/blogs/${post.slug}`,
    },
    openGraph: {
      title: post.seoTitle,
      description: post.description,
      type: "article",
      url: `${siteBrand.siteUrl}/blogs/${post.slug}`,
      images: [{ url: post.image, alt: post.imageAlt }],
    },
  };
}

export default async function BlogPostPage({ params }: BlogPostPageProps) {
  const { slug } = await params;
  const post = findPost(slug);

  if (!post) notFound();

  return (
    <div className="mx-auto w-full max-w-7xl px-4 pb-16 pt-8 sm:px-6 lg:px-8">
      <nav aria-label="Breadcrumb" className="mb-6 text-sm text-[var(--text-muted)]">
        <Link href="/" className="transition hover:text-[var(--plum)]">
          Home
        </Link>
        <span className="mx-2" aria-hidden="true">
          /
        </span>
        <Link href="/blogs" className="transition hover:text-[var(--plum)]">
          Blogs
        </Link>
        <span className="mx-2" aria-hidden="true">
          /
        </span>
        <span className="text-[var(--plum)]">{post.category}</span>
      </nav>

      <header className="mx-auto max-w-4xl">
        <p className="mb-3 text-sm font-semibold uppercase tracking-[0.16em] text-[var(--magenta)]">
          {post.category}
        </p>
        <h1 className="font-display text-3xl font-bold leading-tight text-[var(--plum)] sm:text-4xl lg:text-5xl">
          {post.title}
        </h1>
        <p className="mt-5 text-lg leading-8 text-[var(--text-secondary)]">{post.excerpt}</p>
      </header>

      <div className="relative mx-auto mt-8 aspect-[16/9] max-w-5xl overflow-hidden rounded-3xl bg-[var(--cream-dark)] shadow-[var(--shadow-card)]">
        <Image
          src={post.image}
          alt={post.imageAlt}
          fill
          priority
          sizes="(max-width: 1024px) 100vw, 1024px"
          className="object-cover"
        />
      </div>

      <div className="mx-auto mt-10 grid max-w-6xl gap-10 lg:grid-cols-[minmax(0,1fr)_280px] lg:gap-14">
        <article className="min-w-0">
          <div className="space-y-5">
            {post.content.map((block, index) => {
              if (block.type === "heading") {
                const id = headingId(block.text);
                return block.level === 2 ? (
                  <h2
                    key={`${id}-${index}`}
                    id={id}
                    className="font-display border-b border-[var(--demo-line)] pb-2 pt-5 text-2xl font-bold leading-snug text-[var(--plum)] sm:text-3xl"
                  >
                    {block.text}
                  </h2>
                ) : (
                  <h3
                    key={`${id}-${index}`}
                    id={id}
                    className="font-display pt-3 text-xl font-bold leading-snug text-[var(--plum)] sm:text-2xl"
                  >
                    {block.text}
                  </h3>
                );
              }

              if (block.type === "cta") {
                return (
                  <div
                    key={`cta-${index}`}
                    className="my-8 rounded-2xl bg-[var(--t-cream)] p-6 text-center sm:p-8"
                  >
                    <Link
                      href="/#services"
                      className="demo-btn-amber inline-flex rounded-full px-6 py-3 text-sm font-semibold"
                    >
                      {block.text}
                    </Link>
                  </div>
                );
              }

              if (block.type === "disclaimer") {
                return (
                  <aside
                    key={`disclaimer-${index}`}
                    className="rounded-xl border border-[var(--demo-line)] bg-white/75 p-5 text-sm leading-7 text-[var(--text-muted)]"
                  >
                    <p className="mb-1 font-semibold text-[var(--plum)]">Important note</p>
                    <p>{block.text}</p>
                  </aside>
                );
              }

              if (block.type === "table") {
                return (
                  <div key={`table-${index}`} className="my-8 overflow-x-auto rounded-2xl border border-[var(--demo-line)]">
                    <table className="w-full border-collapse text-left text-sm">
                      <thead className="bg-[var(--t-cream)]">
                        <tr>
                          {block.headers.map((header) => (
                            <th key={header} scope="col" className="border-b border-[var(--demo-line)] px-4 py-3 font-semibold text-[var(--plum)]">
                              {header}
                            </th>
                          ))}
                        </tr>
                      </thead>
                      <tbody>
                        {block.rows.map((row, rowIndex) => (
                          <tr key={rowIndex} className="odd:bg-white/55">
                            {row.map((cell, cellIndex) => (
                              <td key={cellIndex} className="border-b border-[var(--demo-line)] px-4 py-3 leading-6 text-[var(--text-secondary)]">
                                {cell}
                              </td>
                            ))}
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                );
              }

              if (block.type !== "paragraph") return null;

              return (
                <p key={`paragraph-${index}`} className="text-base leading-8 text-[var(--text-secondary)]">
                  {renderParagraph(block.text, block.links)}
                </p>
              );
            })}
          </div>

          <div className="mt-10 border-t border-[var(--demo-line)] pt-6">
            <Link href="/blogs" className="font-semibold text-[var(--plum)] transition hover:text-[var(--magenta)]">
              ← Back to all articles
            </Link>
          </div>
        </article>

        <aside className="h-fit rounded-2xl border border-[var(--demo-line)] bg-white p-6 shadow-[var(--shadow-soft)] lg:sticky lg:top-24">
          <p className="text-sm font-semibold uppercase tracking-wide text-[var(--magenta)]">Personal guidance</p>
          <h2 className="font-display mt-2 text-2xl font-bold leading-snug text-[var(--plum)]">
            Have questions about your birth chart?
          </h2>
          <p className="mt-3 text-sm leading-6 text-[var(--text-secondary)]">
            Explore a one-to-one consultation and discuss the topics that matter to you.
          </p>
          <Link
            href="/#services"
            className="demo-btn-amber mt-5 inline-flex w-full justify-center rounded-full px-5 py-3 text-sm font-semibold"
          >
            Explore consultations
          </Link>
        </aside>
      </div>
    </div>
  );
}
