import { allPosts } from "content-collections";
import { formatDate } from "@/lib/utils";
import { DATA } from "@/data/resume";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { MDXContent } from "@content-collections/mdx/react";
import { mdxComponents } from "@/mdx-components";
import Link from "next/link";
import { ChevronLeft, ChevronRight, Clock, Layers } from "lucide-react";

function getSortedPosts() {
  return [...allPosts].sort(
    (a, b) =>
      new Date(b.publishedAt).getTime() - new Date(a.publishedAt).getTime()
  );
}

const getSlug = (post: (typeof allPosts)[number]) =>
  post._meta.path.replace(/\.mdx$/, "");

export async function generateStaticParams() {
  return allPosts.map((post) => ({
    slug: getSlug(post),
  }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{
    slug: string;
  }>;
}): Promise<Metadata | undefined> {
  const { slug } = await params;
  const post = allPosts.find((p) => getSlug(p) === slug);

  if (!post) {
    return undefined;
  }

  const {
    title,
    publishedAt: publishedTime,
    updatedAt: modifiedTime,
    summary: description,
    image,
    tags,
  } = post;

  const ogImage = image
    ? image.startsWith("http")
      ? image
      : `${DATA.url.replace(/\/$/, "")}${image}`
    : undefined;

  return {
    title,
    description,
    keywords: tags,
    openGraph: {
      title,
      description,
      type: "article",
      publishedTime,
      ...(modifiedTime && { modifiedTime }),
      url: `${DATA.url.replace(/\/$/, "")}/blog/${slug}`,
      ...(ogImage && {
        images: [{ url: ogImage }],
      }),
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      ...(ogImage && {
        images: [ogImage],
      }),
    },
  };
}

export default async function Blog({
  params,
}: {
  params: Promise<{
    slug: string;
  }>;
}) {
  const { slug } = await params;
  const sortedPosts = getSortedPosts();
  const currentIndex = sortedPosts.findIndex((p) => getSlug(p) === slug);
  const post = sortedPosts[currentIndex];

  if (!post) {
    notFound();
  }

  const previousPost = currentIndex > 0 ? sortedPosts[currentIndex - 1] : null;
  const nextPost =
    currentIndex < sortedPosts.length - 1
      ? sortedPosts[currentIndex + 1]
      : null;

  const seriesPosts = post.series
    ? sortedPosts
        .filter((p) => p.series === post.series)
        .sort((a, b) => (a.seriesOrder ?? 99) - (b.seriesOrder ?? 99))
    : [];

  const explicitRelated = post.relatedSlugs
    .map((relatedSlug) => sortedPosts.find((p) => getSlug(p) === relatedSlug))
    .filter((p): p is (typeof sortedPosts)[number] => Boolean(p));

  const fallbackRelated = sortedPosts.filter(
    (p) =>
      getSlug(p) !== slug &&
      !explicitRelated.some((er) => getSlug(er) === getSlug(p)) &&
      (p.category === post.category ||
        p.tags.some((tag) => post.tags.includes(tag)))
  );

  const relatedPosts = [...explicitRelated, ...fallbackRelated].slice(0, 3);
  const wasUpdated = post.updatedAt && post.updatedAt !== post.publishedAt;

  const jsonLdContent = JSON.stringify({
    "@context": "https://schema.org",
    "@type": "BlogPosting",
    headline: post.title,
    datePublished: post.publishedAt,
    dateModified: post.updatedAt ?? post.publishedAt,
    description: post.summary,
    keywords: post.tags.join(", "),
    image: post.image
      ? post.image.startsWith("http")
        ? post.image
        : `${DATA.url.replace(/\/$/, "")}${post.image}`
      : `${DATA.url.replace(/\/$/, "")}/blog/${slug}/opengraph-image`,
    url: `${DATA.url.replace(/\/$/, "")}/blog/${slug}`,
    author: {
      "@type": "Person",
      name: post.author ?? DATA.name,
    },
  }).replace(/</g, "\\u003c");

  return (
    <section id="blog">
      <script
        type="application/ld+json"
        suppressHydrationWarning
        dangerouslySetInnerHTML={{
          __html: jsonLdContent,
        }}
      />
      <div className="flex justify-start gap-4 items-center">
        <Link
          href="/blog"
          className="text-sm text-muted-foreground hover:text-foreground transition-colors border border-border rounded-lg px-2.5 py-1 inline-flex items-center gap-1 mb-6 group"
          aria-label="Back to Blog"
        >
          <ChevronLeft className="size-3 group-hover:-translate-x-px transition-transform" />
          Back to Blog
        </Link>
      </div>

      <div className="flex flex-col gap-3">
        <div className="flex flex-wrap items-center gap-2">
          <span className="rounded-md border border-border bg-muted/50 px-2.5 py-0.5 text-xs font-medium text-foreground">
            {post.category}
          </span>
          <span className="rounded-md border border-border px-2.5 py-0.5 text-xs text-muted-foreground">
            {post.difficulty}
          </span>
          <span className="inline-flex items-center gap-1 text-xs text-muted-foreground">
            <Clock className="size-3.5" />
            {post.readingTime}
          </span>
        </div>

        <h1 className="title font-semibold text-3xl md:text-4xl tracking-tighter leading-tight">
          {post.title}
        </h1>

        <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-muted-foreground">
          <span>By {post.author ?? DATA.name}</span>
          <span>·</span>
          <span>Published {formatDate(post.publishedAt)}</span>
          {wasUpdated && post.updatedAt && (
            <>
              <span>·</span>
              <span>Updated {formatDate(post.updatedAt)}</span>
            </>
          )}
        </div>

        {post.tags.length > 0 && (
          <div className="flex flex-wrap gap-1.5 pt-1">
            {post.tags.map((tag) => (
              <span
                key={tag}
                className="rounded-md bg-muted/60 px-2 py-0.5 text-xs text-muted-foreground"
              >
                #{tag}
              </span>
            ))}
          </div>
        )}
      </div>

      {seriesPosts.length > 0 && (
        <div className="mt-6 rounded-xl border border-border bg-card p-4">
          <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
            <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-foreground">
              <Layers className="size-3.5 text-muted-foreground" />
              <span>{post.series}</span>
            </div>
            {post.seriesOrder && (
              <span className="text-xs text-muted-foreground">
                Part {post.seriesOrder} of {seriesPosts.length}
              </span>
            )}
          </div>
          <ol className="grid grid-cols-1 sm:grid-cols-2 gap-1.5">
            {seriesPosts.map((sp) => {
              const spSlug = getSlug(sp);
              const isCurrent = spSlug === slug;
              return (
                <li key={spSlug}>
                  <Link
                    href={`/blog/${spSlug}`}
                    className={`flex items-center gap-2 rounded-lg border px-2.5 py-1.5 text-xs transition-colors ${
                      isCurrent
                        ? "border-foreground/40 bg-accent font-semibold text-foreground"
                        : "border-border/60 bg-background/70 text-muted-foreground hover:bg-accent/50 hover:text-foreground"
                    }`}
                  >
                    <span className="font-mono text-[11px]">
                      0{sp.seriesOrder}
                    </span>
                    <span className="truncate">{sp.title}</span>
                  </Link>
                </li>
              );
            })}
          </ol>
        </div>
      )}

      <div className="my-6 flex w-full items-center">
        <div
          className="flex-1 h-px bg-border"
          style={{
            maskImage:
              "linear-gradient(90deg, transparent, black 8%, black 92%, transparent)",
            WebkitMaskImage:
              "linear-gradient(90deg, transparent, black 8%, black 92%, transparent)",
          }}
        />
      </div>

      <article className="prose max-w-full text-pretty font-sans leading-relaxed text-muted-foreground dark:prose-invert">
        <MDXContent code={post.mdx} components={mdxComponents} />
      </article>

      {relatedPosts.length > 0 && (
        <aside className="mt-12 pt-8 border-t border-border">
          <h2 className="text-base font-semibold tracking-tight mb-4">
            Related Articles
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            {relatedPosts.map((rp) => {
              const rpSlug = getSlug(rp);
              return (
                <Link
                  key={rpSlug}
                  href={`/blog/${rpSlug}`}
                  className="group flex flex-col justify-between gap-2 rounded-xl border border-border bg-card p-3.5 hover:bg-accent/50 transition-colors"
                >
                  <div className="flex flex-col gap-1.5">
                    <span className="text-[11px] font-medium text-muted-foreground">
                      {rp.category} · {rp.difficulty}
                    </span>
                    <span className="text-sm font-medium leading-snug text-foreground group-hover:underline">
                      {rp.title}
                    </span>
                  </div>
                  <span className="text-[11px] text-muted-foreground inline-flex items-center gap-1">
                    <Clock className="size-3" />
                    {rp.readingTime}
                  </span>
                </Link>
              );
            })}
          </div>
        </aside>
      )}

      <nav className="mt-10 pt-8 border-t border-border max-w-2xl">
        <div className="flex flex-col sm:flex-row justify-between gap-4">
          {previousPost ? (
            <Link
              href={`/blog/${getSlug(previousPost)}`}
              className="group flex-1 flex flex-col gap-1 p-4 rounded-lg border border-border hover:bg-accent/50 transition-colors"
            >
              <span className="flex items-center gap-1 text-xs text-muted-foreground">
                <ChevronLeft className="size-3" />
                Previous
              </span>
              <span className="text-sm font-medium group-hover:text-foreground transition-colors whitespace-normal wrap-break-word">
                {previousPost.title}
              </span>
            </Link>
          ) : (
            <div className="hidden sm:block flex-1" />
          )}

          {nextPost ? (
            <Link
              href={`/blog/${getSlug(nextPost)}`}
              className="group flex-1 flex flex-col gap-1 p-4 rounded-lg border border-border hover:bg-accent/50 transition-colors text-right"
            >
              <span className="flex items-center justify-end gap-1 text-xs text-muted-foreground">
                Next
                <ChevronRight className="size-3" />
              </span>
              <span className="text-sm font-medium group-hover:text-foreground transition-colors whitespace-normal wrap-break-word">
                {nextPost.title}
              </span>
            </Link>
          ) : (
            <div className="hidden sm:block flex-1" />
          )}
        </div>
      </nav>
    </section>
  );
}
