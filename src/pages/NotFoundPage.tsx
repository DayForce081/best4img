import { Link } from 'react-router-dom';

export default function NotFoundPage({ locale }: { locale: string }) {
  const home = locale || 'en';
  const zh = home === 'zh' || home === 'zh-tw';
  return (
    <main className="mx-auto max-w-xl px-6 py-20 text-center">
      <meta name="robots" content="noindex" />
      <h1 className="text-3xl font-bold">404: {zh ? '找不到页面' : 'Page not found'}</h1>
      <Link className="mt-6 inline-block font-semibold text-indigo-700" to={`/${home}`}>
        {zh ? '返回工具首页' : 'Back to image tools'}
      </Link>
    </main>
  );
}
