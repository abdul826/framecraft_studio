import { useState } from 'react';
import { AdminToast, makeToast } from '../../components/admin/AdminToast.jsx';
import { MediaPicker } from '../../components/admin/MediaPicker.jsx';
import { Button, ErrorBanner, Input, Skeleton, Textarea } from '../../components/ui/index.js';
import { mediaThumb, mediaToUi } from '../../lib/adapters.js';
import { getApiErrorMessage, getApiFieldErrors } from '../../store/api/baseApi.js';
import { useGetAdminSiteQuery, useUpdateSiteMutation } from '../../store/api/siteApi.js';

function AboutForm({ site }) {
  const [updateSite, { isLoading: isSaving }] = useUpdateSiteMutation();
  const [headline, setHeadline] = useState(site.about.headline ?? '');
  const [intro, setIntro] = useState(site.about.intro ?? '');
  const [bio, setBio] = useState(site.about.bio ?? '');
  const [philosophy, setPhilosophy] = useState(site.about.philosophy ?? '');
  const [locations, setLocations] = useState((site.serviceAreas ?? []).join(', '));
  const [profileImage, setProfileImage] = useState(mediaToUi(site.about.profileImage));
  const [pickerOpen, setPickerOpen] = useState(false);
  const [fieldErrors, setFieldErrors] = useState({});
  const [formError, setFormError] = useState('');
  const [toast, setToast] = useState(null);

  const handleSave = async (e) => {
    e.preventDefault();
    setFieldErrors({});
    setFormError('');
    try {
      await updateSite({
        about: { headline, intro, bio, philosophy, profileMediaId: profileImage?.id ?? null },
        serviceAreas: locations
          .split(',')
          .map((area) => area.trim())
          .filter(Boolean),
      }).unwrap();
      setToast(makeToast('success', 'About page updated'));
    } catch (err) {
      setFieldErrors(getApiFieldErrors(err));
      setFormError(getApiErrorMessage(err, 'Could not save About content.'));
    }
  };

  return (
    <div className="flex flex-col gap-gutter-lg">
      {formError && <ErrorBanner title="Could not save" message={formError} onDismiss={() => setFormError('')} />}

      <div className="grid grid-cols-1 gap-gutter-lg lg:grid-cols-12">
        <form
          onSubmit={handleSave}
          noValidate
          className="flex flex-col gap-4 rounded-md border border-light-outline-variant bg-light-surface-container p-gutter-lg lg:col-span-7 dark:border-dark-outline-variant dark:bg-dark-surface-container"
        >
          <div className="flex items-center gap-4">
            {profileImage && (
              <img src={mediaThumb(profileImage)} alt="Profile preview" className="h-24 w-20 rounded-sm object-cover" />
            )}
            <Button variant="secondary" size="sm" onClick={() => setPickerOpen(true)}>
              {profileImage ? 'Change Profile Image' : 'Select Profile Image'}
            </Button>
          </div>

          <Input label="Headline" value={headline} onChange={(e) => setHeadline(e.target.value)} error={fieldErrors['about.headline']} />
          <Textarea label="Studio Introduction" rows={3} value={intro} onChange={(e) => setIntro(e.target.value)} error={fieldErrors['about.intro']} />
          <Textarea label="Biography" rows={5} value={bio} onChange={(e) => setBio(e.target.value)} error={fieldErrors['about.bio']} />
          <Textarea label="Creative Philosophy" rows={3} value={philosophy} onChange={(e) => setPhilosophy(e.target.value)} error={fieldErrors['about.philosophy']} />
          <Input
            label="Service Locations"
            value={locations}
            onChange={(e) => setLocations(e.target.value)}
            error={fieldErrors.serviceAreas}
            hint="Comma-separated cities or regions."
          />

          <Button type="submit" className="w-fit" disabled={isSaving}>
            {isSaving ? 'Saving…' : 'Save Changes'}
          </Button>
        </form>

        <aside className="lg:col-span-5">
          <div className="sticky top-6 flex flex-col gap-4 rounded-md border border-light-outline-variant bg-light-surface-container p-gutter-lg dark:border-dark-outline-variant dark:bg-dark-surface-container">
            <span className="font-label text-xs font-medium uppercase tracking-widest text-light-primary dark:text-dark-primary">
              Content Preview
            </span>
            {profileImage && (
              <img src={mediaThumb(profileImage)} alt="" className="aspect-[4/3] w-full rounded-sm object-cover" />
            )}
            <h2 className="font-headline text-2xl font-medium text-light-on-surface dark:text-dark-on-surface">{headline}</h2>
            <p className="text-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">{intro}</p>
            <p className="border-t border-light-outline-variant pt-3 text-xs text-light-on-surface-variant dark:border-dark-outline-variant dark:text-dark-on-surface-variant">
              {locations}
            </p>
          </div>
        </aside>
      </div>

      <MediaPicker
        open={pickerOpen}
        onClose={() => setPickerOpen(false)}
        selectedId={profileImage?.id}
        type="image"
        title="Select Profile Image"
        onSelect={setProfileImage}
      />

      <AdminToast toast={toast} onClose={() => setToast(null)} />
    </div>
  );
}

export function AdminAboutPage() {
  const { data, isLoading, isError, error, refetch } = useGetAdminSiteQuery();

  if (isLoading) return <Skeleton className="h-96 w-full" />;
  if (isError) return <ErrorBanner title="Could not load About settings" message={getApiErrorMessage(error)} onRetry={refetch} />;
  return <AboutForm site={data} />;
}
