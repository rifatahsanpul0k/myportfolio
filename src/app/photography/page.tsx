import { Gallery } from "@/components/gallery";
import { PageHeading } from "@/components/page-heading";
import { photographs } from "@/data/portfolio";
import { pageMetadata } from "@/lib/site";
export const metadata = pageMetadata(
  "Photography journal",
  "A personal photography journal for travel, landscapes, nature, and everyday moments.",
  "/photography",
);
export default function PhotographyPage() {
  return (
    <>
      <PageHeading
        number="04"
        label="THROUGH MY LENS"
        title="Slow down."
        emphasis="Look a little closer."
        description="A home for my photography. Places explored, passing moments, and the details that deserve a second look."
      />
      <section
        className="wrap gallery-section"
        aria-label="Photography collection"
      >
        <Gallery photos={photographs} />
        <p className="gallery-note">
          A growing personal collection. All photographs will be my own.
        </p>
      </section>
    </>
  );
}
