import { useNavigate, useParams } from "react-router-dom";
import { useState } from "react";
import { usePreviewStore } from "../hooks/usePreviewStore";
import { vehicleService } from "../services/vehicleService";
import type { BodyType, FuelType, Transmission, Vehicle, VehicleStatus } from "../types";

const BODY_TYPES: BodyType[] = ["Sedan", "SUV", "Crossover", "Hatchback", "Coupe", "Pickup", "Van", "Wagon", "Convertible"];
const FUELS: FuelType[] = ["Petrol", "Diesel", "Hybrid", "Electric"];
const TRANSMISSIONS: Transmission[] = ["Automatic", "Manual", "CVT"];
const STATUSES: VehicleStatus[] = ["available", "reserved", "sold"];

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

function fromVehicle(v: Vehicle): FormState {
  return {
    make: v.make,
    model: v.model,
    year: v.year,
    price: v.price,
    currency: v.currency,
    mileage: v.mileage,
    transmission: v.transmission,
    fuel: v.fuel,
    engine: v.engine,
    bodyType: v.bodyType,
    location: v.location,
    status: v.status,
    description: v.description,
    features: v.features.join("\n"),
    images: v.images,
  };
}

export default function AdminVehicleForm() {
  const { id } = useParams<{ id: string }>();
  const { vehicles } = usePreviewStore();
  const navigate = useNavigate();
  const existing = id ? vehicles.find((v) => v.id === id) : undefined;
  const [form, setForm] = useState<FormState>(existing ? fromVehicle(existing) : emptyForm());
  const [newImageUrl, setNewImageUrl] = useState("");
  const [newImageAlt, setNewImageAlt] = useState("");
  const [errors, setErrors] = useState<Record<string, string>>({});

  function update<K extends keyof FormState>(key: K, value: FormState[K]) {
    setForm((f) => ({ ...f, [key]: value }));
  }

  function validate(): boolean {
    const e: Record<string, string> = {};
    if (!form.make.trim()) e.make = "Make is required";
    if (!form.model.trim()) e.model = "Model is required";
    if (!form.year || form.year < 1900 || form.year > new Date().getFullYear() + 1) e.year = "Enter a valid year";
    if (form.price <= 0) e.price = "Price must be greater than zero";
    if (form.mileage < 0) e.mileage = "Mileage cannot be negative";
    if (!form.description.trim()) e.description = "Description is required";
    setErrors(e);
    return Object.keys(e).length === 0;
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!validate()) return;
    const features = form.features
      .split("\n")
      .map((s) => s.trim())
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
    if (existing) {
      vehicleService.update(existing.id, payload);
    } else {
      vehicleService.create(payload);
    }
    navigate("/admin/vehicles");
  }

  function addImage() {
    if (!newImageUrl.trim()) return;
    vehicleService; // reference for clarity
    const img = {
      id: `img-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      url: newImageUrl.trim(),
      alt: newImageAlt.trim() || `${form.make} ${form.model} for sale in Uyo`,
      isPrimary: form.images.length === 0,
    };
    update("images", [...form.images, img]);
    setNewImageUrl("");
    setNewImageAlt("");
  }

  function removeImage(imageId: string) {
    const next = form.images.filter((img) => img.id !== imageId);
    if (next.length > 0 && !next.some((img) => img.isPrimary)) {
      next[0] = { ...next[0], isPrimary: true };
    }
    update("images", next);
  }

  function setPrimary(imageId: string) {
    update("images", form.images.map((img) => ({ ...img, isPrimary: img.id === imageId })));
  }

  function moveImage(idx: number, dir: -1 | 1) {
    const next = [...form.images];
    const target = idx + dir;
    if (target < 0 || target >= next.length) return;
    [next[idx], next[target]] = [next[target], next[idx]];
    update("images", next);
  }

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <div className="flex items-center justify-between gap-3">
        <div>
          <button onClick={() => navigate("/admin/vehicles")} className="text-sm text-navy-500 hover:text-navy-800 mb-2">← Back to vehicles</button>
          <h1 className="text-2xl font-bold text-navy-950">{existing ? "Edit vehicle" : "Add vehicle"}</h1>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        <fieldset className="card p-5 sm:p-6 space-y-4">
          <legend className="px-2 text-sm font-semibold text-navy-950">Vehicle details</legend>
          <div className="grid sm:grid-cols-2 gap-4">
            <Field label="Make" error={errors.make}>
              <input className="input" value={form.make} onChange={(e) => update("make", e.target.value)} placeholder="e.g. Toyota" />
            </Field>
            <Field label="Model" error={errors.model}>
              <input className="input" value={form.model} onChange={(e) => update("model", e.target.value)} placeholder="e.g. Camry" />
            </Field>
            <Field label="Year" error={errors.year}>
              <input type="number" className="input" value={form.year} onChange={(e) => update("year", Number(e.target.value))} min={1900} max={new Date().getFullYear() + 1} />
            </Field>
            <Field label="Body type">
              <select className="input" value={form.bodyType} onChange={(e) => update("bodyType", e.target.value as BodyType)}>
                {BODY_TYPES.map((b) => <option key={b} value={b}>{b}</option>)}
              </select>
            </Field>
            <Field label="Price" error={errors.price}>
              <input type="number" className="input" value={form.price} onChange={(e) => update("price", Number(e.target.value))} min={0} />
            </Field>
            <Field label="Currency">
              <select className="input" value={form.currency} onChange={(e) => update("currency", e.target.value)}>
                <option value="NGN">NGN (₦)</option>
                <option value="USD">USD ($)</option>
              </select>
            </Field>
            <Field label="Mileage (km)" error={errors.mileage}>
              <input type="number" className="input" value={form.mileage} onChange={(e) => update("mileage", Number(e.target.value))} min={0} />
            </Field>
            <Field label="Transmission">
              <select className="input" value={form.transmission} onChange={(e) => update("transmission", e.target.value as Transmission)}>
                {TRANSMISSIONS.map((t) => <option key={t} value={t}>{t}</option>)}
              </select>
            </Field>
            <Field label="Fuel">
              <select className="input" value={form.fuel} onChange={(e) => update("fuel", e.target.value as FuelType)}>
                {FUELS.map((f) => <option key={f} value={f}>{f}</option>)}
              </select>
            </Field>
            <Field label="Engine">
              <input className="input" value={form.engine} onChange={(e) => update("engine", e.target.value)} placeholder="e.g. 2.0L 4-cylinder" />
            </Field>
            <Field label="Location">
              <input className="input" value={form.location} onChange={(e) => update("location", e.target.value)} />
            </Field>
            <Field label="Status">
              <select className="input" value={form.status} onChange={(e) => update("status", e.target.value as VehicleStatus)}>
                {STATUSES.map((s) => <option key={s} value={s}>{s.charAt(0).toUpperCase() + s.slice(1)}</option>)}
              </select>
            </Field>
          </div>
          <Field label="Description" error={errors.description}>
            <textarea className="input min-h-[120px]" value={form.description} onChange={(e) => update("description", e.target.value)} rows={5} />
          </Field>
          <Field label="Features (one per line)">
            <textarea className="input min-h-[100px]" value={form.features} onChange={(e) => update("features", e.target.value)} rows={4} placeholder={"Leather seats\nReverse camera\nApple CarPlay"} />
          </Field>
        </fieldset>

        <fieldset className="card p-5 sm:p-6 space-y-4">
          <legend className="px-2 text-sm font-semibold text-navy-950">Images</legend>
          <p className="text-xs text-navy-500">Paste an image URL to add a photo. The first image is used as the primary image on cards and listings.</p>

          <div className="grid sm:grid-cols-[1fr_1fr_auto] gap-3 items-end">
            <Field label="Image URL">
              <input className="input" value={newImageUrl} onChange={(e) => setNewImageUrl(e.target.value)} placeholder="https://…" />
            </Field>
            <Field label="Alt text">
              <input className="input" value={newImageAlt} onChange={(e) => setNewImageAlt(e.target.value)} placeholder="Descriptive alt text" />
            </Field>
            <button type="button" onClick={addImage} className="btn-secondary">Add image</button>
          </div>

          {form.images.length === 0 ? (
            <p className="text-sm text-navy-500">No images added yet.</p>
          ) : (
            <ul className="space-y-2.5">
              {form.images.map((img, i) => (
                <li key={img.id} className="flex items-center gap-3 rounded-lg border border-navy-100 p-2.5">
                  <img src={img.url} alt={img.alt} className="h-14 w-20 rounded object-cover bg-navy-100 flex-shrink-0" />
                  <div className="min-w-0 flex-1">
                    <p className="text-xs text-navy-500 truncate">{img.url}</p>
                    <p className="text-xs text-navy-700 truncate">{img.alt}</p>
                  </div>
                  {img.isPrimary && <span className="badge bg-brand-50 text-brand-700 border border-brand-100">Primary</span>}
                  {!img.isPrimary && <button type="button" onClick={() => setPrimary(img.id)} className="text-xs font-medium text-brand-700 hover:text-brand-800">Set primary</button>}
                  <div className="flex items-center gap-1">
                    <button type="button" onClick={() => moveImage(i, -1)} disabled={i === 0} className="btn-ghost p-1 text-xs" aria-label="Move left">↑</button>
                    <button type="button" onClick={() => moveImage(i, 1)} disabled={i === form.images.length - 1} className="btn-ghost p-1 text-xs" aria-label="Move right">↓</button>
                    <button type="button" onClick={() => removeImage(img.id)} className="text-xs font-medium text-rose-600 hover:text-rose-800 ml-1">Remove</button>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </fieldset>

        <div className="flex items-center justify-end gap-3">
          <button type="button" onClick={() => navigate("/admin/vehicles")} className="btn-secondary">Cancel</button>
          <button type="submit" className="btn-primary">{existing ? "Save changes" : "Create vehicle"}</button>
        </div>
      </form>
    </div>
  );
}

function Field({ label, error, children }: { label: string; error?: string; children: React.ReactNode }) {
  return (
    <div>
      <label className="label">{label}</label>
      {children}
      {error && <p className="mt-1 text-xs text-rose-600">{error}</p>}
    </div>
  );
}
