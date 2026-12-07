import { Link, useParams } from 'react-router-dom';
import { useLocaleSection } from '../localization';
import NotFoundPage from './NotFoundPage';

type GuideSection = {
  heading: string;
  paragraphs: string[];
};

type GuideArticle = {
  slug: string;
  category: string;
  readTime: string;
  title: string;
  summary: string;
  sections: GuideSection[];
  relatedTools: Array<{ label: string; href: string }>;
};

type GuidesCopy = {
  eyebrow: string;
  title: string;
  subtitle: string;
  backToGuides: string;
  readGuide: string;
  tryToolsTitle: string;
  articles: GuideArticle[];
};

export default function GuidesPage() {
  const { locale = 'en', slug } = useParams();
  const copy = useLocaleSection<GuidesCopy>('guides');

  if (slug) {
    const article = copy.articles.find((item) => item.slug === slug);
    if (!article) {
      return <NotFoundPage locale={locale} />;
    }

    return (
      <main className="flex-1 bg-white">
        <div className="border-b border-slate-200 bg-[#f9fafc]">
          <div className="mx-auto max-w-4xl px-6 py-10 md:py-12">
            <Link
              to={`/${locale}/guides`}
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#3525cd] hover:underline"
            >
              <span className="material-symbols-outlined text-[18px]">arrow_back</span>
              <span>{copy.backToGuides}</span>
            </Link>
            <div className="mt-5 flex flex-wrap items-center gap-3 text-xs font-semibold text-slate-500">
              <span className="rounded-md border border-indigo-200 bg-indigo-50 px-2.5 py-1 text-[#3525cd]">
                {article.category}
              </span>
              <span>{article.readTime}</span>
            </div>
            <h1 className="mt-4 text-3xl font-bold tracking-tight text-slate-950 md:text-4xl">
              {article.title}
            </h1>
            <p className="mt-4 text-base leading-8 text-slate-600 md:text-lg">
              {article.summary}
            </p>
          </div>
        </div>

        <article className="mx-auto max-w-4xl px-6 py-10 md:py-14">
          <div className="space-y-10">
            {article.sections.map((section) => (
              <section key={section.heading} className="border-b border-slate-200 pb-8 last:border-b-0">
                <h2 className="text-xl font-bold text-slate-900">{section.heading}</h2>
                {section.paragraphs.map((paragraph) => (
                  <p key={paragraph} className="mt-4 text-base leading-8 text-slate-600">
                    {paragraph}
                  </p>
                ))}
              </section>
            ))}
          </div>

          {article.relatedTools.length > 0 && (
            <div className="mt-10 rounded-xl border border-slate-200 bg-[#f9fafc] p-6">
              <h2 className="text-base font-bold text-slate-900">{copy.tryToolsTitle}</h2>
              <div className="mt-4 flex flex-wrap gap-3">
                {article.relatedTools.map((tool) => (
                  <Link
                    key={tool.href}
                    to={`/${locale}/${tool.href}`}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-4 py-2 text-sm font-semibold text-slate-700 transition-colors hover:border-indigo-300 hover:text-[#3525cd]"
                  >
                    <span>{tool.label}</span>
                    <span className="material-symbols-outlined text-[16px]">arrow_forward</span>
                  </Link>
                ))}
              </div>
            </div>
          )}
        </article>
      </main>
    );
  }

  return (
    <main className="flex-1 bg-[#f9fafc]">
      <section className="border-b border-slate-200 bg-white">
        <div className="mx-auto max-w-[82rem] px-6 py-12 text-center md:py-14">
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#3525cd]">
            {copy.eyebrow}
          </p>
          <h1 className="mt-3 text-3xl font-bold tracking-tight text-slate-950 md:text-4xl">
            {copy.title}
          </h1>
          <p className="mx-auto mt-4 max-w-2xl text-base leading-7 text-slate-600">
            {copy.subtitle}
          </p>
        </div>
      </section>

      <section className="mx-auto max-w-[82rem] px-6 py-12">
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {copy.articles.map((article) => (
            <Link
              key={article.slug}
              to={`/${locale}/guides/${article.slug}`}
              className="group flex flex-col justify-between rounded-xl border border-slate-200 bg-white p-6 transition-all hover:-translate-y-0.5 hover:border-indigo-300"
            >
              <div>
                <div className="flex items-center justify-between gap-2 text-xs font-semibold text-slate-500">
                  <span className="rounded-md border border-indigo-200 bg-indigo-50 px-2.5 py-1 text-[#3525cd]">
                    {article.category}
                  </span>
                  <span>{article.readTime}</span>
                </div>
                <h2 className="mt-4 text-xl font-bold tracking-tight text-slate-950 group-hover:text-[#3525cd]">
                  {article.title}
                </h2>
                <p className="mt-3 text-sm leading-6 text-slate-600">{article.summary}</p>
              </div>
              <div className="mt-6 inline-flex items-center gap-1.5 text-sm font-semibold text-[#3525cd]">
                <span>{copy.readGuide}</span>
                <span className="material-symbols-outlined text-[16px]">arrow_forward</span>
              </div>
            </Link>
          ))}
        </div>
      </section>
    </main>
  );
}
