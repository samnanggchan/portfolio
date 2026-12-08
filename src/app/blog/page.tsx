/* eslint-disable @next/next/no-img-element */
import BlurFade from "@/components/magicui/blur-fade";
import { allPosts } from "content-collections";
import Link from "next/link";
import type { Metadata } from "next";
import { paginate, normalizePage } from "@/lib/pagination";
import { BookOpen, ChevronRight, Clock, Layers } from "lucide-react";

export const metadata: Metadata = {
  title: "Blog",
  description:
    "Engineering articles on Spring Boot microservices, distributed systems, Kafka, clean architecture, and modern full-stack development.",
  openGraph: {
    title: "Blog",
    description:
      "Engineering articles on Spring Boot microservices, distributed systems, Kafka, clean architecture, and modern full-stack development.",
  },
  twitter: {
    card: "summary_large_image",
    title: "Blog",
    description:
      "Engineering articles on Spring Boot microservices, distributed systems, Kafka, clean architecture, and modern full-stack development.",
  },
};

const PAGE_SIZE = 7;
const BLUR_FADE_DELAY = 0.04;
const SERIES_NAME = "Spring Microservices Architecture";

const SERIES_TOPICS = [
  "Monolithic vs Microservices",
  "Netflix Eureka Discovery",
  "Spring Cloud Config",
  "Spring Cloud Gateway",
  "REST & WebClient",
  "Apache Kafka Events",
  "Spring Security & JWT",
  "Saga Pattern",
  "Resilience4j Circuit Breaker",
  "Micrometer, Prometheus & Grafana",
  "Docker Compose",
  "Database-per-Service",
] as const;

export default async function BlogPage({
  searchParams,
}: {
  searchParams: Promise<{ page?: string; category?: string }>;
}) {
  const { page: pageParam, category: categoryParam } = await searchParams;

  const sortedPosts = [...allPosts].sort(
    (a, b) =>
      new Date(b.publishedAt).getTime() - new Date(a.publishedAt).getTime()
  );

  const categories = [
    "All",
    ...Array.from(new Set(sortedPosts.map((post) => post.category))).sort(),
  ];
  const activeCategory =
    categoryParam && categories.includes(categoryParam) ? categoryParam : "All";

  const filteredPosts =
    activeCategory === "All"
      ? sortedPosts
      : sortedPosts.filter((post) => post.category === activeCategory);

  const seriesPosts = sortedPosts
    .filter((post) => post.series === SERIES_NAME)
    .sort((a, b) => (a.seriesOrder ?? 99) - (b.seriesOrder ?? 99));

  const totalPages = Math.max(1, Math.ceil(filteredPosts.length / PAGE_SIZE));
  const currentPage = normalizePage(pageParam, totalPages);
  const { items: paginatedPosts, pagination } = paginate(filteredPosts, {
    page: currentPage,
    pageSize: PAGE_SIZE,
  });

  const buildPageHref = (page: number) => {
    const params = new URLSearchParams();
    if (activeCategory !== "All") params.set("category", activeCategory);
    if (page > 1) params.set("page", String(page));
    const query = params.toString();
    return query ? `/blog?${query}` : "/blog";
  };

  return (
    <section id="blog">
      <BlurFade delay={BLUR_FADE_DELAY}>
        <h1 className="text-2xl font-semibold tracking-tight mb-2">
          Blog{" "}
          <span className="ml-1 bg-card border border-border rounded-md px-2 py-1 text-muted-foreground text-sm">
            {filteredPosts.length} posts
          </span>
        </h1>
        <p className="text-sm text-muted-foreground mb-6">
          Notes on Spring Boot microservices, distributed systems, event-driven
          architecture, and full-stack engineering.
        </p>
      </BlurFade>

      {seriesPosts.length > 0 && currentPage === 1 && activeCategory === "All" && (
        <BlurFade delay={BLUR_FADE_DELAY * 1.5}>
          <div className="mb-8 rounded-xl border border-border bg-card p-4 sm:p-5">
            <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
              <div className="inline-flex items-center gap-1.5 text-xs font-medium text-foreground">
                <Layers className="size-3.5 text-muted-foreground" />
                <span>Learning Series · {SERIES_NAME}</span>
              </div>
              <span className="rounded-md border border-border bg-muted/50 px-2 py-0.5 text-[11px] font-medium text-muted-foreground">
                {seriesPosts.length} Parts · 12 Core Topics
              </span>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-[200px_1fr] items-center">
              <Link
                href={`/blog/${seriesPosts[0]._meta.path.replace(/\.mdx$/, "")}`}
                className="overflow-hidden rounded-lg border border-border bg-muted/30 block"
              >
                <img
                  src="/blog/spring-boot-microservices-architecture.jpg"
                  alt="Spring Boot Microservices Architecture Diagram"
                  className="w-full h-auto object-contain"
                />
              </Link>
              <div className="flex flex-col gap-2.5">
                <p className="text-xs leading-relaxed text-muted-foreground">
                  A structured backend engineering series covering service
                  decomposition, Spring Cloud Gateway, Kafka event streaming,
                  Resilience4j, observability, Hexagonal DDD, and CDC with
                  Debezium.
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5">
                  {seriesPosts.map((sp) => {
                    const slug = sp._meta.path.replace(/\.mdx$/, "");
                    return (
                      <Link
                        key={slug}
                        href={`/blog/${slug}`}
                        className="flex items-center gap-1.5 rounded-md border border-border/70 bg-background/70 px-2.5 py-1.5 text-xs text-foreground hover:bg-accent/60 transition-colors"
                      >
                        <span className="font-mono text-[11px] text-muted-foreground">
                          0{sp.seriesOrder}
                        </span>
                        <span className="truncate font-medium">{sp.title}</span>
                      </Link>
                    );
                  })}
                </div>
              </div>
            </div>

            <div className="mt-3 pt-3 border-t border-border/60 flex flex-wrap gap-1.5">
              {SERIES_TOPICS.map((topic) => (
                <span
                  key={topic}
                  className="rounded-md bg-muted/60 px-2 py-0.5 text-[11px] text-muted-foreground"
                >
                  {topic}
                </span>
              ))}
            </div>
          </div>
        </BlurFade>
      )}

      <BlurFade delay={BLUR_FADE_DELAY * 2}>
        <div className="flex flex-wrap gap-1.5 mb-6">
          {categories.map((category) => {
            const isActive = category === activeCategory;
            const href =
              category === "All"
                ? "/blog"
                : `/blog?category=${encodeURIComponent(category)}`;
            return (
              <Link
                key={category}
                href={href}
                className={`rounded-lg border px-2.5 py-1 text-xs font-medium transition-colors ${
                  isActive
                    ? "border-foreground bg-foreground text-background"
                    : "border-border bg-background text-muted-foreground hover:bg-accent/50 hover:text-foreground"
                }`}
              >
                {category}
              </Link>
            );
          })}
        </div>
      </BlurFade>

      {paginatedPosts.length > 0 ? (
        <>
          <BlurFade delay={BLUR_FADE_DELAY * 2.5}>
            <div className="flex flex-col gap-6">
              {paginatedPosts.map((post, id) => {
                const slug = post._meta.path.replace(/\.mdx$/, "");
                const indexNumber = (pagination.page - 1) * PAGE_SIZE + id + 1;
                const wasUpdated =
                  post.updatedAt && post.updatedAt !== post.publishedAt;

                return (
                  <BlurFade delay={BLUR_FADE_DELAY * 3 + id * 0.04} key={slug}>
                    <Link
                      className="flex items-start gap-x-2.5 group cursor-pointer rounded-xl border border-transparent p-2 -mx-2 hover:border-border hover:bg-card/60 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
                      href={`/blog/${slug}`}
                    >
                      <span className="text-xs font-mono tabular-nums font-medium mt-[5px] text-muted-foreground">
                        {String(indexNumber).padStart(2, "0")}.
                      </span>
                      <div className="flex flex-col gap-y-1.5 flex-1 min-w-0">
                        <div className="flex flex-wrap items-center gap-1.5">
                          <span className="rounded-md border border-border bg-muted/40 px-2 py-0.5 text-[11px] font-medium text-foreground">
                            {post.category}
                          </span>
                          <span className="rounded-md border border-border px-2 py-0.5 text-[11px] text-muted-foreground">
                            {post.difficulty}
                          </span>
                          {post.series && post.seriesOrder && (
                            <span className="inline-flex items-center gap-1 rounded-md border border-border bg-background px-2 py-0.5 text-[11px] text-muted-foreground">
                              <BookOpen className="size-2.5" />
                              Series Part {post.seriesOrder}
                            </span>
                          )}
                        </div>

                        <p className="tracking-tight text-lg font-medium leading-snug">
                          <span className="group-hover:text-foreground transition-colors">
                            {post.title}
                            <ChevronRight
                              className="ml-1 inline-block size-4 stroke-3 text-muted-foreground opacity-0 -translate-x-2 transition-all duration-200 group-hover:opacity-100 group-hover:translate-x-0"
                              aria-hidden
                            />
                          </span>
                        </p>

                        <p className="text-sm text-muted-foreground line-clamp-2">
                          {post.summary}
                        </p>

                        <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-muted-foreground pt-0.5">
                          <span>{post.publishedAt}</span>
                          {wasUpdated && <span>Updated {post.updatedAt}</span>}
                          <span className="inline-flex items-center gap-1">
                            <Clock className="size-3" />
                            {post.readingTime}
                          </span>
                        </div>
                      </div>
                    </Link>
                  </BlurFade>
                );
              })}
            </div>
          </BlurFade>

          {pagination.totalPages > 1 && (
            <BlurFade delay={BLUR_FADE_DELAY * 4}>
              <div className="flex gap-3 flex-row items-center justify-between mt-8">
                <div className="text-sm text-muted-foreground">
                  Page {pagination.page} of {pagination.totalPages}
                </div>
                <div className="flex gap-2 sm:justify-end">
                  {pagination.hasPreviousPage ? (
                    <Link
                      href={buildPageHref(pagination.page - 1)}
                      className="h-8 w-fit px-2.5 flex items-center justify-center text-sm border border-border rounded-lg hover:bg-accent/50 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
                    >
                      Previous
                    </Link>
                  ) : (
                    <span className="h-8 w-fit px-2.5 flex items-center justify-center text-sm border border-border rounded-lg opacity-50 cursor-not-allowed">
                      Previous
                    </span>
                  )}
                  {pagination.hasNextPage ? (
                    <Link
                      href={buildPageHref(pagination.page + 1)}
                      className="h-8 w-fit px-2.5 flex items-center justify-center text-sm border border-border rounded-lg hover:bg-accent/50 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
                    >
                      Next
                    </Link>
                  ) : (
                    <span className="h-8 w-fit px-2.5 flex items-center justify-center text-sm border border-border rounded-lg opacity-50 cursor-not-allowed">
                      Next
                    </span>
                  )}
                </div>
              </div>
            </BlurFade>
          )}
        </>
      ) : (
        <BlurFade delay={BLUR_FADE_DELAY * 2}>
          <div className="flex flex-col items-center justify-center py-12 px-4 border border-border rounded-xl">
            <p className="text-muted-foreground text-center">
              No blog posts match this category yet.
            </p>
          </div>
        </BlurFade>
      )}
    </section>
  );
}
