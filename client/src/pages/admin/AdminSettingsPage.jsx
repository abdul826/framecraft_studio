import { useState } from 'react';
import { BackendNotice } from '../../components/admin/BackendNotice.jsx';
import { MediaPicker } from '../../components/admin/MediaPicker.jsx';
import { SeoFieldsPanel } from '../../components/admin/SeoFieldsPanel.jsx';
import { Button, Input, Toast } from '../../components/ui/index.js';
import { siteConfig } from '../../data/siteConfig.js';

export function AdminSettingsPage() {
  const [brandName, setBrandName] = useState(siteConfig.brandName);
  const [tagline, setTagline] = useState(siteConfig.tagline);
  const [logoMedia, setLogoMedia] = useState(null);
  const [phone, setPhone] = useState('');
  const [whatsapp, setWhatsapp] = useState('');
  const [email, setEmail] = useState('');
  const [location, setLocation] = useState(siteConfig.location);
  const [serviceAreas, setServiceAreas] = useState('Indore, Bhopal & nearby areas');
  const [instagram, setInstagram] = useState('');
  const [facebook, setFacebook] = useState('');
  const [youtube, setYoutube] = useState('');
  const [seoTitle, setSeoTitle] = useState('FrameCraft Studio — Photography, Films & Creative Visuals');
  const [seoDescription, setSeoDescription] = useState(
    'Indore & Bhopal photography, videography, cinematography, and editing portfolio.',
  );
  const [pickerOpen, setPickerOpen] = useState(false);
  const [toast, setToast] = useState(null);

  const handleSubmit = (e) => {
    e.preventDefault();
    setToast({
      id: Date.now(),
      variant: 'info',
      title: 'Settings validated locally',
      message: 'Real persistence connects to PATCH /api/v1/admin/site during backend integration.',
    });
  };

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-gutter-lg">
      <BackendNotice />

      <section className="flex flex-col gap-4 rounded-md border border-light-outline-variant bg-light-surface-container p-gutter-lg dark:border-dark-outline-variant dark:bg-dark-surface-container">
        <h2 className="font-headline text-xl font-medium text-light-on-surface dark:text-dark-on-surface">
          Studio Identity
        </h2>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <Input label="Studio Name" value={brandName} onChange={(e) => setBrandName(e.target.value)} />
          <Input label="Tagline" value={tagline} onChange={(e) => setTagline(e.target.value)} />
        </div>
        <div className="flex items-center gap-3">
          {logoMedia && <img src={logoMedia.src} alt="Logo preview" className="h-12 w-12 rounded-sm object-cover" />}
          <Button variant="secondary" size="sm" onClick={() => setPickerOpen(true)}>
            {logoMedia ? 'Change Logo' : 'Select Logo'}
          </Button>
        </div>
      </section>

      <section className="flex flex-col gap-4 rounded-md border border-light-outline-variant bg-light-surface-container p-gutter-lg dark:border-dark-outline-variant dark:bg-dark-surface-container">
        <h2 className="font-headline text-xl font-medium text-light-on-surface dark:text-dark-on-surface">
          Contact &amp; Service Areas
        </h2>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <Input label="Phone Number" value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="+91 ..." />
          <Input label="WhatsApp Number" value={whatsapp} onChange={(e) => setWhatsapp(e.target.value)} placeholder="+91 ..." />
          <Input label="Email (Optional)" type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="studio@example.com" />
        </div>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <Input label="Primary Location" value={location} onChange={(e) => setLocation(e.target.value)} />
          <Input label="Service Areas" value={serviceAreas} onChange={(e) => setServiceAreas(e.target.value)} />
        </div>
      </section>

      <section className="flex flex-col gap-4 rounded-md border border-light-outline-variant bg-light-surface-container p-gutter-lg dark:border-dark-outline-variant dark:bg-dark-surface-container">
        <h2 className="font-headline text-xl font-medium text-light-on-surface dark:text-dark-on-surface">
          Social Media Channels
        </h2>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <Input label="Instagram URL" type="url" value={instagram} onChange={(e) => setInstagram(e.target.value)} placeholder="https://instagram.com/..." />
          <Input label="Facebook URL" type="url" value={facebook} onChange={(e) => setFacebook(e.target.value)} placeholder="https://facebook.com/..." />
          <Input label="YouTube URL" type="url" value={youtube} onChange={(e) => setYoutube(e.target.value)} placeholder="https://youtube.com/..." />
        </div>
      </section>

      <SeoFieldsPanel
        seoTitle={seoTitle}
        seoDescription={seoDescription}
        onChangeTitle={setSeoTitle}
        onChangeDescription={setSeoDescription}
      />

      <div>
        <Button type="submit">Save Settings (Preview)</Button>
      </div>

      <MediaPicker
        open={pickerOpen}
        onClose={() => setPickerOpen(false)}
        selectedId={logoMedia?.id}
        onSelect={setLogoMedia}
        title="Select Studio Logo"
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
    </form>
  );
}
