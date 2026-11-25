import { Stagger, StaggerItem } from "@/components/motion/Reveal";
import PackageCard from "@/components/package/PackageCard";
import Button from "@/components/ui/Button";
import SectionHeading from "@/components/ui/SectionHeading";
import { searchPackages } from "@/lib/data";

export default async function InternationalPackages() {
  const { items, total } = await searchPackages({ category: "international", sort: "popular", page_size: 4 });
  if (!items.length) return null;

  return (
    <section className="py-20 sm:py-28">
      <div className="container-luxe">
        <div className="flex flex-col items-start justify-between gap-6 md:flex-row md:items-end">
          <SectionHeading
            eyebrow="International holidays"
            title={
              <>
                Further afield, <em className="text-terracotta">just as looked after</em>
              </>
            }
            intro="Dubai, Singapore, Bali, Thailand and Turkey, with flights, visas and hotels arranged by the same team."
          />
          <Button href="/packages/international" variant="outline">
            All {total} international packages
          </Button>
        </div>
        <Stagger className="mt-12 grid gap-6 sm:grid-cols-2 xl:grid-cols-4">
          {items.map((p) => (
            <StaggerItem key={p.slug}>
              <PackageCard pkg={p} />
            </StaggerItem>
          ))}
        </Stagger>
      </div>
    </section>
  );
}
