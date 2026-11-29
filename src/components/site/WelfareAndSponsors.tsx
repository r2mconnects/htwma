import { StorageImage } from "@/components/StorageImage";
import { safeWebsite, useContent } from "@/lib/content";
export function WelfareAndSponsors() {
  const services = useContent("association_services", true);
  const sponsors = useContent("sponsors", true);
  const announcements = useContent("welfare_announcements", true);
  return (
    <>
      <section id="services" className="bg-secondary py-16">
        <div className="mx-auto max-w-7xl px-4 lg:px-8">
          <p className="font-semibold text-primary">Supporting our community</p>
          <h2 className="mt-2 text-3xl font-bold text-navy">Our Services &amp; Member Welfare</h2>
          <p className="mt-4 max-w-3xl text-muted-foreground">
            All assistance is subject to eligibility, association approval and available funds or
            resources. Donations are voluntary. Insurance is subject to scheme and insurer terms. No
            benefit is guaranteed.
          </p>
          <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {services.data?.map((s) => (
              <article key={s.id} className="overflow-hidden rounded-2xl border bg-white shadow-sm">
                {s.image_path && (
                  <StorageImage
                    bucket="public-media"
                    path={s.image_path}
                    alt={s.alt_text || s.title}
                    className="aspect-video w-full"
                  />
                )}
                <div className="p-6">
                  <h3 className="text-lg font-bold text-navy">{s.title}</h3>
                  <p className="mt-3 whitespace-pre-line text-sm text-muted-foreground">
                    {s.description}
                  </p>
                  {s.eligibility && (
                    <p className="mt-4 border-t pt-3 text-xs">Eligibility: {s.eligibility}</p>
                  )}
                </div>
              </article>
            ))}
          </div>
          {announcements.data && announcements.data.length > 0 && (
            <div className="mt-10">
              <h3 className="text-2xl font-bold text-navy">Welfare &amp; Assistance Updates</h3>
              <div className="mt-5 grid gap-5 md:grid-cols-2">
                {announcements.data.map((a) => (
                  <article className="rounded-xl border bg-white p-6" key={a.id}>
                    {a.image_path && (
                      <StorageImage
                        bucket="public-media"
                        path={a.image_path}
                        alt={a.alt_text || a.title}
                        className="mb-4 aspect-video w-full rounded-lg"
                      />
                    )}
                    <p className="text-xs text-primary">{a.category}</p>
                    <h4 className="font-bold">{a.title}</h4>
                    <p className="mt-2 whitespace-pre-line text-sm">{a.description}</p>
                    <p className="mt-2 text-xs">{a.eligibility}</p>
                  </article>
                ))}
              </div>
            </div>
          )}
        </div>
      </section>
      {sponsors.data && sponsors.data.length > 0 && (
        <section id="sponsors" className="mx-auto max-w-7xl px-4 py-16 lg:px-8">
          <h2 className="text-3xl font-bold text-navy">Our Sponsors</h2>
          <p className="mt-3 text-muted-foreground">
            With thanks to the organizations supporting our community.
          </p>
          <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {sponsors.data.map((s) => (
              <article className="rounded-2xl border bg-card p-6 text-center shadow-sm" key={s.id}>
                {s.image_path && (
                  <StorageImage
                    bucket="public-media"
                    path={s.image_path}
                    alt={s.alt_text || s.title}
                    className="mx-auto h-24 w-full object-contain"
                  />
                )}
                <h3 className="mt-4 font-bold text-navy">{s.title}</h3>
                <p className="mt-2 text-sm text-muted-foreground">{s.description}</p>
                {safeWebsite(s.website_url) && (
                  <a
                    className="mt-4 inline-block font-medium text-primary underline"
                    href={safeWebsite(s.website_url)!}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    Visit website
                  </a>
                )}
              </article>
            ))}
          </div>
        </section>
      )}
    </>
  );
}
