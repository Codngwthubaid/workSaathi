import { useParams, Link } from "react-router-dom";
import { SearchX } from "lucide-react";
import ServiceListingPage from "@/pages/public/ServiceListingPage";
import { useDataStore } from "@/stores/dataStore";
import { EmptyState } from "@/components/common/EmptyState";
import { Button } from "@/components/ui/button";

export default function CategoryPage() {
  const { slug } = useParams();
  const categories = useDataStore((state) => state.categories);
  const category = categories.find((entry) => entry.slug === slug);

  if (!category) {
    return (
      <div className="container-page py-16">
        <EmptyState
          icon={SearchX}
          title="Category not found"
          description="This service category may have been removed or the link is incorrect. Explore all home services available in Rampur."
          secondaryAction={
            <Button asChild variant="outline">
              <Link to="/services">View services</Link>
            </Button>
          }
        />
      </div>
    );
  }

  return <ServiceListingPage mode="category" category={category} />;
}
