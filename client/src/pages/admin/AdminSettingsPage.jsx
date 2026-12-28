import { useState } from 'react';
import { AdminToast, makeToast } from '../../components/admin/AdminToast.jsx';
import { MediaPicker } from '../../components/admin/MediaPicker.jsx';
import { SeoFieldsPanel } from '../../components/admin/SeoFieldsPanel.jsx';
import { Button, ErrorBanner, Input, Skeleton, Textarea } from '../../components/ui/index.js';
import { mediaThumb, mediaToUi } from '../../lib/adapters.js';
import { getApiErrorMessage, getApiFieldErrors } from '../../store/api/baseApi.js';
import { useGetAdminSiteQuery, useUpdateSiteMutation } from '../../store/api/siteApi.js';

function SettingsForm({ site }) {
  const [updateSite, { isLoading: isSaving }] = useUpdateSiteMutation();
  const [brandName, setBrandName] = useState(site.brandName ?? '');
  const [tagline, setTagline] = useState(site.tagline ?? '');
  const [logoMedia, setLogoMedia] = useState(mediaToUi(site.logo));
  const [phone, setPhone] = useState(site.phone ?? '');
  const [whatsapp, setWhatsapp] = useState(site.whatsapp ?? '');
  const [whatsappMessage, setWhatsappMessage] = useState(site.whatsappMessage ?? '');
  const [email, setEmail] = useState(site.email ?? '');
  const [location, setLocation] = useState(site.location ?? '');
  const [serviceAreas, setServiceAreas] = useState((site.serviceAreas ?? []).join(', '));
  const [instagram, setInstagram] = useState(site.socialLinks?.instagram ?? '');
  const [facebook, setFacebook] = useState(site.socialLinks?.facebook ?? '');
  const [youtube, setYoutube] = useState(site.socialLinks?.youtube ?? '');
  const [seoTitle, setSeoTitle] = useState(site.seoDefaults?.title ?? '');
  const [seoDescription, setSeoDescription] = useState(site.seoDefaults?.description ?? '');
  const [pickerOpen, setPickerOpen] = useState(false);
  const [fieldErrors, setFieldErrors] = useState({});
  const [formError, setFormError] = useState('');
  const [toast, setToast] = useState(null);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setFieldErrors({});
    setFormError('');
    try {
      await updateSite({
        brandName,
        tagline,
        logoMediaId: logoMedia?.id ?? null,
        phone,
        whatsapp,
        whatsappMessage,
        email,
        location,
        serviceAreas: serviceAreas
          .split(',')
          .map((area) => area.trim())
          .filter(Boolean),
        socialLinks: { instagram, facebook, youtube },
        seoDefaults: { title: seoTitle, description: seoDescription },
      }).unwrap();
      setToast(makeToast('success', 'Settings saved', 'Changes are live on the public site.'));
    } catch (err) {
      setFieldErrors(getApiFieldErrors(err));
      setFormError(getApiErrorMessage(err, 'Could not save settings.'));
    }
  };

  return (
    <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-gutter-lg">
      {formError && <ErrorBanner title="Could not save settings" message={formError} onDismiss={() => setFormError('')} />}

      <section className="flex flex-col gap-4 rounded-md border border-light-outline-variant bg-light-surface-container p-gutter-lg dark:border-dark-outline-variant dark:bg-dark-surface-container">
        <h2 className="font-headline text-xl font-medium text-light-on-surface dark:text-dark-on-surface">Studio Identity</h2>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <Input label="Studio Name" value={brandName} onChange={(e) => setBrandName(e.target.value)} error={fieldErrors.brandName} />
          <Input label="Tagline" value={tagline} onChange={(e) => setTagline(e.target.value)} error={fieldErrors.tagline} />
        </div>
        <div className="flex items-center gap-3">
          {logoMedia && <img src={mediaThumb(logoMedia)} alt="Logo preview" className="h-12 w-12 rounded-sm object-cover" />}
          <Button variant="secondary" size="sm" onClick={() => setPickerOpen(true)}>
            {logoMedia ? 'Change Logo' : 'Select Logo'}
          </Button>
          {logoMedia && (
            <Button variant="ghost" size="sm" onClick={() => setLogoMedia(null)}>
              Remove
            </Button>
          )}
        </div>
      </section>

      <section className="flex flex-col gap-4 rounded-md border border-light-outline-variant bg-light-surface-container p-gutter-lg dark:border-dark-outline-variant dark:bg-dark-surface-container">
        <h2 className="font-headline text-xl font-medium text-light-on-surface dark:text-dark-on-surface">Contact &amp; Service Areas</h2>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <Input label="Phone Number" value={phone} onChange={(e) => setPhone(e.target.value)} error={fieldErrors.phone} placeholder="+91 ..." />
          <Input label="WhatsApp Number" value={whatsapp} onChange={(e) => setWhatsapp(e.target.value)} error={fieldErrors.whatsapp} placeholder="+91 ..." />
          <Input label="Email (Optional)" type="email" value={email} onChange={(e) => setEmail(e.target.value)} error={fieldErrors.email} placeholder="studio@example.com" />
        </div>
        <Textarea
          label="WhatsApp Prefilled Message"
          rows={2}
          value={whatsappMessage}
          onChange={(e) => setWhatsappMessage(e.target.value)}
          error={fieldErrors.whatsappMessage}
          hint="Sent as the first message when a visitor taps the WhatsApp button."
        />
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <Input label="Primary Location" value={location} onChange={(e) => setLocation(e.target.value)} error={fieldErrors.location} />
          <Input label="Service Areas" value={serviceAreas} onChange={(e) => setServiceAreas(e.target.value)} error={fieldErrors.serviceAreas} hint="Comma-separated." />
        </div>
      </section>

      <section className="flex flex-col gap-4 rounded-md border border-light-outline-variant bg-light-surface-container p-gutter-lg dark:border-dark-outline-variant dark:bg-dark-surface-container">
        <h2 className="font-headline text-xl font-medium text-light-on-surface dark:text-dark-on-surface">Social Media Channels</h2>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <Input label="Instagram URL" type="url" value={instagram} onChange={(e) => setInstagram(e.target.value)} error={fieldErrors['socialLinks.instagram']} placeholder="https://instagram.com/..." />
          <Input label="Facebook URL" type="url" value={facebook} onChange={(e) => setFacebook(e.target.value)} error={fieldErrors['socialLinks.facebook']} placeholder="https://facebook.com/..." />
          <Input label="YouTube URL" type="url" value={youtube} onChange={(e) => setYoutube(e.target.value)} error={fieldErrors['socialLinks.youtube']} placeholder="https://youtube.com/..." />
        </div>
      </section>

      <SeoFieldsPanel
        seoTitle={seoTitle}
        seoDescription={seoDescription}
        onChangeTitle={setSeoTitle}
        onChangeDescription={setSeoDescription}
      />

      <div>
        <Button type="submit" disabled={isSaving}>
          {isSaving ? 'Saving…' : 'Save Settings'}
        </Button>
      </div>

      <MediaPicker
        open={pickerOpen}
        onClose={() => setPickerOpen(false)}
        selectedId={logoMedia?.id}
        type="image"
        onSelect={setLogoMedia}
        title="Select Studio Logo"
      />

      <AdminToast toast={toast} onClose={() => setToast(null)} />
    </form>
  );
}

export function AdminSettingsPage() {
  const { data, isLoading, isError, error, refetch } = useGetAdminSiteQuery();

  if (isLoading) return <Skeleton className="h-96 w-full" />;
  if (isError) return <ErrorBanner title="Could not load settings" message={getApiErrorMessage(error)} onRetry={refetch} />;
  return <SettingsForm site={data} />;
}
