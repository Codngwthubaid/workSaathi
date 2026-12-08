import { Link, useNavigate } from "react-router-dom";
import { ArrowRight, Heart, Sparkles, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { useFavouriteStore } from "@/stores/favouriteStore";
import { useDataStore } from "@/stores/dataStore";
import { PageHeader } from "@/components/common/PageHeader";
import { EmptyState } from "@/components/common/EmptyState";
import { ServiceCard } from "@/components/services/ServiceCard";
import { Button } from "@/components/ui/button";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";

export default function FavouritesPage() {
  const navigate = useNavigate();
  const serviceIds = useFavouriteStore((state) => state.serviceIds);
  const clear = useFavouriteStore((state) => state.clear);
  const services = useDataStore((state) => state.services);
  const categories = useDataStore((state) => state.categories);

  const favourites = serviceIds
    .map((id) => services.find((service) => service.id === id))
    .filter((service): service is (typeof services)[number] => Boolean(service));
  const unavailable = favourites.filter((service) => !service.available);
  const recommended = services
    .filter((service) => service.available && !serviceIds.includes(service.id))
    .sort((a, b) => Number(b.popular) - Number(a.popular) || b.rating - a.rating)
    .slice(0, 4);

  return (
    <>
      <PageHeader
        title="Favourite services"
        subtitle={`${favourites.length} saved service${favourites.length === 1 ? "" : "s"} · Quick access to the services you book most.`}
        breadcrumbs={[{ label: "Home", href: "/" }, { label: "Profile", href: "/profile" }, { label: "Favourites" }]}
        action={
          favourites.length > 0 ? (
            <AlertDialog>
              <AlertDialogTrigger asChild>
                <Button variant="outline" size="sm" className="text-red-600 hover:bg-red-50 hover:text-red-700">
                  <Trash2 className="h-3.5 w-3.5" /> Clear favourites
                </Button>
              </AlertDialogTrigger>
              <AlertDialogContent>
                <AlertDialogHeader>
                  <AlertDialogTitle>Clear all favourites?</AlertDialogTitle>
                  <AlertDialogDescription>
                    This removes all {favourites.length} saved services from this browser. You can add them again from
                    any service page.
                  </AlertDialogDescription>
                </AlertDialogHeader>
                <AlertDialogFooter>
                  <AlertDialogCancel>Keep favourites</AlertDialogCancel>
                  <AlertDialogAction
                    className="bg-red-600 hover:bg-red-700"
                    onClick={() => {
                      clear();
                      toast.success("Favourites cleared.");
                    }}
                  >
                    Clear all
                  </AlertDialogAction>
                </AlertDialogFooter>
              </AlertDialogContent>
            </AlertDialog>
          ) : undefined
        }
      />

      <div className="container-page py-8">
        {favourites.length === 0 ? (
          <>
            <EmptyState
              icon={Heart}
              title="No favourite services yet"
              description="Tap the heart on any service to save it here. Favourites are stored in LocalStorage and survive a page refresh."
              actionLabel="Explore services"
              onAction={() => navigate("/services")}
              secondaryAction={
                <Button asChild variant="outline">
                  <Link to="/services/category/home-cleaning">Popular cleaning services</Link>
                </Button>
              }
            />
            {recommended.length > 0 && (
              <section className="mt-10">
                <div className="flex items-center gap-2">
                  <Sparkles className="h-4 w-4 text-brand-700" />
                  <h2 className="heading-md">Popular in Rampur</h2>
                </div>
                <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                  {recommended.map((service) => (
                    <ServiceCard
                      key={service.id}
                      service={service}
                      compact
                      categoryName={categories.find((category) => category.id === service.categoryId)?.shortName}
                    />
                  ))}
                </div>
              </section>
            )}
          </>
        ) : (
          <>
            {unavailable.length > 0 && (
              <div className="mb-4 rounded-xl border border-amber-200 bg-amber-50 p-3 text-[11px] leading-5 text-amber-800">
                {unavailable.length} favourite service{unavailable.length === 1 ? " is" : "s are"} temporarily unavailable.
                You can keep them saved and check back later.
              </div>
            )}
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
              {favourites.map((service) => (
                <ServiceCard
                  key={service.id}
                  service={service}
                  compact
                  categoryName={categories.find((category) => category.id === service.categoryId)?.shortName}
                />
              ))}
            </div>
            <div className="mt-8 flex flex-col items-center justify-between gap-3 rounded-2xl border border-line bg-surface p-5 sm:flex-row">
              <div>
                <p className="text-sm font-extrabold">Looking for something else?</p>
                <p className="mt-0.5 text-xs text-muted">Explore 120+ transparently priced services across Rampur.</p>
              </div>
              <Button asChild variant="outline" size="sm">
                <Link to="/services">
                  Browse all services <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </Button>
            </div>
          </>
        )}
      </div>
    </>
  );
}
