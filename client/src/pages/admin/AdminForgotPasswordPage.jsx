import { MailCheck } from 'lucide-react';
import { useState } from 'react';
import { Link } from 'react-router-dom';
import { AuthCardLayout } from '../../components/admin/AuthCardLayout.jsx';
import { Button, ErrorBanner, Input } from '../../components/ui/index.js';
import { useSeo } from '../../lib/useSeo.js';
import { getApiErrorMessage } from '../../store/api/baseApi.js';
import { useForgotPasswordMutation } from '../../store/api/authApi.js';

export function AdminForgotPasswordPage() {
  const [forgotPassword, { isLoading }] = useForgotPasswordMutation();
  const [email, setEmail] = useState('');
  const [emailError, setEmailError] = useState('');
  const [formError, setFormError] = useState('');
  const [sentMessage, setSentMessage] = useState('');

  useSeo({ title: 'Forgot password — Studio CMS', noindex: true });

  const handleSubmit = async (event) => {
    event.preventDefault();
    setFormError('');
    if (!email.trim() || !email.includes('@')) {
      setEmailError('Enter the email address of your admin account.');
      return;
    }
    setEmailError('');

    try {
      const result = await forgotPassword({ email: email.trim() }).unwrap();
      setSentMessage(result.message);
    } catch (err) {
      setFormError(getApiErrorMessage(err, 'Could not send the reset link. Please try again.'));
    }
  };

  return (
    <AuthCardLayout
      title="Forgot your password?"
      description="Enter your admin email and we will send a secure link to choose a new password."
    >
      {sentMessage ? (
        <div role="status" className="flex flex-col gap-4">
          <div className="flex items-start gap-3 rounded-md border border-success/40 bg-success/10 p-4 text-sm text-light-on-surface dark:text-dark-on-surface">
            <MailCheck className="mt-0.5 h-5 w-5 shrink-0 text-success" aria-hidden="true" />
            <p>{sentMessage}</p>
          </div>
          <p className="text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant">
            Check your inbox and spam folder. The link works once and expires soon.
          </p>
          <Link
            to="/admin/login"
            className="font-label text-xs font-medium text-light-primary underline-offset-4 hover:underline dark:text-dark-primary"
          >
            ← Back to sign in
          </Link>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="flex flex-col gap-4" noValidate>
          {formError && <ErrorBanner title="Request failed" message={formError} onDismiss={() => setFormError('')} />}
          <Input
            label="Email Address"
            type="email"
            autoComplete="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            error={emailError}
            placeholder="owner@studio.example"
          />
          <Button type="submit" disabled={isLoading} className="w-full">
            {isLoading ? 'Sending…' : 'Send Reset Link'}
          </Button>
          <Link
            to="/admin/login"
            className="text-center font-label text-xs font-medium text-light-primary underline-offset-4 hover:underline dark:text-dark-primary"
          >
            ← Back to sign in
          </Link>
        </form>
      )}
    </AuthCardLayout>
  );
}
