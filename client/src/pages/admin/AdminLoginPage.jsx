import { Aperture, ArrowLeft, Eye, EyeOff } from 'lucide-react';
import { useState } from 'react';
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom';
import { ThemeToggle } from '../../components/ThemeToggle.jsx';
import { Button, ErrorBanner, Input } from '../../components/ui/index.js';
import { mockMedia } from '../../data/mockMedia.js';
import { siteConfig } from '../../data/siteConfig.js';
import { useSeo } from '../../lib/useSeo.js';
import { useGetMeQuery, useLoginMutation } from '../../store/api/authApi.js';
import { getApiErrorMessage } from '../../store/api/baseApi.js';

export function AdminLoginPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const [login, { isLoading }] = useLoginMutation();
  const session = useGetMeQuery();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [errors, setErrors] = useState({});
  const [formError, setFormError] = useState('');

  useSeo({ title: 'Studio CMS Sign In', noindex: true });

  const redirectTo = location.state?.from?.startsWith('/admin') ? location.state.from : '/admin';

  if (session.isSuccess) {
    return <Navigate to={redirectTo} replace />;
  }

  const handleSubmit = async (event) => {
    event.preventDefault();
    const nextErrors = {};
    if (!email.trim() || !email.includes('@')) {
      nextErrors.email = 'Enter a valid email address.';
    }
    if (!password) {
      nextErrors.password = 'Password is required.';
    }

    setErrors(nextErrors);
    setFormError('');
    if (Object.keys(nextErrors).length > 0) return;

    try {
      await login({ email: email.trim(), password }).unwrap();
      navigate(redirectTo, { replace: true });
    } catch (err) {
      setPassword('');
      setFormError(getApiErrorMessage(err, 'Sign-in failed. Please try again.'));
    }
  };

  return (
    <div className="grid min-h-screen grid-cols-1 bg-light-surface text-light-on-surface lg:grid-cols-12 dark:bg-dark-surface dark:text-dark-on-surface">
      {/* Editorial Visual Panel (Desktop) */}
      <aside className="relative hidden overflow-hidden bg-dark-surface lg:col-span-6 lg:flex lg:flex-col lg:justify-between lg:p-gutter-xl">
        <img
          src={mockMedia[0].src}
          alt=""
          aria-hidden="true"
          className="absolute inset-0 h-full w-full object-cover opacity-55"
        />
        <div
          className="absolute inset-0 bg-gradient-to-t from-dark-surface via-dark-surface/55 to-dark-surface/35"
          aria-hidden="true"
        />

        <div className="relative z-10 flex items-center gap-2.5 text-dark-on-surface">
          <span className="inline-flex h-9 w-9 items-center justify-center rounded-sm border border-dark-primary text-dark-primary">
            <Aperture className="h-4 w-4" aria-hidden="true" />
          </span>
          <span className="font-headline text-xl font-medium">{siteConfig.brandName}</span>
        </div>

        <div className="relative z-10 max-w-md">
          <p className="font-label text-xs uppercase tracking-[0.16em] text-dark-primary">
            Private Owner Workspace
          </p>
          <h2 className="mt-3 font-display text-4xl font-medium leading-tight text-dark-on-surface">
            Curate every frame, story, and film in one calm workspace.
          </h2>
        </div>
      </aside>

      {/* Form Area */}
      <div className="flex flex-col lg:col-span-6">
        <header className="flex h-16 items-center justify-between border-b border-light-outline-variant px-gutter-lg sm:px-gutter-xl dark:border-dark-outline-variant">
          <Link
            to="/"
            className="inline-flex items-center gap-2 font-label text-xs font-medium text-light-on-surface-variant hover:text-light-primary dark:text-dark-on-surface-variant dark:hover:text-dark-primary"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            <span>Back to Public Site</span>
          </Link>
          <ThemeToggle />
        </header>

        <main className="flex flex-1 items-center justify-center px-gutter-lg py-section-sm">
          <div className="flex w-full max-w-md flex-col gap-6 rounded-md border border-light-outline-variant bg-light-surface-container p-gutter-lg sm:p-gutter-xl dark:border-dark-outline-variant dark:bg-dark-surface-container">
            <div>
              <h1 className="font-headline text-3xl font-medium text-light-on-surface dark:text-dark-on-surface">
                Studio CMS Sign In
              </h1>
              <p className="mt-1.5 text-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                Owner access only. No public account registration is available.
              </p>
            </div>

            {location.state?.passwordReset && (
              <div role="status" className="rounded-md border border-success/40 bg-success/10 px-4 py-3 text-sm text-light-on-surface dark:text-dark-on-surface">
                Your password was updated. Sign in with the new password.
              </div>
            )}

            {formError && (
              <ErrorBanner title="Could not sign in" message={formError} onDismiss={() => setFormError('')} />
            )}

            <form onSubmit={handleSubmit} className="flex flex-col gap-4" noValidate>
              <Input
                label="Email Address"
                type="email"
                autoComplete="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                error={errors.email}
                placeholder="owner@studio.example"
              />

              <div className="relative">
                <Input
                  label="Password"
                  type={showPassword ? 'text' : 'password'}
                  autoComplete="current-password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  error={errors.password}
                  placeholder="Enter password"
                  inputClassName="pr-11"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                  className="absolute right-2.5 top-[30px] inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded text-light-on-surface-variant hover:text-light-on-surface focus-visible:outline-2 focus-visible:outline-light-primary dark:text-dark-on-surface-variant dark:hover:text-dark-on-surface dark:focus-visible:outline-dark-primary"
                >
                  {showPassword ? (
                    <EyeOff className="h-4 w-4" aria-hidden="true" />
                  ) : (
                    <Eye className="h-4 w-4" aria-hidden="true" />
                  )}
                </button>
              </div>

              <div className="-mt-1 flex justify-end">
                <Link
                  to="/admin/forgot-password"
                  className="font-label text-xs font-medium text-light-primary underline-offset-4 hover:underline dark:text-dark-primary"
                >
                  Forgot password?
                </Link>
              </div>

              <Button type="submit" disabled={isLoading} className="mt-2 w-full">
                {isLoading ? 'Signing in...' : 'Sign In'}
              </Button>
            </form>
          </div>
        </main>
      </div>
    </div>
  );
}
