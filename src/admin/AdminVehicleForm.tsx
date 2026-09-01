import { useEffect, useState } from "react";
import type { ChangeEvent, FormEvent, ReactNode } from "react";
import { useNavigate, useParams } from "react-router-dom";

import { vehicleService } from "../services/vehicleService";

import type {
  BodyType,
  FuelType,
  Transmission,
  Vehicle,
  VehicleStatus,
} from "../types";

const BODY_TYPES: BodyType[] = [
  "Sedan",
  "SUV",
  "Crossover",
  "Hatchback",
  "Coupe",
  "Pickup",
  "Van",
  "Wagon",
  "Convertible",
];

const FUELS: FuelType[] = [
  "Petrol",
  "Diesel",
  "Hybrid",
  "Electric",
];

const TRANSMISSIONS: Transmission[] = [
  "Automatic",
  "Manual",
  "CVT",
];

const STATUSES: VehicleStatus[] = [
  "available",
  "reserved",
  "sold",
];

const MAX_IMAGE_SIZE = 10 * 1024 * 1024;

const ACCEPTED_IMAGE_TYPES = [
  "image/jpeg",
  "image/png",
  "image/webp",
];

interface FormState {
  make: string;
  model: string;
  year: number;
  price: number;
  currency: string;
  mileage: number;
  transmission: Transmission;
  fuel: FuelType;
  engine: string;
  bodyType: BodyType;
  location: string;
  status: VehicleStatus;
  description: string;
  features: string;
  images: Vehicle["images"];
}

interface PendingImage {
  id: string;
  file: File;
  previewUrl: string;
  alt: string;
}

function emptyForm(): FormState {
  return {
    make: "",
    model: "",
    year: new Date().getFullYear(),
    price: 0,
    currency: "NGN",
    mileage: 0,
    transmission: "Automatic",
    fuel: "Petrol",
    engine: "",
    bodyType: "Sedan",
    location: "Uyo, Akwa Ibom",
    status: "available",
    description: "",
    features: "",
    images: [],
  };
}

function fromVehicle(vehicle: Vehicle): FormState {
  return {
    make: vehicle.make,
    model: vehicle.model,
    year: vehicle.year,
    price: vehicle.price,
    currency: vehicle.currency,
    mileage: vehicle.mileage,
    transmission: vehicle.transmission,
    fuel: vehicle.fuel,
    engine: vehicle.engine,
    bodyType: vehicle.bodyType,
    location: vehicle.location,
    status: vehicle.status,
    description: vehicle.description,
    features: vehicle.features.join("\n"),
    images: vehicle.images,
  };
}

function createPendingImageId(): string {
  return `pending-${Date.now()}-${Math.random()
    .toString(36)
    .slice(2, 9)}`;
}

export default function AdminVehicleForm() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();

  const isEditMode = Boolean(id);

  const [form, setForm] = useState<FormState>(emptyForm);
  const [existing, setExisting] = useState<Vehicle | null>(null);

  const [loading, setLoading] = useState(isEditMode);
  const [loadError, setLoadError] = useState("");

  const [pendingImages, setPendingImages] = useState<PendingImage[]>(
    []
  );

  const [errors, setErrors] = useState<Record<string, string>>({});
  const [imageError, setImageError] = useState("");
  const [isSaving, setIsSaving] = useState(false);

  const [uploadingImageIds, setUploadingImageIds] = useState<string[]>(
    []
  );

  const [isRemovingImageId, setIsRemovingImageId] = useState<
    string | null
  >(null);

  const [isSettingPrimaryId, setIsSettingPrimaryId] = useState<
    string | null
  >(null);

  useEffect(() => {
    let cancelled = false;

    async function loadVehicle() {
      if (!id) {
        setLoading(false);
        return;
      }

      try {
        setLoading(true);
        setLoadError("");

        const vehicle = await vehicleService.getById(id);

        if (!vehicle) {
          throw new Error("Vehicle not found.");
        }

        if (!cancelled) {
          setExisting(vehicle);
          setForm(fromVehicle(vehicle));
        }
      } catch (error) {
        console.error("Failed to load vehicle:", error);

        if (!cancelled) {
          setLoadError(
            error instanceof Error
              ? error.message
              : "Failed to load vehicle."
          );
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    }

    void loadVehicle();

    return () => {
      cancelled = true;
    };
  }, [id]);

  useEffect(() => {
    return () => {
      pendingImages.forEach((image) => {
        URL.revokeObjectURL(image.previewUrl);
      });
    };
  }, [pendingImages]);

  function update<K extends keyof FormState>(
    key: K,
    value: FormState[K]
  ) {
    setForm((current) => ({
      ...current,
      [key]: value,
    }));
  }

  function validate(): boolean {
    const validationErrors: Record<string, string> = {};

    if (!form.make.trim()) {
      validationErrors.make = "Make is required";
    }

    if (!form.model.trim()) {
      validationErrors.model = "Model is required";
    }

    if (
      !form.year ||
      form.year < 1900 ||
      form.year > new Date().getFullYear() + 1
    ) {
      validationErrors.year = "Enter a valid year";
    }

    if (form.price <= 0) {
      validationErrors.price = "Price must be greater than zero";
    }

    if (form.mileage < 0) {
      validationErrors.mileage = "Mileage cannot be negative";
    }

    if (!form.description.trim()) {
      validationErrors.description = "Description is required";
    }

    setErrors(validationErrors);

    return Object.keys(validationErrors).length === 0;
  }

  function handleImageSelection(
    event: ChangeEvent<HTMLInputElement>
  ) {
    setImageError("");

    const files = Array.from(event.target.files ?? []);

    if (files.length === 0) {
      return;
    }

    const validFiles: PendingImage[] = [];
    const rejectedMessages: string[] = [];

    for (const file of files) {
      if (!ACCEPTED_IMAGE_TYPES.includes(file.type)) {
        rejectedMessages.push(
          `${file.name}: use JPG, PNG, or WEBP.`
        );
        continue;
      }

      if (file.size > MAX_IMAGE_SIZE) {
        rejectedMessages.push(
          `${file.name}: maximum file size is 10MB.`
        );
        continue;
      }

      const previewUrl = URL.createObjectURL(file);

      validFiles.push({
        id: createPendingImageId(),
        file,
        previewUrl,
        alt:
          `${form.make} ${form.model}`.trim() ||
          "Fidelity Motors vehicle",
      });
    }

    if (rejectedMessages.length > 0) {
      setImageError(rejectedMessages.join(" "));
    }

    if (validFiles.length > 0) {
      setPendingImages((current) => [
        ...current,
        ...validFiles,
      ]);
    }

    event.target.value = "";
  }

  function removePendingImage(imageId: string) {
    setPendingImages((current) => {
      const image = current.find(
        (item) => item.id === imageId
      );

      if (image) {
        URL.revokeObjectURL(image.previewUrl);
      }

      return current.filter(
        (item) => item.id !== imageId
      );
    });
  }

  async function uploadPendingImages(vehicleId: string) {
    for (const pendingImage of pendingImages) {
      setUploadingImageIds((current) => [
        ...current,
        pendingImage.id,
      ]);

      try {
        const image = await vehicleService.uploadImage(
          vehicleId,
          pendingImage.file,
          pendingImage.alt
        );

        setForm((current) => ({
          ...current,
          images: [...current.images, image],
        }));

        URL.revokeObjectURL(pendingImage.previewUrl);

        setPendingImages((current) =>
          current.filter(
            (item) => item.id !== pendingImage.id
          )
        );
      } finally {
        setUploadingImageIds((current) =>
          current.filter(
            (imageId) => imageId !== pendingImage.id
          )
        );
      }
    }
  }

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();

    if (!validate()) {
      return;
    }

    setIsSaving(true);
    setImageError("");

    try {
      const features = form.features
        .split("\n")
        .map((item) => item.trim())
        .filter(Boolean);

      const payload = {
        make: form.make.trim(),
        model: form.model.trim(),
        year: Number(form.year),
        price: Number(form.price),
        currency: form.currency,
        mileage: Number(form.mileage),
        transmission: form.transmission,
        fuel: form.fuel,
        engine: form.engine.trim(),
        bodyType: form.bodyType,
        location: form.location.trim(),
        status: form.status,
        description: form.description.trim(),
        features,
        images: form.images,
      };

      let vehicleId: string;

      if (existing) {
        const updated = await vehicleService.update(
          existing.id,
          payload
        );

        if (!updated) {
          throw new Error(
            "The vehicle could not be updated."
          );
        }

        vehicleId = updated.id;
      } else {
        const created = await vehicleService.create(payload);

        vehicleId = created.id;
      }

      if (pendingImages.length > 0) {
        await uploadPendingImages(vehicleId);
      }

      navigate("/admin/vehicles");
    } catch (error) {
      console.error("Could not save vehicle:", error);

      setImageError(
        error instanceof Error
          ? error.message
          : "Something went wrong while saving the vehicle."
      );
    } finally {
      setIsSaving(false);
    }
  }

  async function removeExistingImage(imageId: string) {
    if (!existing) {
      return;
    }

    setImageError("");
    setIsRemovingImageId(imageId);

    try {
      await vehicleService.removeImage(
        existing.id,
        imageId
      );

      setForm((current) => ({
        ...current,
        images: current.images.filter(
          (image) => image.id !== imageId
        ),
      }));
    } catch (error) {
      console.error("Could not remove image:", error);

      setImageError(
        error instanceof Error
          ? error.message
          : "Could not remove the image."
      );
    } finally {
      setIsRemovingImageId(null);
    }
  }

  async function setPrimaryExistingImage(imageId: string) {
    if (!existing) {
      return;
    }

    setImageError("");
    setIsSettingPrimaryId(imageId);

    try {
      await vehicleService.setPrimaryImage(
        existing.id,
        imageId
      );

      setForm((current) => ({
        ...current,
        images: current.images.map((image) => ({
          ...image,
          isPrimary: image.id === imageId,
        })),
      }));
    } catch (error) {
      console.error("Could not set primary image:", error);

      setImageError(
        error instanceof Error
          ? error.message
          : "Could not set the primary image."
      );
    } finally {
      setIsSettingPrimaryId(null);
    }
  }

  function removeImage(imageId: string) {
    const isPending = pendingImages.some(
      (image) => image.id === imageId
    );

    if (isPending) {
      removePendingImage(imageId);
      return;
    }

    void removeExistingImage(imageId);
  }

  function setPrimaryImage(imageId: string) {
    const isPending = pendingImages.some(
      (image) => image.id === imageId
    );

    if (isPending) {
      return;
    }

    void setPrimaryExistingImage(imageId);
  }

  if (loading) {
    return (
      <div className="max-w-3xl mx-auto">
        <div className="card p-10 text-center">
          <h1 className="text-xl font-semibold text-navy-950">
            Loading vehicle...
          </h1>
          <p className="text-sm text-navy-500 mt-2">
            Loading vehicle data from Supabase.
          </p>
        </div>
      </div>
    );
  }

  if (loadError) {
    return (
      <div className="max-w-3xl mx-auto">
        <div className="card p-6 border border-rose-200 bg-rose-50">
          <h1 className="text-xl font-semibold text-rose-900">
            Could not load vehicle
          </h1>

          <p className="text-sm text-rose-700 mt-2">
            {loadError}
          </p>

          <button
            type="button"
            onClick={() => navigate("/admin/vehicles")}
            className="btn-primary mt-4"
          >
            Back to vehicles
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <div className="flex items-center justify-between gap-3">
        <div>
          <button
            type="button"
            onClick={() => navigate("/admin/vehicles")}
            className="text-sm text-navy-500 hover:text-navy-800 mb-2"
          >
            ← Back to vehicles
          </button>

          <h1 className="text-2xl font-bold text-navy-950">
            {existing ? "Edit vehicle" : "Add vehicle"}
          </h1>

          <p className="text-sm text-navy-500 mt-1">
            {existing
              ? "Update vehicle information and photos."
              : "Add a new vehicle to your inventory."}
          </p>
        </div>
      </div>

      <form
        onSubmit={handleSubmit}
        className="space-y-6"
      >
        <fieldset
          disabled={isSaving}
          className="card p-5 sm:p-6 space-y-4"
        >
          <legend className="px-2 text-sm font-semibold text-navy-950">
            Vehicle details
          </legend>

          <div className="grid sm:grid-cols-2 gap-4">
            <Field label="Make" error={errors.make}>
              <input
                className="input"
                value={form.make}
                onChange={(event) =>
                  update("make", event.target.value)
                }
                placeholder="e.g. Toyota"
              />
            </Field>

            <Field label="Model" error={errors.model}>
              <input
                className="input"
                value={form.model}
                onChange={(event) =>
                  update("model", event.target.value)
                }
                placeholder="e.g. Camry"
              />
            </Field>

            <Field label="Year" error={errors.year}>
              <input
                type="number"
                className="input"
                value={form.year}
                onChange={(event) =>
                  update(
                    "year",
                    Number(event.target.value)
                  )
                }
                min={1900}
                max={new Date().getFullYear() + 1}
              />
            </Field>

            <Field label="Body type">
              <select
                className="input"
                value={form.bodyType}
                onChange={(event) =>
                  update(
                    "bodyType",
                    event.target.value as BodyType
                  )
                }
              >
                {BODY_TYPES.map((bodyType) => (
                  <option
                    key={bodyType}
                    value={bodyType}
                  >
                    {bodyType}
                  </option>
                ))}
              </select>
            </Field>

            <Field label="Price" error={errors.price}>
              <input
                type="number"
                className="input"
                value={form.price}
                onChange={(event) =>
                  update(
                    "price",
                    Number(event.target.value)
                  )
                }
                min={0}
              />
            </Field>

            <Field label="Currency">
              <select
                className="input"
                value={form.currency}
                onChange={(event) =>
                  update(
                    "currency",
                    event.target.value
                  )
                }
              >
                <option value="NGN">NGN (₦)</option>
                <option value="USD">USD ($)</option>
              </select>
            </Field>

            <Field
              label="Mileage (km)"
              error={errors.mileage}
            >
              <input
                type="number"
                className="input"
                value={form.mileage}
                onChange={(event) =>
                  update(
                    "mileage",
                    Number(event.target.value)
                  )
                }
                min={0}
              />
            </Field>

            <Field label="Transmission">
              <select
                className="input"
                value={form.transmission}
                onChange={(event) =>
                  update(
                    "transmission",
                    event.target.value as Transmission
                  )
                }
              >
                {TRANSMISSIONS.map((transmission) => (
                  <option
                    key={transmission}
                    value={transmission}
                  >
                    {transmission}
                  </option>
                ))}
              </select>
            </Field>

            <Field label="Fuel">
              <select
                className="input"
                value={form.fuel}
                onChange={(event) =>
                  update(
                    "fuel",
                    event.target.value as FuelType
                  )
                }
              >
                {FUELS.map((fuel) => (
                  <option
                    key={fuel}
                    value={fuel}
                  >
                    {fuel}
                  </option>
                ))}
              </select>
            </Field>

            <Field label="Engine">
              <input
                className="input"
                value={form.engine}
                onChange={(event) =>
                  update("engine", event.target.value)
                }
                placeholder="e.g. 2.0L 4-cylinder"
              />
            </Field>

            <Field label="Location">
              <input
                className="input"
                value={form.location}
                onChange={(event) =>
                  update("location", event.target.value)
                }
              />
            </Field>

            <Field label="Status">
              <select
                className="input"
                value={form.status}
                onChange={(event) =>
                  update(
                    "status",
                    event.target.value as VehicleStatus
                  )
                }
              >
                {STATUSES.map((status) => (
                  <option
                    key={status}
                    value={status}
                  >
                    {status.charAt(0).toUpperCase() +
                      status.slice(1)}
                  </option>
                ))}
              </select>
            </Field>
          </div>

          <Field
            label="Description"
            error={errors.description}
          >
            <textarea
              className="input min-h-[120px]"
              value={form.description}
              onChange={(event) =>
                update(
                  "description",
                  event.target.value
                )
              }
              rows={5}
            />
          </Field>

          <Field label="Features (one per line)">
            <textarea
              className="input min-h-[100px]"
              value={form.features}
              onChange={(event) =>
                update("features", event.target.value)
              }
              rows={4}
              placeholder={
                "Leather seats\nReverse camera\nApple CarPlay"
              }
            />
          </Field>
        </fieldset>

        <fieldset
          disabled={isSaving}
          className="card p-5 sm:p-6 space-y-4"
        >
          <legend className="px-2 text-sm font-semibold text-navy-950">
            Vehicle images
          </legend>

          <div>
            <p className="text-sm text-navy-700">
              Upload clear photos of the vehicle directly
              from your computer.
            </p>

            <p className="text-xs text-navy-500 mt-1">
              JPG, PNG or WEBP • Maximum 10MB per image.
            </p>
          </div>

          <label
            className={[
              "flex flex-col items-center justify-center",
              "min-h-[170px] rounded-xl border-2 border-dashed",
              "border-navy-200 bg-navy-50/40",
              "cursor-pointer transition",
              "hover:border-brand-400 hover:bg-brand-50/30",
            ].join(" ")}
          >
            <input
              type="file"
              accept="image/jpeg,image/png,image/webp"
              multiple
              onChange={handleImageSelection}
              className="sr-only"
            />

            <div className="text-center px-4">
              <div className="text-3xl mb-2">📷</div>

              <p className="font-semibold text-navy-900">
                Choose vehicle photos
              </p>

              <p className="text-xs text-navy-500 mt-1">
                Click here to browse your computer
              </p>
            </div>
          </label>

          {imageError && (
            <div
              role="alert"
              className="rounded-lg border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700"
            >
              {imageError}
            </div>
          )}

          {pendingImages.length > 0 && (
            <div className="space-y-3">
              <h2 className="text-sm font-semibold text-navy-900">
                Photos waiting to upload
              </h2>

              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                {pendingImages.map((pendingImage) => {
                  const isUploading =
                    uploadingImageIds.includes(
                      pendingImage.id
                    );

                  return (
                    <div
                      key={pendingImage.id}
                      className="overflow-hidden rounded-xl border border-navy-100 bg-white"
                    >
                      <img
                        src={pendingImage.previewUrl}
                        alt={pendingImage.alt}
                        className="w-full aspect-[4/3] object-cover"
                      />

                      <div className="p-2">
                        <p className="text-xs text-navy-700 truncate">
                          {pendingImage.file.name}
                        </p>

                        {isUploading ? (
                          <p className="text-xs text-brand-700 mt-1">
                            Uploading...
                          </p>
                        ) : (
                          <button
                            type="button"
                            onClick={() =>
                              removePendingImage(
                                pendingImage.id
                              )
                            }
                            className="text-xs font-medium text-rose-600 hover:text-rose-800 mt-1"
                          >
                            Remove
                          </button>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {form.images.length > 0 && (
            <div className="space-y-3">
              <div>
                <h2 className="text-sm font-semibold text-navy-900">
                  Uploaded photos
                </h2>

                <p className="text-xs text-navy-500">
                  The primary photo is used as the main
                  vehicle image.
                </p>
              </div>

              <ul className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {form.images.map((image, index) => {
                  const removing =
                    isRemovingImageId === image.id;

                  const settingPrimary =
                    isSettingPrimaryId === image.id;

                  return (
                    <li
                      key={image.id}
                      className="overflow-hidden rounded-xl border border-navy-100 bg-white"
                    >
                      <div className="relative">
                        <img
                          src={image.url}
                          alt={image.alt}
                          className="w-full aspect-[4/3] object-cover bg-navy-100"
                        />

                        {image.isPrimary && (
                          <span className="absolute left-2 top-2 rounded-full bg-brand-600 px-2.5 py-1 text-xs font-semibold text-white shadow">
                            Primary
                          </span>
                        )}

                        <span className="absolute right-2 top-2 rounded-full bg-black/70 px-2 py-1 text-xs text-white">
                          #{index + 1}
                        </span>
                      </div>

                      <div className="p-3 space-y-2">
                        <p className="text-xs text-navy-500 truncate">
                          {image.url}
                        </p>

                        <div className="flex flex-wrap items-center gap-3">
                          {!image.isPrimary && (
                            <button
                              type="button"
                              disabled={
                                settingPrimary ||
                                removing
                              }
                              onClick={() =>
                                setPrimaryImage(
                                  image.id
                                )
                              }
                              className="text-xs font-medium text-brand-700 hover:text-brand-800 disabled:opacity-50"
                            >
                              {settingPrimary
                                ? "Setting..."
                                : "Set primary"}
                            </button>
                          )}

                          <button
                            type="button"
                            disabled={
                              removing ||
                              settingPrimary
                            }
                            onClick={() =>
                              removeImage(image.id)
                            }
                            className="text-xs font-medium text-rose-600 hover:text-rose-800 disabled:opacity-50"
                          >
                            {removing
                              ? "Removing..."
                              : "Remove"}
                          </button>
                        </div>
                      </div>
                    </li>
                  );
                })}
              </ul>
            </div>
          )}

          {form.images.length === 0 &&
            pendingImages.length === 0 && (
              <div className="rounded-lg border border-navy-100 bg-navy-50/40 p-4 text-center">
                <p className="text-sm text-navy-500">
                  No vehicle photos added yet.
                </p>
              </div>
            )}
        </fieldset>

        <div className="flex items-center justify-end gap-3">
          <button
            type="button"
            disabled={isSaving}
            onClick={() =>
              navigate("/admin/vehicles")
            }
            className="btn-secondary disabled:opacity-50"
          >
            Cancel
          </button>

          <button
            type="submit"
            disabled={isSaving}
            className="btn-primary disabled:opacity-50"
          >
            {isSaving
              ? "Saving..."
              : existing
                ? "Save changes"
                : "Create vehicle"}
          </button>
        </div>
      </form>
    </div>
  );
}

function Field({
  label,
  error,
  children,
}: {
  label: string;
  error?: string;
  children: ReactNode;
}) {
  return (
    <div>
      <label className="label">{label}</label>

      {children}

      {error && (
        <p className="mt-1 text-xs text-rose-600">
          {error}
        </p>
      )}
    </div>
  );
}