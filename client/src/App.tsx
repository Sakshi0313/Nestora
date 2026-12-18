import { BrowserRouter, Routes, Route } from 'react-router-dom';

/**
 * App.tsx — root router.
 *
 * Module 0 provides only the shell. Full page routing is added in Module 2
 * (Auth) through Module 12 (Integration). Each module imports its pages here.
 */
function App() {
  return (
    <BrowserRouter>
      <Routes>
        {/* Module 0 placeholder — replaced in Module 12 */}
        <Route
          path="*"
          element={
            <div className="flex min-h-screen flex-col items-center justify-center gap-4 bg-gradient-to-br from-brand-50 to-white p-8">
              <div className="flex items-center gap-3">
                {/* Simple SVG logo placeholder */}
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  width="40"
                  height="40"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="#6475f3"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  <path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" />
                  <polyline points="9 22 9 12 15 12 15 22" />
                </svg>
                <h1 className="text-3xl font-bold text-brand-600">Nestora</h1>
              </div>
              <p className="text-gray-500">Find your space. Find your people.</p>
              <span className="rounded-full bg-brand-100 px-3 py-1 text-xs font-medium text-brand-700">
                Module 0 — Architecture initialized
              </span>
            </div>
          }
        />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
