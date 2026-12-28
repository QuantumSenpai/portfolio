"use client";

import { useState, useCallback, useEffect, useRef, type FormEvent, type ChangeEvent } from "react";
import Image from "next/image";
import { useRouter, useSearchParams } from "next/navigation";
import { ArrowLeft, ImagePlus, X, ChevronRight, ChevronLeft, Loader2, CheckCircle, AlertCircle } from "lucide-react";
import { galleryCategories, isGalleryCategory, type GalleryCategory } from "@/lib/portfolio-content";
import { uploadBulkPhotos, type BulkUploadItem } from "../../actions";
import { photoTypes, preparePhoto } from "../../image-upload";

const MAX_FILES = 20;
const MAX_FILE_SIZE = 4 * 1024 * 1024;

type PhotoDraft = {
  id: string;
  file: File;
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
  const section = searchParams.get("section") ?? "";
  const defaultCategory = isGalleryCategory(section) ? section : "other";
  const [photos, setPhotos] = useState<PhotoDraft[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isUploading, setIsUploading] = useState(false);
  const [globalError, setGlobalError] = useState("");
  const fileInputRef = useRef<HTMLInputElement>(null);

  const previews = useRef(new Set<string>());
  useEffect(() => {
    const urls = previews.current;
    return () => urls.forEach(url => URL.revokeObjectURL(url));
  }, []);

  const addFiles = useCallback((files: FileList) => {
    if (photos.length + files.length > MAX_FILES) return setGlobalError("Choose up to 20 photos.");
    setGlobalError("");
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
      id: crypto.randomUUID(),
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
    newPhotos.forEach(p => previews.current.add(p.preview));
    setPhotos(prev => [...prev, ...newPhotos]);
  }, [defaultCategory, photos.length]);

  const handleFileSelect = (event: ChangeEvent<HTMLInputElement>) => {
    if (event.target.files && event.target.files.length > 0) {
      addFiles(event.target.files);
    }
    event.target.value = "";
  };

  const removePhoto = (id: string) => {
    const photo = photos.find(p => p.id === id);
    if (photo) {
      URL.revokeObjectURL(photo.preview);
      previews.current.delete(photo.preview);
    }
    setPhotos(prev => prev.filter(p => p.id !== id));
  };

  const updatePhoto = (id: string, field: keyof PhotoDraft, value: string | number) => {
    setPhotos(prev => prev.map(p => p.id === id ? { ...p, [field]: value } : p));
  };

  const goToPhoto = (index: number) => {
    if (index >= 0 && index < photos.length) setCurrentIndex(index);
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!(event.nativeEvent as SubmitEvent).submitter || currentIndex !== photos.length - 1) return;
    if (photos.length === 0) {
      setGlobalError("Add at least one photo.");
      return;
    }
    if (isUploading) return;

    setIsUploading(true);
    setGlobalError("");

    const batch: BulkUploadItem[] = [];
    let bytes = 0;
    let failed = false;
    async function sendBatch() {
      if (!batch.length) return;
      const results = await uploadBulkPhotos(batch.splice(0));
      bytes = 0;
      if (results.some(r => r.error)) failed = true;
      setPhotos(prev => prev.map(p => {
        const result = results.find(r => r.id === p.id);
        return result ? { ...p, status: result.error ? "error" : "done", error: result.error } : p;
      }));
    }

    try {
      for (const [i, photo] of photos.entries()) {
        if (photo.status === "done") continue;
        const file = await preparePhoto(photo.file);
        if (bytes + file.size > MAX_FILE_SIZE) await sendBatch();
        bytes += file.size;
        batch.push({
          id: photo.id, file, title: photo.title.trim() || `Photo ${i + 1}`,
          description: photo.description.trim(), alt: photo.alt.trim(), caption: photo.caption.trim(),
          category: photo.category, rank: photo.rank,
        });
      }
      await sendBatch();
      if (failed) setGlobalError("Check the marked photos and retry. Published photos will be skipped.");
      else {
        router.replace(`/admin/gallery?notice=bulk-published&section=${defaultCategory}`);
        return;
      }
    } catch {
      setGlobalError("Couldn’t finish uploading. Check the files and connection, then retry.");
    }
    setIsUploading(false);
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
        <div className="dropzone" onDragOver={e => e.preventDefault()} onDrop={e => {
          e.preventDefault();
          if (!isUploading) addFiles(e.dataTransfer.files);
        }}>
          <input ref={fileInputRef} type="file" accept={photoTypes} multiple hidden onChange={handleFileSelect} disabled={isUploading} />
          <ImagePlus size={32} aria-hidden="true" className="dropzone-icon" />
          <button className="button secondary" type="button" onClick={() => fileInputRef.current?.click()} disabled={isUploading}>
            {photos.length ? "Add more photos" : "Choose photos"}
          </button>
          <small>JPEG, PNG, WebP, AVIF, HEIC · Max 4 MB each · Max {MAX_FILES} total</small>
        </div>
        {photos.length > 0 && (
          <div className="bulk-preview-bar">
            {photos.map((p, i) => (
              <button key={p.id} type="button" className={`preview-thumb${i === currentIndex ? " active" : ""}${p.status === "error" ? " has-error" : ""}${p.status === "done" ? " done" : ""}`}
                onClick={() => goToPhoto(i)} aria-label={`Photo ${i + 1}: ${p.title}${p.status !== "pending" ? ` (${p.status})` : ""}`}>
                <Image src={p.preview} alt="" width={72} height={72} unoptimized />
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
            <button type="button" className="button secondary bulk-remove" disabled={isUploading} onClick={() => {
              const nextIndex = Math.min(currentIndex, photos.length - 2);
              removePhoto(currentPhoto.id);
              if (photos.length > 1) goToPhoto(nextIndex);
            }} aria-label="Remove this photo"><X size={18} aria-hidden="true" /></button>
          </div>

          <form className="admin-form bulk-form" onSubmit={handleSubmit}>
            {currentPhoto.error && <p role="alert">{currentPhoto.error}</p>}
            <fieldset className="admin-form" disabled={isUploading || currentPhoto.status === "done"}>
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

            </fieldset>
            <div className="bulk-actions">
              <button type="button" className="button secondary" onClick={() => goToPhoto(currentIndex - 1)} disabled={currentIndex === 0}>Previous</button>
              {currentIndex === photos.length - 1 ? (
                <button key="publish" type="submit" className="button primary" disabled={isUploading} aria-busy={isUploading}>{isUploading ? <><Loader2 size={16} className="spinning" aria-hidden="true" /> Publishing {photos.filter(p => p.status === "done").length} / {photos.length}…</> : "Publish all"}</button>
              ) : (
                <button key="next" type="button" className="button primary" onClick={() => goToPhoto(currentIndex + 1)}>Next</button>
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