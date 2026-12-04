const notices: Record<string, string> = {
  invalid: "Check the title, URL, position, and selected values.",
  duplicate: "That slug already exists in this collection.",
  created: "Draft created.",
  saved: "Draft saved.",
  published: "Published changes are live.",
  unpublished: "Removed from the public portfolio. The draft is still available.",
  conflict: "The draft changed in another tab, or the image limit was reached. Reload and try again.",
  incomplete: "Add a description and an image for gallery entries before publishing.",
  file: "Choose a valid still JPEG, PNG, WebP, or AVIF image under 4 MB.",
  ordered: "Image order saved to the draft.",
  removed: "Image removed from the draft.",
  uploaded: "Image uploaded to the draft.",
  retry: "The change could not be saved. Reload and try again.",
};

export function Notice({ code }: { code?: string }) {
  return code && Object.hasOwn(notices, code) ? <p className="admin-notice" role="status">{notices[code]}</p> : null;
}
