import { supabase } from "../lib/supabase";
import type { Vehicle, VehicleImage } from "../types";

function slugify(make: string, model: string, year: number): string {
  return `${year}-${make}-${model}`
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

function mapVehicle(row: any, images: VehicleImage[] = []): Vehicle {
  return {
    id: row.id,
    slug: row.slug ?? slugify(row.make, row.model, row.year),
    make: row.make,
    model: row.model,
    year: row.year,
    price: Number(row.price ?? 0),
    currency: row.currency ?? "NGN",
    mileage: Number(row.mileage ?? 0),
    transmission: row.transmission,
    fuel: row.fuel_type,
    engine: row.engine,
    bodyType: row.body_type,
    location: row.location,
    status: row.status,
    description: row.description ?? "",
    features: row.features ?? [],
    images,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

async function getImages(vehicleId: string): Promise<VehicleImage[]> {
  const { data, error } = await supabase
    .from("vehicle_images")
    .select("*")
    .eq("vehicle_id", vehicleId)
    .order("created_at", { ascending: true });

  if (error) throw error;

  return (data ?? []).map((image) => ({
    id: image.id,
    url: image.image_url,
    alt: "Fidelity Motors vehicle",
    isPrimary: image.is_primary ?? false,
  }));
}

async function attachImages(rows: any[]): Promise<Vehicle[]> {
  return Promise.all(
    rows.map(async (row) => {
      const images = await getImages(row.id);
      return mapVehicle(row, images);
    })
  );
}

export const vehicleService = {
  async getAll(): Promise<Vehicle[]> {
    const { data, error } = await supabase
      .from("vehicles")
      .select("*")
      .order("created_at", { ascending: false });

    if (error) throw error;

    return attachImages(data ?? []);
  },

  async getById(id: string): Promise<Vehicle | undefined> {
    const { data, error } = await supabase
      .from("vehicles")
      .select("*")
      .eq("id", id)
      .maybeSingle();

    if (error) throw error;
    if (!data) return undefined;

    return mapVehicle(data, await getImages(id));
  },

  async getBySlug(slug: string): Promise<Vehicle | undefined> {
    const { data, error } = await supabase
      .from("vehicles")
      .select("*")
      .eq("slug", slug)
      .maybeSingle();

    if (error) throw error;
    if (!data) return undefined;

    return mapVehicle(data, await getImages(data.id));
  },

  async getMakes(): Promise<string[]> {
    const vehicles = await this.getAll();
    return Array.from(new Set(vehicles.map((v) => v.make))).sort();
  },

  async getModels(make?: string): Promise<string[]> {
    const vehicles = await this.getAll();
    const filtered = make
      ? vehicles.filter((v) => v.make === make)
      : vehicles;

    return Array.from(new Set(filtered.map((v) => v.model))).sort();
  },

  async getRelated(
    vehicle: Vehicle,
    limit = 3
  ): Promise<Vehicle[]> {
    const vehicles = await this.getAll();

    return vehicles
      .filter(
        (v) =>
          v.id !== vehicle.id &&
          (v.make === vehicle.make ||
            v.bodyType === vehicle.bodyType ||
            (vehicle.price > 0 &&
              Math.abs(v.price - vehicle.price) / vehicle.price < 0.25))
      )
      .sort(
        (a, b) =>
          Number(a.status === "sold") -
          Number(b.status === "sold")
      )
      .slice(0, limit);
  },

  async create(
    input: Omit<Vehicle, "id" | "slug" | "createdAt" | "updatedAt">
  ): Promise<Vehicle> {
    const slug = slugify(input.make, input.model, input.year);

    const { data, error } = await supabase
      .from("vehicles")
      .insert({
        slug,
        make: input.make,
        model: input.model,
        year: input.year,
        price: input.price,
        mileage: input.mileage,
        transmission: input.transmission,
        fuel_type: input.fuel,
        engine: input.engine,
        body_type: input.bodyType,
        location: input.location,
        status: input.status,
        description: input.description,
        features: input.features,
      })
      .select()
      .single();

    if (error) throw error;

    return mapVehicle(data, []);
  },

  async update(
    id: string,
    patch: Partial<Omit<Vehicle, "id" | "createdAt">>
  ): Promise<Vehicle | undefined> {
    const updateData: Record<string, unknown> = {};

    if (patch.make !== undefined) updateData.make = patch.make;
    if (patch.model !== undefined) updateData.model = patch.model;
    if (patch.year !== undefined) updateData.year = patch.year;
    if (patch.price !== undefined) updateData.price = patch.price;
    if (patch.mileage !== undefined) updateData.mileage = patch.mileage;
    if (patch.transmission !== undefined)
      updateData.transmission = patch.transmission;
    if (patch.fuel !== undefined) updateData.fuel_type = patch.fuel;
    if (patch.engine !== undefined) updateData.engine = patch.engine;
    if (patch.bodyType !== undefined)
      updateData.body_type = patch.bodyType;
    if (patch.location !== undefined)
      updateData.location = patch.location;
    if (patch.status !== undefined) updateData.status = patch.status;
    if (patch.description !== undefined)
      updateData.description = patch.description;
    if (patch.features !== undefined)
      updateData.features = patch.features;

    if (patch.make || patch.model || patch.year) {
      const current = await this.getById(id);

      if (current) {
        updateData.slug = slugify(
          patch.make ?? current.make,
          patch.model ?? current.model,
          patch.year ?? current.year
        );
      }
    }

    const { data, error } = await supabase
      .from("vehicles")
      .update(updateData)
      .eq("id", id)
      .select()
      .maybeSingle();

    if (error) throw error;
    if (!data) return undefined;

    return mapVehicle(data, await getImages(id));
  },

  async remove(id: string): Promise<void> {
    const { error: imageError } = await supabase
      .from("vehicle_images")
      .delete()
      .eq("vehicle_id", id);

    if (imageError) throw imageError;

    const { error } = await supabase
      .from("vehicles")
      .delete()
      .eq("id", id);

    if (error) throw error;
  },

  async duplicate(id: string): Promise<Vehicle | undefined> {
    const original = await this.getById(id);
    if (!original) return undefined;

    const { id: _id, slug: _slug, createdAt: _created, updatedAt: _updated, ...rest } =
      original;

    return this.create(rest);
  },

  async setStatus(
    id: string,
    status: Vehicle["status"]
  ): Promise<void> {
    await this.update(id, { status });
  },

  async setPrimaryImage(
    vehicleId: string,
    imageId: string
  ): Promise<void> {
    await supabase
      .from("vehicle_images")
      .update({ is_primary: false })
      .eq("vehicle_id", vehicleId);

    const { error } = await supabase
      .from("vehicle_images")
      .update({ is_primary: true })
      .eq("id", imageId);

    if (error) throw error;
  },
async addImage(
  vehicleId: string,
  url: string,
  _alt: string
): Promise<void> {
  

    const { error } = await supabase
      .from("vehicle_images")
      .insert({
        vehicle_id: vehicleId,
        image_url: url,
        is_primary: false,
      });

    if (error) throw error;
  },

  async removeImage(
    vehicleId: string,
    imageId: string
  ): Promise<void> {
    const { error } = await supabase
      .from("vehicle_images")
      .delete()
      .eq("id", imageId);

    if (error) throw error;

    const remaining = await getImages(vehicleId);

    if (
      remaining.length > 0 &&
      !remaining.some((image) => image.isPrimary)
    ) {
      await this.setPrimaryImage(vehicleId, remaining[0].id);
    }
  },

  async reorderImages(
    vehicleId: string,
    imageIds: string[]
  ): Promise<void> {
    // The current database has no position/order column.
    // Keep the requested order in the existing array only.
    // Images will otherwise remain in created_at order.
    void vehicleId;
    void imageIds;
  },
};