"use client";

import { useState, useCallback, useRef, type FormEvent, type ChangeEvent } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { ArrowLeft, ImagePlus, X, ChevronRight, ChevronLeft, Loader2, CheckCircle, AlertCircle } from "lucide-react";
import { galleryCategories, type GalleryCategory } from "@/lib/portfolio-content";
import { uploadBulkPhotos, type BulkUploadItem } from "../../actions";
import { photoTypes } from "../../image-upload";

const MAX_FILES = 20;
const MAX_FILE_SIZE = 4 * 1024 * 1024;

type PhotoDraft = {
  id: string;
  file: File | null;
  preview: string;
  title: string;
  description: string;
  alt: string;
  caption: string;
  category: GalleryCategory;
  rank: number;
  status: "pending" | "processing" | "uploading" | "done" | "error";
  error?: string;
};

export default function BulkAddGallery() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const defaultCategory = (searchParams.get("section") as GalleryCategory) || "other";
  const [photos, setPhotos] = useState<PhotoDraft[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isUploading, setIsUploading] = useState(false);
  const [globalError, setGlobalError] = useState("");
  const fileInputRef = useRef<HTMLInputElement>(null);

  const addFiles = useCallback((files: FileList) => {
    const validFiles: File[] = [];
    for (const file of Array.from(files)) {
      if (!["image/jpeg", "image/png", "image/webp", "image/avif", "image/heic", "image/heif"].includes(file.type)) {
        setGlobalError(`Skipped "${file.name}": unsupported format.`);
        continue;
      }
      if (file.size > MAX_FILE_SIZE) {
        setGlobalError(`Skipped "${file.name}": exceeds 4 MB limit.`);
        continue;
      }
      validFiles.push(file);
    }
    if (validFiles.length === 0) return;

    const newPhotos: PhotoDraft[] = validFiles.map((file, i) => ({
      id: `${Date.now()}-${i}-${Math.random().toString(36).slice(2, 8)}`,
      file,
      preview: URL.createObjectURL(file),
      title: file.name.replace(/\.[^/.]+$/, ""),
      description: "",
      alt: "",
      caption: "",
      category: defaultCategory,
      rank: photos.length + i,
      status: "pending" as const,
    }));
    setPhotos(prev => [...prev, ...newPhotos]);
    setGlobalError("");
  }, [defaultCategory, photos.length]);

  const handleFileSelect = (event: ChangeEvent<HTMLInputElement>) => {
    if (event.target.files && event.target.files.length > 0) {
      if (photos.length + event.target.files.length > MAX_FILES) {
        setGlobalError(`Maximum ${MAX_FILES} photos allowed.`);
        return;
      }
      addFiles(event.target.files);
    }
    event.target.value = "";
  };

  const removePhoto = (id: string) => {
    setPhotos(prev => {
      const photo = prev.find(p => p.id === id);
      if (photo?.preview) URL.revokeObjectURL(photo.preview);
      return prev.filter(p => p.id !== id).map((p, i) => ({ ...p, rank: i }));
    });
  };

  const updatePhoto = (id: string, field: keyof PhotoDraft, value: string | number) => {
    setPhotos(prev => prev.map(p => p.id === id ? { ...p, [field]: value } : p));
  };

  const goToPhoto = (index: number) => {
    if (index >= 0 && index < photos.length) setCurrentIndex(index);
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (photos.length === 0) {
      setGlobalError("Add at least one photo.");
      return;
    }
    if (isUploading) return;

    setIsUploading(true);
    setGlobalError("");

    const items: BulkUploadItem[] = photos.map((p, i) => ({
      id: p.id,
      file: p.file,
      title: p.title.trim() || `Photo ${i + 1}`,
      description: p.description.trim(),
      alt: p.alt.trim(),
      caption: p.caption.trim(),
      category: p.category,
      rank: p.rank,
    }));

    try {
      const results = await uploadBulkPhotos(items);
      const hasErrors = results.some(r => r.error);
      if (hasErrors) {
        const errors = results.filter(r => r.error).map(r => r.error).join("; ");
        setGlobalError(`Some uploads failed: ${errors}`);
        setPhotos(prev => prev.map((p, i) => ({
          ...p,
          status: results[i]?.error ? "error" : "done",
          error: results[i]?.error,
        })));
      } else {
        router.replace(`/admin/gallery?notice=bulk-published&section=${defaultCategory}`);
      }
    } catch (err) {
      setGlobalError("Bulk upload failed. Please try again.");
      console.error("[bulk] Upload error:", err);
    } finally {
      setIsUploading(false);
    }
  };

  const currentPhoto = photos[currentIndex];

  return (
    <main className="admin-photo-page bulk-upload-page">
      <a className="admin-back" href={`/admin/gallery?section=${defaultCategory}`}><ArrowLeft size={16} aria-hidden="true" /> Gallery</a>
      <header className="bulk-header">
        <h1>Bulk upload</h1>
        <p className="bulk-hint">Add up to {MAX_FILES} photos, then customize each one.</p>
      </header>

      {globalError && <div className="bulk-error" role="alert">{globalError}</div>}

      <section className="admin-panel bulk-dropzone" aria-label="Photo upload">
        <div className="dropzone" onClick={() => fileInputRef.current?.click()} onKeyDown={e => (e.key === "Enter" || e.key === " ") && fileInputRef.current?.click()}>
          <input ref={fileInputRef} type="file" accept={photoTypes} multiple hidden onChange={handleFileSelect} disabled={isUploading} />
          <ImagePlus size={32} aria-hidden="true" className="dropzone-icon" />
          <p>{photos.length === 0 ? "Click or drag photos here" : `${photos.length} photo${photos.length !== 1 ? "s" : ""} added — click to add more`}</p>
          <small>JPEG, PNG, WebP, AVIF, HEIC · Max 4 MB each · Max {MAX_FILES} total</small>
        </div>
        {photos.length > 0 && (
          <div className="bulk-preview-bar">
            {photos.map((p, i) => (
              <button key={p.id} type="button" className={`preview-thumb${i === currentIndex ? " active" : ""}${p.status === "error" ? " has-error" : ""}${p.status === "done" ? " done" : ""}`}
                onClick={() => goToPhoto(i)} aria-label={`Photo ${i + 1}: ${p.title}${p.status !== "pending" ? ` (${p.status})` : ""}`}>
                <img src={p.preview} alt="" loading="lazy" />
                {p.status === "done" && <CheckCircle size={16} className="thumb-badge" aria-hidden="true" />}
                {p.status === "error" && <AlertCircle size={16} className="thumb-badge error" aria-hidden="true" />}
                {p.status === "uploading" && <Loader2 size={16} className="thumb-badge spinning" aria-hidden="true" />}
                {p.status === "processing" && <Loader2 size={16} className="thumb-badge spinning" aria-hidden="true" />}
              </button>
            ))}
          </div>
        )}
      </section>

      {photos.length > 0 && currentPhoto && (
        <section className="admin-panel bulk-editor" aria-label={`Edit: ${currentPhoto.title}`}>
          <div className="bulk-editor-header">
            <div className="bulk-nav">
              <button type="button" className="button secondary" onClick={() => goToPhoto(currentIndex - 1)} disabled={currentIndex === 0} aria-label="Previous photo"><ChevronLeft size={18} aria-hidden="true" /></button>
              <span className="bulk-counter">{currentIndex + 1} of {photos.length}</span>
              <button type="button" className="button secondary" onClick={() => goToPhoto(currentIndex + 1)} disabled={currentIndex === photos.length - 1} aria-label="Next photo"><ChevronRight size={18} aria-hidden="true" /></button>
            </div>
            <button type="button" className="button secondary bulk-remove" onClick={() => {
              const nextIndex = Math.min(currentIndex, photos.length - 2);
              removePhoto(currentPhoto.id);
              if (photos.length > 1) goToPhoto(nextIndex);
            }} aria-label="Remove this photo"><X size={18} aria-hidden="true" /></button>
          </div>

          <form className="admin-form bulk-form" onSubmit={handleSubmit}>
            <input type="hidden" name="id" value={currentPhoto.id} />
            <label>Category
              <select name="category" value={currentPhoto.category} onChange={e => updatePhoto(currentPhoto.id, "category", e.target.value as GalleryCategory)}>
                {Object.entries(galleryCategories).map(([key, label]) => <option key={key} value={key}>{label}</option>)}
              </select>
            </label>
            <label>Title<input name="title" maxLength={100} value={currentPhoto.title} onChange={e => updatePhoto(currentPhoto.id, "title", e.target.value)} required /></label>
            <label>Description<textarea name="description" rows={3} maxLength={3000} value={currentPhoto.description} onChange={e => updatePhoto(currentPhoto.id, "description", e.target.value)} /></label>
            <label>Alt text <small>Optional</small><input name="alt" maxLength={180} value={currentPhoto.alt} onChange={e => updatePhoto(currentPhoto.id, "alt", e.target.value)} /></label>
            <label>Caption <small>Optional</small><input name="caption" maxLength={320} value={currentPhoto.caption} onChange={e => updatePhoto(currentPhoto.id, "caption", e.target.value)} /></label>
            <label>Rank <small>Leave blank to place it last.</small><input name="rank" type="number" min={0} max={9999} value={currentPhoto.rank} onChange={e => updatePhoto(currentPhoto.id, "rank", Number(e.target.value) || 0)} /></label>

            <div className="bulk-actions">
              <button type="button" className="button secondary" onClick={() => goToPhoto(currentIndex - 1)} disabled={currentIndex === 0}>Previous</button>
              {currentIndex === photos.length - 1 ? (
                <button type="submit" className="button primary" disabled={isUploading} aria-busy={isUploading}>{isUploading ? <><Loader2 size={16} className="spinning" aria-hidden="true" /> Publishing all…</> : "Publish all"}</button>
              ) : (
                <button type="button" className="button primary" onClick={() => goToPhoto(currentIndex + 1)}>Next</button>
              )}
            </div>
          </form>
        </section>
      )}

      {photos.length === 0 && (
        <p className="bulk-empty">No photos added yet. Click the area above to select images.</p>
      )}
    </main>
  );
}