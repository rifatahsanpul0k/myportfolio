import { PageHeading } from "@/components/page-heading";
import { JourneyView } from "@/components/journey-explorer";
import { places } from "@/data/personal";
import { timeline } from "@/data/portfolio";
import { pageMetadata } from "@/lib/site";
export const metadata = pageMetadata(
  "The journey",
  "Places lived in, places explored, and education in Bangladesh.",
  "/journey",
);
export default function JourneyPage() {
  return (
    <>
      <PageHeading
        number="02"
        label="LIFE & EDUCATION"
        title="The places change."
        emphasis="The curiosity stays."
        description="From Rangamati to Mayeni, through university and beyond."
      />
      <div className="wrap">
        <JourneyView places={places} events={timeline} />
      </div>
    </>
  );
}
