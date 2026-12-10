import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { useLocaleSection } from '../localization';
import { getLocalePath, normalizeLocale, DEFAULT_LOCALE } from '../i18n';

export function localizedHref(href: string, locale: string): string {
  if (/^(https?:)?\/\//.test(href) || href.startsWith('/')) return href;
  return `${getLocalePath(normalizeLocale(locale) ?? DEFAULT_LOCALE)}/${href}/`;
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
  if (!copy || !copy.related?.length) return null;

  return (
    <section className="border-t border-slate-200 bg-white">
      <div className="mx-auto max-w-[82rem] px-6 py-10 md:py-12">
        {copy.related?.length > 0 && (
          <div className="mx-auto max-w-3xl">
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
