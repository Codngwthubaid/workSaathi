import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  Building2,
  Check,
  MapPin,
  Pencil,
  Phone,
  Plus,
  Store,
  Trash2,
  User,
} from "lucide-react";
import { toast } from "sonner";
import type { Address } from "@/types";
import { useCurrentUser } from "@/stores/authStore";
import { useDataStore } from "@/stores/dataStore";
import { PageHeader } from "@/components/common/PageHeader";
import { EmptyState } from "@/components/common/EmptyState";
import { AddressForm } from "@/components/account/AddressForm";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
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
import { composeAddress } from "@/lib/booking";

const typeIcon = {
  Home: MapPin,
  Work: Building2,
  Shop: Store,
  Other: MapPin,
};

export default function AddressesPage() {
  const navigate = useNavigate();
  const user = useCurrentUser();
  const addresses = useDataStore((state) => state.addresses);
  const deleteAddress = useDataStore((state) => state.deleteAddress);
  const setDefaultAddress = useDataStore((state) => state.setDefaultAddress);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editing, setEditing] = useState<Address | undefined>(undefined);

  if (!user) return null;

  const myAddresses = addresses.filter((address) => address.userId === user.id);
  const defaultAddress = myAddresses.find((address) => address.isDefault);

  const openAdd = () => {
    setEditing(undefined);
    setDialogOpen(true);
  };
  const openEdit = (address: Address) => {
    setEditing(address);
    setDialogOpen(true);
  };

  return (
    <>
      <PageHeader
        title="Saved addresses"
        subtitle="Manage the Rampur addresses used for home service bookings. Only supported localities and PIN codes can be saved."
        breadcrumbs={[
          { label: "Home", href: "/" },
          { label: "Profile", href: "/profile" },
          { label: "Addresses" },
        ]}
        action={
          <Button size="sm" onClick={openAdd}>
            <Plus className="h-3.5 w-3.5" /> Add address
          </Button>
        }
      />

      <div className="container-page py-8">
        <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_320px]">
          <div className="min-w-0">
            {myAddresses.length === 0 ? (
              <EmptyState
                icon={MapPin}
                title="No saved addresses"
                description="Add your home, shop or workplace address so checkout is quicker next time. WorkSaathi serves selected Rampur localities only."
                actionLabel="Add your first address"
                onAction={openAdd}
              />
            ) : (
              <div className="space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <p className="text-xs font-bold text-muted">
                    {myAddresses.length} saved address{myAddresses.length === 1 ? "" : "es"}
                  </p>
                  {defaultAddress && (
                    <p className="flex items-center gap-1 rounded-full bg-green-50 px-2.5 py-1 text-[10px] font-bold text-green-700">
                      <Check className="h-3 w-3" /> Default: {defaultAddress.label}, {defaultAddress.locality}
                    </p>
                  )}
                </div>
                {myAddresses.map((address) => {
                  const Icon = typeIcon[address.type];
                  return (
                    <article
                      key={address.id}
                      className={`rounded-2xl border bg-white p-5 ${
                        address.isDefault ? "border-brand-200 ring-1 ring-brand-100" : "border-line"
                      }`}
                    >
                      <div className="flex flex-wrap items-start justify-between gap-3">
                        <div className="flex min-w-0 items-start gap-3">
                          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-brand-50 text-brand-700">
                            <Icon className="h-4 w-4" />
                          </span>
                          <div className="min-w-0">
                            <div className="flex flex-wrap items-center gap-2">
                              <h2 className="text-sm font-extrabold">{address.label}</h2>
                              <span className="rounded-full bg-surface px-2 py-0.5 text-[9px] font-bold uppercase tracking-wide text-muted">
                                {address.type}
                              </span>
                              {address.isDefault && (
                                <span className="rounded-full bg-green-50 px-2 py-0.5 text-[9px] font-bold text-green-700">
                                  Default
                                </span>
                              )}
                            </div>
                            <p className="mt-1.5 text-xs leading-5 text-muted">{composeAddress(address)}</p>
                            {address.landmark && (
                              <p className="text-[10px] text-muted">Landmark: {address.landmark}</p>
                            )}
                            <div className="mt-2 flex flex-wrap gap-3 text-[10px] text-muted">
                              <span className="flex items-center gap-1">
                                <User className="h-3 w-3" /> {address.contactName}
                              </span>
                              <span className="flex items-center gap-1">
                                <Phone className="h-3 w-3" /> {address.contactPhone}
                              </span>
                            </div>
                          </div>
                        </div>
                        <div className="flex items-center gap-1">
                          <Button variant="ghost" size="icon-sm" onClick={() => openEdit(address)} aria-label={`Edit ${address.label}`}>
                            <Pencil className="h-3.5 w-3.5" />
                          </Button>
                          <AlertDialog>
                            <AlertDialogTrigger asChild>
                              <Button
                                variant="ghost"
                                size="icon-sm"
                                aria-label={`Delete ${address.label}`}
                                className="text-red-600 hover:bg-red-50 hover:text-red-700"
                              >
                                <Trash2 className="h-3.5 w-3.5" />
                              </Button>
                            </AlertDialogTrigger>
                            <AlertDialogContent>
                              <AlertDialogHeader>
                                <AlertDialogTitle>Delete this address?</AlertDialogTitle>
                                <AlertDialogDescription>
                                  {address.label} — {composeAddress(address)}. Addresses linked to past bookings cannot
                                  be deleted. If this is your default address, another saved address becomes the default.
                                </AlertDialogDescription>
                              </AlertDialogHeader>
                              <AlertDialogFooter>
                                <AlertDialogCancel>Keep address</AlertDialogCancel>
                                <AlertDialogAction
                                  className="bg-red-600 hover:bg-red-700"
                                  onClick={() => {
                                    const result = deleteAddress(address.id);
                                    if (!result.success) {
                                      toast.error(result.message);
                                      return;
                                    }
                                    toast.success("Address removed.");
                                  }}
                                >
                                  Delete address
                                </AlertDialogAction>
                              </AlertDialogFooter>
                            </AlertDialogContent>
                          </AlertDialog>
                        </div>
                      </div>
                      {!address.isDefault && (
                        <div className="mt-3 border-t border-line pt-3">
                          <Button
                            variant="outline"
                            size="sm"
                            className="h-8 text-[11px]"
                            onClick={() => {
                              setDefaultAddress(address.id, user.id);
                              toast.success(`${address.label} is now your default address.`);
                            }}
                          >
                            <Check className="h-3.5 w-3.5" /> Make default
                          </Button>
                        </div>
                      )}
                    </article>
                  );
                })}
              </div>
            )}
          </div>

          <aside className="space-y-4">
            <div className="rounded-2xl border border-line bg-surface p-4">
              <p className="flex items-center gap-2 text-xs font-extrabold">
                <MapPin className="h-4 w-4 text-brand-700" /> Rampur service area
              </p>
              <p className="mt-2 text-[11px] leading-5 text-muted">
                WorkSaathi is currently available only in selected areas of Rampur. We hope to serve your area soon!
              </p>
              <p className="mt-2 rounded-lg bg-white p-2.5 text-[10px] leading-4 text-muted">
                Supported PIN codes: 244901, 244921, 244922. Supported localities include Civil Lines, Shahabad Gate,
                Jwala Nagar, Ganj, Chowk, Meston Ganj, Nala Par, Topkhana, Panwaria, Modipur and more.
              </p>
            </div>
            <div className="rounded-2xl border border-line bg-white p-4">
              <p className="text-xs font-extrabold">Why save addresses?</p>
              <ul className="mt-2 space-y-1.5 text-[10px] leading-4 text-muted">
                <li>• Faster checkout with a preselected default address.</li>
                <li>• Keep home, shop and workplace contact details separate.</li>
                <li>• Update the contact person for each location.</li>
              </ul>
              <Button asChild variant="outline" size="sm" className="mt-3 w-full text-xs">
                <Link to="/checkout">Continue to checkout</Link>
              </Button>
            </div>
            <Button variant="ghost" className="w-full text-xs" onClick={() => navigate("/profile")}>
              Back to profile
            </Button>
          </aside>
        </div>
      </div>

      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-2xl">
          <DialogHeader>
            <DialogTitle>{editing ? "Edit address" : "Add a service address"}</DialogTitle>
          </DialogHeader>
          <AddressForm
            userId={user.id}
            address={editing}
            onCancel={() => setDialogOpen(false)}
            onSaved={() => {
              setDialogOpen(false);
              setEditing(undefined);
            }}
          />
        </DialogContent>
      </Dialog>
    </>
  );
}
