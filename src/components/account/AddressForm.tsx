import { useEffect, useState } from "react";
import { Controller, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { MapPin, Save } from "lucide-react";
import { toast } from "sonner";
import type { Address } from "@/types";
import { RAM_PUR_LOCALITIES, SERVICE_AREA_PINCODES, UNSUPPORTED_LOCATION_MESSAGE } from "@/constants";
import { addressSchema, type AddressFormValues } from "@/lib/validation";
import { useDataStore } from "@/stores/dataStore";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

interface AddressFormProps {
  userId: string;
  address?: Address;
  onSaved?: (address: Address) => void;
  onCancel?: () => void;
  submitLabel?: string;
}

const typeOptions: Address["type"][] = ["Home", "Work", "Shop", "Other"];

export const AddressForm = ({
  userId,
  address,
  onSaved,
  onCancel,
  submitLabel,
}: AddressFormProps) => {
  const addAddress = useDataStore((state) => state.addAddress);
  const updateAddress = useDataStore((state) => state.updateAddress);
  const [pincodeWarning, setPincodeWarning] = useState(false);

  const {
    register,
    handleSubmit,
    control,
    watch,
    formState: { errors, isSubmitting },
  } = useForm<AddressFormValues>({
    resolver: zodResolver(addressSchema),
    defaultValues: {
      label: address?.label ?? "Home",
      house: address?.house ?? "",
      building: address?.building ?? "",
      street: address?.street ?? "",
      locality: (address?.locality as AddressFormValues["locality"]) ?? "Civil Lines",
      landmark: address?.landmark ?? "",
      pincode: address?.pincode ?? "244901",
      contactName: address?.contactName ?? "",
      contactPhone: address?.contactPhone ?? "",
      type: address?.type ?? "Home",
      isDefault: address?.isDefault ?? false,
    },
  });

  const pincode = watch("pincode");

  useEffect(() => {
    setPincodeWarning(pincode.length === 6 && !SERVICE_AREA_PINCODES.includes(pincode));
  }, [pincode]);

  const onSubmit = (values: AddressFormValues) => {
    if (!SERVICE_AREA_PINCODES.includes(values.pincode)) {
      toast.error("Unsupported PIN code", { description: UNSUPPORTED_LOCATION_MESSAGE });
      return;
    }
    if (address) {
      updateAddress(address.id, { ...values, userId });
      toast.success("Address updated.");
      onSaved?.({ ...address, ...values });
      return;
    }
    const result = addAddress({ ...values, userId });
    if (!result.success || !result.address) {
      toast.error(result.message);
      return;
    }
    toast.success("Address saved.", {
      description: `${result.address.label} · ${result.address.house}, ${result.address.locality}`,
    });
    onSaved?.(result.address);
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
      <div className="grid gap-3 sm:grid-cols-2">
        <div>
          <Label htmlFor="label">Address label</Label>
          <Input id="label" placeholder="Home, Shop, Office…" {...register("label")} className="mt-1.5" />
          {errors.label && <p className="mt-1 text-[11px] font-semibold text-red-600">{errors.label.message}</p>}
        </div>
        <div>
          <Label htmlFor="type">Address type</Label>
          <Controller
            control={control}
            name="type"
            render={({ field }) => (
              <Select value={field.value} onValueChange={field.onChange}>
                <SelectTrigger id="type" className="mt-1.5">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {typeOptions.map((type) => (
                    <SelectItem key={type} value={type}>
                      {type}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            )}
          />
        </div>
      </div>

      <div className="grid gap-3 sm:grid-cols-2">
        <div>
          <Label htmlFor="house">House / shop number</Label>
          <Input id="house" placeholder="e.g. 24-B" {...register("house")} className="mt-1.5" />
          {errors.house && <p className="mt-1 text-[11px] font-semibold text-red-600">{errors.house.message}</p>}
        </div>
        <div>
          <Label htmlFor="building">Building name (optional)</Label>
          <Input id="building" placeholder="e.g. Gulistan Villa" {...register("building")} className="mt-1.5" />
        </div>
      </div>

      <div>
        <Label htmlFor="street">Street / area</Label>
        <Input id="street" placeholder="e.g. Station Road" {...register("street")} className="mt-1.5" />
        {errors.street && <p className="mt-1 text-[11px] font-semibold text-red-600">{errors.street.message}</p>}
      </div>

      <div className="grid gap-3 sm:grid-cols-2">
        <div>
          <Label htmlFor="locality">Locality in Rampur</Label>
          <Controller
            control={control}
            name="locality"
            render={({ field }) => (
              <Select value={field.value} onValueChange={field.onChange}>
                <SelectTrigger id="locality" className="mt-1.5">
                  <SelectValue placeholder="Select locality" />
                </SelectTrigger>
                <SelectContent>
                  {RAM_PUR_LOCALITIES.map((locality) => (
                    <SelectItem key={locality} value={locality}>
                      {locality}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            )}
          />
          {errors.locality && <p className="mt-1 text-[11px] font-semibold text-red-600">{errors.locality.message}</p>}
        </div>
        <div>
          <Label htmlFor="pincode">PIN code</Label>
          <Input
            id="pincode"
            inputMode="numeric"
            maxLength={6}
            placeholder="244901"
            {...register("pincode")}
            className="mt-1.5"
          />
          {errors.pincode && <p className="mt-1 text-[11px] font-semibold text-red-600">{errors.pincode.message}</p>}
          {pincodeWarning && (
            <p className="mt-1.5 rounded-lg bg-amber-50 p-2 text-[10px] leading-4 text-amber-800">
              {UNSUPPORTED_LOCATION_MESSAGE}
            </p>
          )}
        </div>
      </div>

      <div>
        <Label htmlFor="landmark">Landmark (optional)</Label>
        <Textarea
          id="landmark"
          rows={2}
          placeholder="e.g. Opposite Civil Lines Park"
          {...register("landmark")}
          className="mt-1.5"
        />
      </div>

      <div className="grid gap-3 sm:grid-cols-2">
        <div>
          <Label htmlFor="contactName">Contact name</Label>
          <Input id="contactName" placeholder="Person available at this address" {...register("contactName")} className="mt-1.5" />
          {errors.contactName && (
            <p className="mt-1 text-[11px] font-semibold text-red-600">{errors.contactName.message}</p>
          )}
        </div>
        <div>
          <Label htmlFor="contactPhone">Contact mobile</Label>
          <Input id="contactPhone" inputMode="tel" placeholder="+91 98765 43210" {...register("contactPhone")} className="mt-1.5" />
          {errors.contactPhone && (
            <p className="mt-1 text-[11px] font-semibold text-red-600">{errors.contactPhone.message}</p>
          )}
        </div>
      </div>

      <div className="rounded-xl bg-surface p-3">
        <label className="flex cursor-pointer items-start gap-2.5">
          <Controller
            control={control}
            name="isDefault"
            render={({ field }) => (
              <Checkbox
                checked={field.value}
                onCheckedChange={(checked) => field.onChange(checked === true)}
                className="mt-0.5"
              />
            )}
          />
          <span>
            <span className="block text-xs font-bold">Use as my default address</span>
            <span className="block text-[10px] leading-4 text-muted">
              The default address is preselected for new bookings. You can change it later.
            </span>
          </span>
        </label>
      </div>

      <div className="flex items-center gap-2">
        <Button type="submit" disabled={isSubmitting}>
          <Save className="h-4 w-4" /> {submitLabel ?? (address ? "Save changes" : "Save address")}
        </Button>
        {onCancel && (
          <Button type="button" variant="outline" onClick={onCancel}>
            Cancel
          </Button>
        )}
      </div>

      <p className="flex items-start gap-1.5 text-[10px] leading-4 text-muted">
        <MapPin className="mt-0.5 h-3 w-3 shrink-0" />
        WorkSaathi serves only selected localities in Rampur with PIN codes {SERVICE_AREA_PINCODES.join(", ")}. Other
        cities and PIN codes cannot be used for checkout.
      </p>
    </form>
  );
};
