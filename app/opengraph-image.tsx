import { shareImage } from "@/components/share-image";
import { homeTitle } from "@/lib/seo";

export const alt = "Krishnendu Adak, software and motion portfolio";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function OpenGraphImage() {
  return shareImage(homeTitle, "Software developer & motion designer.", true);
}
