import { ArrowDown, ArrowUp, Plus, Trash2 } from 'lucide-react';
import { useState } from 'react';
import { Link } from 'react-router-dom';
import { mockMedia } from '../../data/mockMedia.js';
import { sampleCategories } from '../../data/siteData.js';
import { Badge, Button, Input, Select, Textarea, Toast, Toggle } from '../ui/index.js';
import { MediaPicker } from './MediaPicker.jsx';
import { SeoFieldsPanel } from './SeoFieldsPanel.jsx';

export function ProjectEditorForm({ initialProject = null, mode = 'create' }) {
  const [title, setTitle] = useState(initialProject?.title ?? '');
  const [slug, setSlug] = useState(initialProject?.slug ?? '');
  const [categorySlug, setCategorySlug] = useState(initialProject?.categorySlug ?? 'wedding');
  const [location, setLocation] = useState(initialProject?.location ?? '');
  const [summary, setSummary] = useState(initialProject?.summary ?? '');
  const [description, setDescription] = useState(initialProject?.description ?? '');
  const [status, setStatus] = useState(initialProject?.status ?? 'draft');
  const [isFeatured, setIsFeatured] = useState(initialProject?.isFeatured ?? false);
  const [coverImage, setCoverImage] = useState(initialProject?.coverImage ?? mockMedia[1]);
  const [gallery, setGallery] = useState(initialProject?.gallery ?? []);
  const [seoTitle, setSeoTitle] = useState(initialProject?.seoTitle ?? '');
  const [seoDescription, setSeoDescription] = useState(initialProject?.seoDescription ?? '');
  const [pickerMode, setPickerMode] = useState(null); // 'cover' | 'gallery' | null
  const [errors, setErrors] = useState({});
  const [toast, setToast] = useState(null);

  const moveItem = (index, direction) => {
    const target = index + direction;
    if (target < 0 || target >= gallery.length) return;
    setGallery((prev) => {
      const next = [...prev];
      [next[index], next[target]] = [next[target], next[index]];
      return next;
    });
  };

  const handleSubmit = (nextStatus) => {
    const nextErrors = {};
    if (!title.trim()) nextErrors.title = 'Project title is required.';
    if (nextStatus === 'published' && !coverImage) nextErrors.cover = 'Cover image is required to publish.';
    if (nextStatus === 'published' && gallery.length === 0) {
      nextErrors.gallery = 'At least one gallery media item is required before publishing.';
    }

    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;

    setStatus(nextStatus);
    setToast({
      id: Date.now(),
      variant: 'info',
      title: nextStatus === 'published' ? 'Validated for Publish (Preview Only)' : 'Validated as Draft (Preview Only)',
      message: 'No database write occurred — backend API integration will persist project changes.',
    });
  };

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        handleSubmit(status);
      }}
      className="grid grid-cols-1 gap-gutter-lg lg:grid-cols-12"
      noValidate
    >
      {/* Main Column */}
      <div className="flex flex-col gap-gutter-lg lg:col-span-8">
        <section className="flex flex-col gap-4 rounded-md border border-light-outline-variant bg-light-surface-container p-gutter-lg dark:border-dark-outline-variant dark:bg-dark-surface-container">
          <h2 className="font-headline text-xl font-medium text-light-on-surface dark:text-dark-on-surface">
            Project Details
          </h2>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <Input
              label="Project Title"
              required
              value={title}
              onChange={(e) => {
                setTitle(e.target.value);
                if (mode === 'create' && !slug) {
                  setSlug(
                    e.target.value
                      .toLowerCase()
                      .replace(/[^a-z0-9]+/g, '-')
                      .replace(/(^-|-$)/g, ''),
                  );
                }
              }}
              error={errors.title}
              placeholder="e.g., Monsoon Courtyard Vows"
            />
            <Input
              label="URL Slug"
              value={slug}
              onChange={(e) => setSlug(e.target.value)}
              placeholder="monsoon-courtyard-vows"
              hint="Unique public route: /portfolio/:slug"
            />
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <Select
              label="Category"
              value={categorySlug}
              onChange={(e) => setCategorySlug(e.target.value)}
              options={sampleCategories.map((c) => ({ value: c.slug, label: c.name }))}
            />
            <Input
              label="Location"
              value={location}
              onChange={(e) => setLocation(e.target.value)}
              placeholder="e.g., Indore, Madhya Pradesh"
            />
          </div>

          <Input
            label="Short Summary"
            value={summary}
            onChange={(e) => setSummary(e.target.value)}
            placeholder="Brief editorial summary shown on portfolio cards."
          />

          <Textarea
            label="Project Description"
            rows={4}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Story context, lighting notes, or deliverables..."
          />
        </section>

        {/* Cover Image */}
        <section className="flex flex-col gap-4 rounded-md border border-light-outline-variant bg-light-surface-container p-gutter-lg dark:border-dark-outline-variant dark:bg-dark-surface-container">
          <div className="flex items-center justify-between gap-2">
            <h2 className="font-headline text-xl font-medium text-light-on-surface dark:text-dark-on-surface">
              Cover Image
            </h2>
            <Button variant="secondary" size="sm" onClick={() => setPickerMode('cover')}>
              Choose Cover
            </Button>
          </div>
          {errors.cover && <p className="text-xs text-error">{errors.cover}</p>}
          {coverImage && (
            <div className="overflow-hidden rounded-sm border border-light-outline-variant dark:border-dark-outline-variant">
              <img
                src={coverImage.src}
                alt={coverImage.alt}
                className="aspect-[16/9] w-full max-w-md object-cover"
              />
            </div>
          )}
        </section>

        {/* Ordered Gallery */}
        <section className="flex flex-col gap-4 rounded-md border border-light-outline-variant bg-light-surface-container p-gutter-lg dark:border-dark-outline-variant dark:bg-dark-surface-container">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="font-headline text-xl font-medium text-light-on-surface dark:text-dark-on-surface">
              Project Gallery (Photos &amp; Videos)
            </h2>
            <Button variant="secondary" size="sm" onClick={() => setPickerMode('gallery')}>
              <Plus className="h-4 w-4" aria-hidden="true" />
              Add Media Item
            </Button>
          </div>

          {errors.gallery && <p className="text-xs text-error">{errors.gallery}</p>}

          {gallery.length === 0 ? (
            <p className="rounded border border-dashed border-light-outline-variant px-4 py-6 text-center text-sm text-light-on-surface-variant dark:border-dark-outline-variant dark:text-dark-on-surface-variant">
              No gallery items added yet. Click &ldquo;Add Media Item&rdquo; to select placeholder frames.
            </p>
          ) : (
            <ul className="flex flex-col gap-2">
              {gallery.map((item, idx) => (
                <li
                  key={item.id}
                  className="flex flex-wrap items-center justify-between gap-3 rounded border border-light-outline-variant bg-light-surface p-3 sm:flex-nowrap dark:border-dark-outline-variant dark:bg-dark-surface"
                >
                  <div className="flex min-w-0 items-center gap-3">
                    <img
                      src={item.media?.src}
                      alt={item.caption ?? item.media?.alt ?? 'Gallery item'}
                      className="h-14 w-20 shrink-0 rounded-sm object-cover"
                    />
                    <div className="min-w-0">
                      <div className="flex items-center gap-2">
                        <Badge variant={item.type === 'video' ? 'primary' : 'default'}>
                          {item.type === 'video' ? 'Video' : 'Photo'}
                        </Badge>
                        <span className="font-mono text-[11px] text-light-on-surface-variant dark:text-dark-on-surface-variant">
                          #{idx + 1}
                        </span>
                      </div>
                      <p className="mt-1 truncate text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant">
                        {item.caption || item.media?.filename}
                      </p>
                    </div>
                  </div>

                  <div className="flex shrink-0 items-center gap-1">
                    <Button
                      variant="ghost"
                      size="icon"
                      aria-label="Move item up"
                      disabled={idx === 0}
                      onClick={() => moveItem(idx, -1)}
                    >
                      <ArrowUp className="h-4 w-4" aria-hidden="true" />
                    </Button>
                    <Button
                      variant="ghost"
                      size="icon"
                      aria-label="Move item down"
                      disabled={idx === gallery.length - 1}
                      onClick={() => moveItem(idx, 1)}
                    >
                      <ArrowDown className="h-4 w-4" aria-hidden="true" />
                    </Button>
                    <Button
                      variant="ghost"
                      size="icon"
                      aria-label="Remove item"
                      onClick={() => setGallery((prev) => prev.filter((_, i) => i !== idx))}
                    >
                      <Trash2 className="h-4 w-4 text-error" aria-hidden="true" />
                    </Button>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>

      {/* Sidebar Column */}
      <div className="flex flex-col gap-gutter-lg lg:col-span-4">
        <section className="flex flex-col gap-4 rounded-md border border-light-outline-variant bg-light-surface-container p-gutter-lg dark:border-dark-outline-variant dark:bg-dark-surface-container">
          <div className="flex items-center justify-between gap-2">
            <h2 className="font-headline text-xl font-medium text-light-on-surface dark:text-dark-on-surface">
              Visibility
            </h2>
            <Badge variant={status === 'published' ? 'success' : 'warning'}>
              {status === 'published' ? 'Published' : 'Draft'}
            </Badge>
          </div>

          <Toggle
            checked={isFeatured}
            onChange={setIsFeatured}
            label="Feature on Homepage"
            description="Show in the Selected Works section."
          />

          <div className="flex flex-col gap-2 border-t border-light-outline-variant pt-4 dark:border-dark-outline-variant">
            <Button onClick={() => handleSubmit('published')}>Publish Project</Button>
            <Button variant="secondary" onClick={() => handleSubmit('draft')}>
              Save Draft
            </Button>
            <Button as={Link} to="/admin/projects" variant="ghost">
              Back to Projects
            </Button>
          </div>
        </section>

        <SeoFieldsPanel
          seoTitle={seoTitle}
          seoDescription={seoDescription}
          onChangeTitle={setSeoTitle}
          onChangeDescription={setSeoDescription}
          fallbackTitle={title || 'Untitled Project — FrameCraft Studio'}
          fallbackDescription={summary || 'Portfolio project by FrameCraft Studio.'}
        />
      </div>

      <MediaPicker
        open={pickerMode !== null}
        onClose={() => setPickerMode(null)}
        selectedId={pickerMode === 'cover' ? coverImage?.id : null}
        title={pickerMode === 'cover' ? 'Select Cover Image' : 'Add Gallery Media'}
        onSelect={(media) => {
          if (pickerMode === 'cover') {
            setCoverImage(media);
          } else if (pickerMode === 'gallery') {
            setGallery((prev) => [
              ...prev,
              {
                id: `local-${Date.now()}`,
                type: 'photo',
                media,
                caption: media.alt,
              },
            ]);
          }
        }}
      />

      {toast && (
        <div className="fixed right-4 bottom-4 z-50 w-[calc(100%-2rem)] max-w-sm sm:right-6 sm:bottom-6">
          <Toast
            key={toast.id}
            variant={toast.variant}
            title={toast.title}
            message={toast.message}
            duration={4500}
            onClose={() => setToast(null)}
          />
        </div>
      )}
    </form>
  );
}
