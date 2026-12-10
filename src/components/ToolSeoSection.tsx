import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { useLocaleSection } from '../localization';
import { getLocalePath, normalizeLocale, DEFAULT_LOCALE } from '../i18n';

export function localizedHref(href: string, locale: string): string {
  if (/^(https?:)?\/\//.test(href) || href.startsWith('/')) return href;
  return `${getLocalePath(normalizeLocale(locale) ?? DEFAULT_LOCALE)}/${href}`;
}

export type ToolSeoCopy = {
  howToTitle: string;
  howToSteps: string[];
  faqTitle: string;
  faqs: Array<{ q: string; a: string }>;
  relatedTitle: string;
  related: Array<{ label: string; href: string }>;
};

export default function ToolSeoSection({ sectionKey }: { sectionKey: string }) {
  const { i18n } = useTranslation();
  const all = useLocaleSection<Record<string, ToolSeoCopy> | string>('toolSeo');
  const copy = typeof all === 'object' && all !== null ? all[sectionKey] : undefined;
  if (!copy || !copy.howToTitle) return null;

  return (
    <section className="border-t border-slate-200 bg-white">
      <div className="mx-auto max-w-[82rem] px-6 py-14 md:py-16">
        <div className="mx-auto max-w-3xl">
          <h2 className="text-2xl font-semibold tracking-tight text-slate-950 md:text-3xl">
            {copy.howToTitle}
          </h2>
          <ol className="mt-6 list-decimal space-y-3 pl-5 text-base leading-7 text-slate-600">
            {copy.howToSteps.map((step) => (
              <li key={step}>{step}</li>
            ))}
          </ol>
        </div>

        <div className="mx-auto mt-12 max-w-3xl">
          <h2 className="text-2xl font-semibold tracking-tight text-slate-950 md:text-3xl">
            {copy.faqTitle}
          </h2>
          <div className="mt-6 space-y-5">
            {copy.faqs.map((item) => (
              <details
                key={item.q}
                className="group rounded-xl border border-slate-200 bg-[#f9fafc] px-5 py-4 open:bg-white"
              >
                <summary className="cursor-pointer list-none text-base font-semibold text-slate-900 marker:content-none [&::-webkit-details-marker]:hidden">
                  <span className="flex items-start justify-between gap-4">
                    {item.q}
                    <span className="material-symbols-outlined shrink-0 text-slate-400 transition group-open:rotate-180">
                      expand_more
                    </span>
                  </span>
                </summary>
                <p className="mt-3 text-sm leading-7 text-slate-600">{item.a}</p>
              </details>
            ))}
          </div>
        </div>

        {copy.related?.length > 0 && (
          <div className="mx-auto mt-12 max-w-3xl">
            <h2 className="text-xl font-semibold text-slate-950">{copy.relatedTitle}</h2>
            <div className="mt-4 flex flex-wrap gap-3">
              {copy.related.map((item) => (
                <Link
                  key={item.href}
                  to={localizedHref(item.href, i18n.language)}
                  className="rounded-lg border border-slate-200 bg-[#f9fafc] px-4 py-2 text-sm font-semibold text-slate-700 transition-colors hover:border-indigo-300 hover:text-indigo-700"
                >
                  {item.label}
                </Link>
              ))}
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
