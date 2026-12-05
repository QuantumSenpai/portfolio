import { shareImage } from "@/components/share-image";

export const alt = "Krishnendu Adak, full-stack developer";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function OpenGraphImage() {
  return shareImage("Krishnendu Adak", "Full-stack developer & video editor.", true);
}
