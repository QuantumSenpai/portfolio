const notices: Record<string, string> = {
  invalid: "Check the title, URL, position, and selected values.",
  duplicate: "That slug already exists in this collection.",
  created: "Draft created.",
  saved: "Draft saved.",
  published: "Published changes are live.",
  "photo-published": "Photo published.",
  "document-published": "Document published.",
  unpublished: "Removed from the public portfolio. The draft is still available.",
  conflict: "The draft changed in another tab, or the image limit was reached. Reload and try again.",
  incomplete: "Add a description before publishing. Gallery entries also need an image or a public Google Drive file.",
  file: "Choose a valid still JPEG, PNG, WebP, or AVIF image under 4 MB.",
  "image-source": "Choose a local image or paste a public image link.",
  "image-link": "Use a public Cloudinary image or a Google Drive image shared with anyone with the link. Images must be under 4 MB.",
  cloudinary: "Cloudinary storage is unavailable. Choose portfolio storage or configure Cloudinary.",
  repository: "Enter the URL of a public GitHub repository and check that it is accessible.",
  "repository-saved": "The current project was updated.",
  ordered: "Image order saved to the draft.",
  removed: "Image removed from the draft.",
  uploaded: "Image uploaded to the draft.",
  retry: "The change could not be saved. Reload and try again.",
};

export function Notice({ code }: { code?: string }) {
  return code && Object.hasOwn(notices, code) ? <p className="admin-notice" role="status">{notices[code]}</p> : null;
}
