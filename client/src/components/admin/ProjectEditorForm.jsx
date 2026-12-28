import { ArrowDown, ArrowUp, Plus, Trash2 } from 'lucide-react';
import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { mediaThumb, mediaToUi } from '../../lib/adapters.js';
import { getApiErrorMessage, getApiFieldErrors } from '../../store/api/baseApi.js';
import { useGetAdminCategoriesQuery } from '../../store/api/categoryApi.js';
import { useCreateProjectMutation, useUpdateProjectMutation } from '../../store/api/projectApi.js';
import { Badge, Button, ErrorBanner, Input, Select, Toggle } from '../ui/index.js';
import { AdminToast, makeToast } from './AdminToast.jsx';
import { MediaPicker } from './MediaPicker.jsx';
import { RichTextEditor } from './RichTextEditor.jsx';
import { SeoFieldsPanel } from './SeoFieldsPanel.jsx';

const toGalleryItem = (item) => ({
  id: item.mediaId,
  type: item.media.type,
  media: mediaToUi(item.media),
  caption: item.caption || '',
  altText: item.altText || '',
});

export function ProjectEditorForm({ project = null, mode = 'create' }) {
  const navigate = useNavigate();
  const categoriesQuery = useGetAdminCategoriesQuery();
  const [createProject, { isLoading: isCreating }] = useCreateProjectMutation();
  const [updateProject, { isLoading: isUpdating }] = useUpdateProjectMutation();
  const isSaving = isCreating || isUpdating;

  const [title, setTitle] = useState(project?.title ?? '');
  const [slug, setSlug] = useState(project?.slug ?? '');
  const [categoryId, setCategoryId] = useState(project?.categoryId ?? '');
  const [location, setLocation] = useState(project?.location ?? '');
  const [summary, setSummary] = useState(project?.summary ?? '');
  const [description, setDescription] = useState(project?.description ?? '');
  const [status, setStatus] = useState(project?.status ?? 'draft');
  const [isFeatured, setIsFeatured] = useState(project?.isFeatured ?? false);
  const [coverImage, setCoverImage] = useState(mediaToUi(project?.coverImage));
  const [gallery, setGallery] = useState((project?.mediaItems ?? []).map(toGalleryItem));
  const [seoTitle, setSeoTitle] = useState(project?.seoTitle ?? '');
  const [seoDescription, setSeoDescription] = useState(project?.seoDescription ?? '');
  const [pickerMode, setPickerMode] = useState(null); // 'cover' | 'gallery' | null
  const [errors, setErrors] = useState({});
  const [formError, setFormError] = useState('');
  const [toast, setToast] = useState(null);

  const categories = categoriesQuery.data ?? [];
  const effectiveCategoryId = categoryId || categories[0]?.id || '';

  const moveItem = (index, direction) => {
    const target = index + direction;
    if (target < 0 || target >= gallery.length) return;
    setGallery((prev) => {
      const next = [...prev];
      [next[index], next[target]] = [next[target], next[index]];
      return next;
    });
  };

  const handleSubmit = async (nextStatus) => {
    const nextErrors = {};
    if (!title.trim()) nextErrors.title = 'Project title is required.';
    if (!effectiveCategoryId) nextErrors.categoryId = 'Create a category first, then select it here.';
    if (nextStatus === 'published' && !coverImage) nextErrors.cover = 'Cover image is required to publish.';
    if (nextStatus === 'published' && gallery.length === 0) {
      nextErrors.gallery = 'At least one gallery media item is required before publishing.';
    }

    setErrors(nextErrors);
    setFormError('');
    if (Object.keys(nextErrors).length > 0) return;

    const payload = {
      title: title.trim(),
      ...(slug.trim() ? { slug: slug.trim() } : {}),
      categoryId: effectiveCategoryId,
      location,
      summary,
      description,
      coverMediaId: coverImage?.id ?? null,
      mediaItems: gallery.map((item) => ({ mediaId: item.id, caption: item.caption, altText: item.altText })),
      isFeatured,
      seoTitle,
      seoDescription,
      status: nextStatus,
    };

    try {
      if (mode === 'edit') {
        const saved = await updateProject({ id: project.id, ...payload }).unwrap();
        setStatus(saved.status);
        setSlug(saved.slug);
        setToast(makeToast('success', 'Project saved', saved.status === 'published' ? 'Live on the website.' : 'Saved as draft.'));
      } else {
        const saved = await createProject(payload).unwrap();
        navigate(`/admin/projects/${saved.id}/edit`, { replace: true, state: { created: true } });
      }
    } catch (err) {
      const fieldErrors = getApiFieldErrors(err);
      setErrors({
        title: fieldErrors.title,
        slug: fieldErrors.slug,
        categoryId: fieldErrors.categoryId,
        cover: fieldErrors.coverMediaId,
        gallery: fieldErrors.mediaItems || fieldErrors.media,
      });
      setFormError(getApiErrorMessage(err, 'Could not save the project.'));
    }
  };

  const publishLabel = status === 'published' && mode === 'edit' ? 'Save Changes' : 'Publish Project';
  const draftLabel = status === 'published' && mode === 'edit' ? 'Unpublish (Save as Draft)' : 'Save Draft';

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        handleSubmit(status);
      }}
      className="grid grid-cols-1 gap-gutter-lg lg:grid-cols-12"
      noValidate
    >
      {formError && (
        <div className="lg:col-span-12">
          <ErrorBanner title="Could not save project" message={formError} onDismiss={() => setFormError('')} />
        </div>
      )}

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
              onChange={(e) => setTitle(e.target.value)}
              error={errors.title}
              placeholder="e.g., Monsoon Courtyard Vows"
            />
            <Input
              label="URL Slug"
              value={slug}
              onChange={(e) => setSlug(e.target.value)}
              error={errors.slug}
              placeholder="Generated from the title if left empty"
              hint="Unique public route: /portfolio/:slug"
            />
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <Select
              label="Category"
              required
              value={effectiveCategoryId}
              onChange={(e) => setCategoryId(e.target.value)}
              error={errors.categoryId}
              options={
                categories.length > 0
                  ? categories.map((c) => ({ value: c.id, label: c.isActive ? c.name : `${c.name} (inactive)` }))
                  : [{ value: '', label: categoriesQuery.isLoading ? 'Loading…' : 'No categories yet' }]
              }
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

          <RichTextEditor label="Project Description" value={description} onChange={setDescription} />
        </section>

        {/* Cover Image */}
        <section className="flex flex-col gap-4 rounded-md border border-light-outline-variant bg-light-surface-container p-gutter-lg dark:border-dark-outline-variant dark:bg-dark-surface-container">
          <div className="flex items-center justify-between gap-2">
            <h2 className="font-headline text-xl font-medium text-light-on-surface dark:text-dark-on-surface">
              Cover Image
            </h2>
            <Button variant="secondary" size="sm" onClick={() => setPickerMode('cover')}>
              {coverImage ? 'Change Cover' : 'Choose Cover'}
            </Button>
          </div>
          {errors.cover && <p className="text-xs text-error">{errors.cover}</p>}
          {coverImage ? (
            <div className="overflow-hidden rounded-sm border border-light-outline-variant dark:border-dark-outline-variant">
              <img
                src={mediaThumb(coverImage)}
                alt={coverImage.alt}
                className="aspect-[16/9] w-full max-w-md object-cover"
              />
            </div>
          ) : (
            <p className="text-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
              No cover selected yet.
            </p>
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
              No gallery items added yet. Click &ldquo;Add Media Item&rdquo; to select media from your library.
            </p>
          ) : (
            <ul className="flex flex-col gap-2">
              {gallery.map((item, idx) => (
                <li
                  key={item.id}
                  className="flex flex-wrap items-center justify-between gap-3 rounded border border-light-outline-variant bg-light-surface p-3 sm:flex-nowrap dark:border-dark-outline-variant dark:bg-dark-surface"
                >
                  <div className="flex min-w-0 flex-1 items-center gap-3">
                    <img
                      src={mediaThumb(item.media)}
                      alt={item.caption || item.media?.alt || 'Gallery item'}
                      className="h-14 w-20 shrink-0 rounded-sm object-cover"
                    />
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-2">
                        <Badge variant={item.type === 'video' ? 'primary' : 'default'}>
                          {item.type === 'video' ? 'Video' : 'Photo'}
                        </Badge>
                        <span className="font-mono text-[11px] text-light-on-surface-variant dark:text-dark-on-surface-variant">
                          #{idx + 1}
                        </span>
                      </div>
                      <input
                        type="text"
                        value={item.caption}
                        maxLength={400}
                        aria-label={`Caption for item ${idx + 1}`}
                        placeholder="Caption (optional)"
                        onChange={(e) =>
                          setGallery((prev) =>
                            prev.map((g, i) => (i === idx ? { ...g, caption: e.target.value } : g)),
                          )
                        }
                        className="mt-1 w-full rounded border border-transparent bg-transparent px-1 py-0.5 text-xs text-light-on-surface placeholder:text-light-on-surface-variant hover:border-light-outline-variant focus:border-light-primary focus:outline-none dark:text-dark-on-surface dark:placeholder:text-dark-on-surface-variant dark:hover:border-dark-outline-variant dark:focus:border-dark-primary"
                      />
                    </div>
                  </div>

                  <div className="flex shrink-0 items-center gap-1">
                    <Button variant="ghost" size="icon" aria-label="Move item up" disabled={idx === 0} onClick={() => moveItem(idx, -1)}>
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
            <Button disabled={isSaving} onClick={() => handleSubmit('published')}>
              {isSaving ? 'Saving…' : publishLabel}
            </Button>
            <Button variant="secondary" disabled={isSaving} onClick={() => handleSubmit('draft')}>
              {draftLabel}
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
        type={pickerMode === 'cover' ? 'image' : undefined}
        title={pickerMode === 'cover' ? 'Select Cover Image' : 'Add Gallery Media'}
        onSelect={(media) => {
          if (pickerMode === 'cover') {
            setCoverImage(media);
          } else if (pickerMode === 'gallery') {
            setGallery((prev) =>
              prev.some((item) => item.id === media.id)
                ? prev
                : [...prev, { id: media.id, type: media.type, media, caption: media.caption || '', altText: media.alt }],
            );
          }
        }}
      />

      <AdminToast toast={toast} onClose={() => setToast(null)} />
    </form>
  );
}
