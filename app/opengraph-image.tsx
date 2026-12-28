import { shareImage } from "@/components/share-image";

export const alt = "Krishnendu Adak, full-stack developer and video editor";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function OpenGraphImage() {
  return shareImage("Full-stack developer & video editor · West Bengal, India");
}
