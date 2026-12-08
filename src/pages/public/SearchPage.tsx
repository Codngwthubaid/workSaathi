import { useSearchParams } from "react-router-dom";
import ServiceListingPage from "@/pages/public/ServiceListingPage";

export default function SearchPage() {
  const [searchParams] = useSearchParams();
  // Remount listings when the escaped query changes so initial state stays in sync.
  const query = searchParams.get("q") ?? "";
  return <ServiceListingPage key={query} mode="search" />;
}
