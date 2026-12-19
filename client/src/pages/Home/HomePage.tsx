// HomePage.tsx — Public landing page placeholder (completed in Module 12).

import { Link } from 'react-router-dom';
import { Home } from 'lucide-react';

export default function HomePage() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center gap-6 bg-gradient-to-br from-brand-50 to-white p-8">
      <div className="flex items-center gap-3">
        <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-brand-500 text-white">
          <Home size={24} />
        </div>
        <h1 className="text-4xl font-bold text-brand-600">Nestora</h1>
      </div>
      <p className="text-lg text-gray-500">Find your space. Find your people.</p>
      <div className="flex gap-3">
        <Link to="/register" className="btn-primary px-6 py-2.5">
          Get started
        </Link>
        <Link to="/login" className="btn-secondary px-6 py-2.5">
          Sign in
        </Link>
      </div>
    </div>
  );
}
