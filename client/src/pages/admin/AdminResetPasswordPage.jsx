import { Eye, EyeOff } from 'lucide-react';
import { useEffect, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { AuthCardLayout } from '../../components/admin/AuthCardLayout.jsx';
import { Button, ErrorBanner, Input } from '../../components/ui/index.js';
import { useSeo } from '../../lib/useSeo.js';
import { getApiErrorMessage, getApiFieldErrors } from '../../store/api/baseApi.js';
import { useResetPasswordMutation } from '../../store/api/authApi.js';

const MIN_LENGTH = 12;

export function AdminResetPasswordPage() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const [resetPassword, { isLoading }] = useResetPasswordMutation();

  // Keep the token only in memory and remove it from the address bar/history right away.
  const [token] = useState(() => searchParams.get('token') || '');
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [errors, setErrors] = useState({});
  const [formError, setFormError] = useState('');
  const [linkInvalid, setLinkInvalid] = useState(!token);

  useSeo({ title: 'Choose a new password — Studio CMS', noindex: true });

  useEffect(() => {
    if (searchParams.has('token')) navigate('/admin/reset-password', { replace: true });
  }, [searchParams, navigate]);

  const handleSubmit = async (event) => {
    event.preventDefault();
    const nextErrors = {};
    if (password.length < MIN_LENGTH) nextErrors.password = `Use at least ${MIN_LENGTH} characters.`;
    if (confirm !== password) nextErrors.confirm = 'Passwords do not match.';
    setErrors(nextErrors);
    setFormError('');
    if (Object.keys(nextErrors).length > 0) return;

    try {
      await resetPassword({ token, password }).unwrap();
      navigate('/admin/login', { replace: true, state: { passwordReset: true } });
    } catch (err) {
      const fieldErrors = getApiFieldErrors(err);
      if (err?.status === 400 && err?.data?.error?.code === 'BAD_REQUEST') {
        setLinkInvalid(true);
      } else if (fieldErrors.password) {
        setErrors({ password: fieldErrors.password });
      } else {
        setFormError(getApiErrorMessage(err, 'Could not update your password. Please try again.'));
      }
    }
  };

  if (linkInvalid) {
    return (
      <AuthCardLayout title="Reset link not valid" description="This link is invalid, has expired, or was already used.">
        <Button as={Link} to="/admin/forgot-password" className="w-full">
          Request a New Link
        </Button>
        <Link
          to="/admin/login"
          className="text-center font-label text-xs font-medium text-light-primary underline-offset-4 hover:underline dark:text-dark-primary"
        >
          ← Back to sign in
        </Link>
      </AuthCardLayout>
    );
  }

  return (
    <AuthCardLayout title="Choose a new password" description={`Use at least ${MIN_LENGTH} characters. You will be signed out everywhere else.`}>
      <form onSubmit={handleSubmit} className="flex flex-col gap-4" noValidate>
        {formError && <ErrorBanner title="Could not update password" message={formError} onDismiss={() => setFormError('')} />}

        <div className="relative">
          <Input
            label="New Password"
            type={showPassword ? 'text' : 'password'}
            autoComplete="new-password"
            required
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            error={errors.password}
            inputClassName="pr-11"
          />
          <button
            type="button"
            onClick={() => setShowPassword((prev) => !prev)}
            aria-label={showPassword ? 'Hide password' : 'Show password'}
            className="absolute right-2.5 top-[30px] inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded text-light-on-surface-variant hover:text-light-on-surface focus-visible:outline-2 focus-visible:outline-light-primary dark:text-dark-on-surface-variant dark:hover:text-dark-on-surface dark:focus-visible:outline-dark-primary"
          >
            {showPassword ? <EyeOff className="h-4 w-4" aria-hidden="true" /> : <Eye className="h-4 w-4" aria-hidden="true" />}
          </button>
        </div>

        <Input
          label="Confirm New Password"
          type={showPassword ? 'text' : 'password'}
          autoComplete="new-password"
          required
          value={confirm}
          onChange={(e) => setConfirm(e.target.value)}
          error={errors.confirm}
        />

        <Button type="submit" disabled={isLoading} className="w-full">
          {isLoading ? 'Updating…' : 'Update Password'}
        </Button>
      </form>
    </AuthCardLayout>
  );
}
