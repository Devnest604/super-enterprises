import Button from "@/components/ui/Button";
import PageHeader from "@/components/ui/PageHeader";
import { IMG } from "@/lib/images";

export const metadata = { title: "Page not found" };

export default function NotFound() {
  return (
    <PageHeader eyebrow="404" title="This road leads nowhere" intro="The page you were looking for has moved or never existed." image={IMG.himalaya}>
      <div className="mt-10 flex flex-wrap gap-4">
        <Button href="/" size="lg">
          Back to home
        </Button>
        <Button href="/packages" variant="light" size="lg">
          Browse packages
        </Button>
      </div>
    </PageHeader>
  );
}
