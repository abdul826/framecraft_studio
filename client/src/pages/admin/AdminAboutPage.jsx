import { useState } from 'react';
import { BackendNotice } from '../../components/admin/BackendNotice.jsx';
import { MediaPicker } from '../../components/admin/MediaPicker.jsx';
import { Button, Input, Textarea, Toast } from '../../components/ui/index.js';
import { sampleAbout } from '../../data/siteData.js';

export function AdminAboutPage() {
  const [headline, setHeadline] = useState(sampleAbout.headline);
  const [intro, setIntro] = useState(sampleAbout.intro);
  const [bio, setBio] = useState(sampleAbout.bio);
  const [philosophy, setPhilosophy] = useState(sampleAbout.pillars[0].description);
  const [locations, setLocations] = useState(sampleAbout.serviceAreas.join(', '));
  const [profileImage, setProfileImage] = useState(sampleAbout.profileImage);
  const [pickerOpen, setPickerOpen] = useState(false);
  const [toast, setToast] = useState(null);

  const handleSave = (e) => {
    e.preventDefault();
    setToast({
      id: Date.now(),
      variant: 'info',
      title: 'About content updated locally',
      message: 'Backend persistence connects in the Express/MongoDB integration phase.',
    });
  };

  return (
    <div className="flex flex-col gap-gutter-lg">
      <BackendNotice />

      <div className="grid grid-cols-1 gap-gutter-lg lg:grid-cols-12">
        <form
          onSubmit={handleSave}
          className="flex flex-col gap-4 rounded-md border border-light-outline-variant bg-light-surface-container p-gutter-lg lg:col-span-7 dark:border-dark-outline-variant dark:bg-dark-surface-container"
        >
          <div className="flex items-center gap-4">
            {profileImage && (
              <img src={profileImage.src} alt="Profile preview" className="h-24 w-20 rounded-sm object-cover" />
            )}
            <Button variant="secondary" size="sm" onClick={() => setPickerOpen(true)}>
              Select Profile Image
            </Button>
          </div>

          <Input label="Headline" value={headline} onChange={(e) => setHeadline(e.target.value)} />
          <Textarea label="Studio Introduction" rows={3} value={intro} onChange={(e) => setIntro(e.target.value)} />
          <Textarea label="Biography (Placeholder)" rows={4} value={bio} onChange={(e) => setBio(e.target.value)} />
          <Textarea label="Creative Philosophy" rows={3} value={philosophy} onChange={(e) => setPhilosophy(e.target.value)} />
          <Input
            label="Service Locations"
            value={locations}
            onChange={(e) => setLocations(e.target.value)}
            hint="Comma-separated cities or regions."
          />

          <Button type="submit" className="w-fit">
            Save Changes (Preview)
          </Button>
        </form>

        <aside className="lg:col-span-5">
          <div className="sticky top-6 flex flex-col gap-4 rounded-md border border-light-outline-variant bg-light-surface-container p-gutter-lg dark:border-dark-outline-variant dark:bg-dark-surface-container">
            <span className="font-label text-xs font-medium uppercase tracking-widest text-light-primary dark:text-dark-primary">
              Content Preview
            </span>
            {profileImage && (
              <img src={profileImage.src} alt="" className="aspect-[4/3] w-full rounded-sm object-cover" />
            )}
            <h2 className="font-headline text-2xl font-medium text-light-on-surface dark:text-dark-on-surface">
              {headline}
            </h2>
            <p className="text-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
              {intro}
            </p>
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
        onSelect={setProfileImage}
      />

      {toast && (
        <div className="fixed right-4 bottom-4 z-50 w-[calc(100%-2rem)] max-w-sm sm:right-6 sm:bottom-6">
          <Toast
            key={toast.id}
            variant={toast.variant}
            title={toast.title}
            message={toast.message}
            duration={4000}
            onClose={() => setToast(null)}
          />
        </div>
      )}
    </div>
  );
}
