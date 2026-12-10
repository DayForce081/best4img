import { Link } from 'react-router-dom';
import { DEFAULT_LOCALE, getPreferredLocale } from '../i18n';
import { useLocaleSection } from '../localization';

export default function NotFoundPage() {
  const copy = useLocaleSection<{ title: string; body: string; home: string } | string>('notFound');
  const title = typeof copy === 'object' && copy?.title ? copy.title : 'Page not found';
  const body =
    typeof copy === 'object' && copy?.body
      ? copy.body
      : 'This page does not exist. Head back to the homepage to find the image tool you need.';
  const home = typeof copy === 'object' && copy?.home ? copy.home : 'Back to homepage';
  const locale = typeof window !== 'undefined' ? getPreferredLocale() : DEFAULT_LOCALE;

  return (
    <main className="flex min-h-[70vh] flex-col items-center justify-center bg-[#f9fafc] px-6 py-20 text-center">
      <p className="text-sm font-bold uppercase tracking-[0.2em] text-indigo-600">404</p>
      <h1 className="mt-4 text-3xl font-semibold tracking-tight text-slate-950 md:text-4xl">{title}</h1>
      <p className="mt-4 max-w-lg text-base leading-7 text-slate-600">{body}</p>
      <Link
        to={`/${locale}/`}
        className="mt-8 inline-flex items-center gap-2 rounded-lg bg-indigo-600 px-5 py-3 text-sm font-semibold text-white hover:bg-indigo-700"
      >
        <span className="material-symbols-outlined text-[18px]">home</span>
        {home}
      </Link>
    </main>
  );
}
