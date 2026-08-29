import { supabase } from "../lib/supabase";
import type { Vehicle, VehicleImage } from "../types";

const STORAGE_BUCKET = "vehicle-images";

function slugify(make: string, model: string, year: number): string {
  return `${year}-${make}-${model}`
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

function createFileId(): string {
  if (typeof crypto !== "undefined" && "randomUUID" in crypto) {
    return crypto.randomUUID();
  }

  return `${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
}

function getSafeFileName(fileName: string): string {
  const extension = fileName.includes(".")
    ? fileName.substring(fileName.lastIndexOf(".")).toLowerCase()
    : "";

  const baseName = fileName
    .replace(/\.[^/.]+$/, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 60);

  return `${baseName || "vehicle-image"}${extension}`;
}

function getStoragePathFromUrl(url: string): string | null {
  const marker = `/storage/v1/object/public/${STORAGE_BUCKET}/`;
  const markerIndex = url.indexOf(marker);

  if (markerIndex === -1) {
    return null;
  }

  return decodeURIComponent(url.substring(markerIndex + marker.length));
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
    features: Array.isArray(row.features) ? row.features : [],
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

  if (error) {
    throw error;
  }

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

    if (error) {
      throw error;
    }

    return attachImages(data ?? []);
  },

  async getById(id: string): Promise<Vehicle | undefined> {
    const { data, error } = await supabase
      .from("vehicles")
      .select("*")
      .eq("id", id)
      .maybeSingle();

    if (error) {
      throw error;
    }

    if (!data) {
      return undefined;
    }

    return mapVehicle(data, await getImages(id));
  },

  async getBySlug(slug: string): Promise<Vehicle | undefined> {
    const { data, error } = await supabase
      .from("vehicles")
      .select("*")
      .eq("slug", slug)
      .maybeSingle();

    if (error) {
      throw error;
    }

    if (!data) {
      return undefined;
    }

    return mapVehicle(data, await getImages(data.id));
  },

  async getMakes(): Promise<string[]> {
    const vehicles = await this.getAll();

    return Array.from(
      new Set(vehicles.map((vehicle) => vehicle.make))
    ).sort();
  },

  async getModels(make?: string): Promise<string[]> {
    const vehicles = await this.getAll();

    const filtered = make
      ? vehicles.filter((vehicle) => vehicle.make === make)
      : vehicles;

    return Array.from(
      new Set(filtered.map((vehicle) => vehicle.model))
    ).sort();
  },

  async getRelated(
    vehicle: Vehicle,
    limit = 3
  ): Promise<Vehicle[]> {
    const vehicles = await this.getAll();

    return vehicles
      .filter(
        (item) =>
          item.id !== vehicle.id &&
          (item.make === vehicle.make ||
            item.bodyType === vehicle.bodyType ||
            (vehicle.price > 0 &&
              Math.abs(item.price - vehicle.price) / vehicle.price < 0.25))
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
        currency: input.currency,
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

    if (error) {
      throw error;
    }

    return mapVehicle(data, []);
  },

  async update(
    id: string,
    patch: Partial<Omit<Vehicle, "id" | "createdAt">>
  ): Promise<Vehicle | undefined> {
    const updateData: Record<string, unknown> = {};

    if (patch.make !== undefined) {
      updateData.make = patch.make;
    }

    if (patch.model !== undefined) {
      updateData.model = patch.model;
    }

    if (patch.year !== undefined) {
      updateData.year = patch.year;
    }

    if (patch.price !== undefined) {
      updateData.price = patch.price;
    }

    if (patch.currency !== undefined) {
      updateData.currency = patch.currency;
    }

    if (patch.mileage !== undefined) {
      updateData.mileage = patch.mileage;
    }

    if (patch.transmission !== undefined) {
      updateData.transmission = patch.transmission;
    }

    if (patch.fuel !== undefined) {
      updateData.fuel_type = patch.fuel;
    }

    if (patch.engine !== undefined) {
      updateData.engine = patch.engine;
    }

    if (patch.bodyType !== undefined) {
      updateData.body_type = patch.bodyType;
    }

    if (patch.location !== undefined) {
      updateData.location = patch.location;
    }

    if (patch.status !== undefined) {
      updateData.status = patch.status;
    }

    if (patch.description !== undefined) {
      updateData.description = patch.description;
    }

    if (patch.features !== undefined) {
      updateData.features = patch.features;
    }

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

    if (Object.keys(updateData).length === 0) {
      return this.getById(id);
    }

    const { data, error } = await supabase
      .from("vehicles")
      .update(updateData)
      .eq("id", id)
      .select()
      .maybeSingle();

    if (error) {
      throw error;
    }

    if (!data) {
      return undefined;
    }

    return mapVehicle(data, await getImages(id));
  },

  async remove(id: string): Promise<void> {
    const images = await getImages(id);

    const storagePaths = images
      .map((image) => getStoragePathFromUrl(image.url))
      .filter((path): path is string => Boolean(path));

    if (storagePaths.length > 0) {
      const { error: storageError } = await supabase.storage
        .from(STORAGE_BUCKET)
        .remove(storagePaths);

      if (storageError) {
        throw storageError;
      }
    }

    const { error: imageError } = await supabase
      .from("vehicle_images")
      .delete()
      .eq("vehicle_id", id);

    if (imageError) {
      throw imageError;
    }

    const { error } = await supabase
      .from("vehicles")
      .delete()
      .eq("id", id);

    if (error) {
      throw error;
    }
  },

  async duplicate(id: string): Promise<Vehicle | undefined> {
    const original = await this.getById(id);

    if (!original) {
      return undefined;
    }

    const {
      id: _id,
      slug: _slug,
      createdAt: _created,
      updatedAt: _updated,
      images: _images,
      ...rest
    } = original;

    return this.create({
      ...rest,
      images: [],
    });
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
    const { error: resetError } = await supabase
      .from("vehicle_images")
      .update({ is_primary: false })
      .eq("vehicle_id", vehicleId);

    if (resetError) {
      throw resetError;
    }

    const { error } = await supabase
      .from("vehicle_images")
      .update({ is_primary: true })
      .eq("id", imageId)
      .eq("vehicle_id", vehicleId);

    if (error) {
      throw error;
    }
  },

  async uploadImage(
    vehicleId: string,
    file: File,
    altText?: string,
    makePrimary = false
  ): Promise<VehicleImage> {
    if (!file) {
      throw new Error("No image file was selected.");
    }

    if (!file.type.startsWith("image/")) {
      throw new Error("Please select a valid image file.");
    }

    const maxSize = 10 * 1024 * 1024;

    if (file.size > maxSize) {
      throw new Error("Image must be 10MB or smaller.");
    }

    const fileName = getSafeFileName(file.name);
    const storagePath = `${vehicleId}/${createFileId()}-${fileName}`;

    const { error: uploadError } = await supabase.storage
      .from(STORAGE_BUCKET)
      .upload(storagePath, file, {
        cacheControl: "3600",
        upsert: false,
        contentType: file.type,
      });

    if (uploadError) {
      throw uploadError;
    }

    const {
      data: { publicUrl },
    } = supabase.storage
      .from(STORAGE_BUCKET)
      .getPublicUrl(storagePath);

    const existingImages = await getImages(vehicleId);
    const shouldBePrimary =
      makePrimary || existingImages.length === 0;

    if (shouldBePrimary && existingImages.length > 0) {
      const { error: resetError } = await supabase
        .from("vehicle_images")
        .update({ is_primary: false })
        .eq("vehicle_id", vehicleId);

      if (resetError) {
        await supabase.storage
          .from(STORAGE_BUCKET)
          .remove([storagePath]);

        throw resetError;
      }
    }

    const { data, error: databaseError } = await supabase
      .from("vehicle_images")
      .insert({
        vehicle_id: vehicleId,
        image_url: publicUrl,
        is_primary: shouldBePrimary,
      })
      .select()
      .single();

    if (databaseError) {
      await supabase.storage
        .from(STORAGE_BUCKET)
        .remove([storagePath]);

      throw databaseError;
    }

    return {
      id: data.id,
      url: data.image_url,
      alt: altText?.trim() || "Fidelity Motors vehicle",
      isPrimary: data.is_primary ?? shouldBePrimary,
    };
  },

  async addImage(
    vehicleId: string,
    url: string,
    _altText: string
  ): Promise<void> {
    const cleanUrl = url.trim();

    if (!cleanUrl) {
      throw new Error("Image URL is required.");
    }

    const images = await getImages(vehicleId);

    const { error } = await supabase
      .from("vehicle_images")
      .insert({
        vehicle_id: vehicleId,
        image_url: cleanUrl,
        is_primary: images.length === 0,
      });

    if (error) {
      throw error;
    }
  },

  async removeImage(
    vehicleId: string,
    imageId: string
  ): Promise<void> {
    const { data: image, error: fetchError } = await supabase
      .from("vehicle_images")
      .select("id, image_url")
      .eq("id", imageId)
      .eq("vehicle_id", vehicleId)
      .maybeSingle();

    if (fetchError) {
      throw fetchError;
    }

    if (!image) {
      throw new Error("Image not found.");
    }

    const storagePath = getStoragePathFromUrl(image.image_url);

    if (storagePath) {
      const { error: storageError } = await supabase.storage
        .from(STORAGE_BUCKET)
        .remove([storagePath]);

      if (storageError) {
        throw storageError;
      }
    }

    const { error } = await supabase
      .from("vehicle_images")
      .delete()
      .eq("id", imageId)
      .eq("vehicle_id", vehicleId);

    if (error) {
      throw error;
    }

    const remaining = await getImages(vehicleId);

    if (
      remaining.length > 0 &&
      !remaining.some((item) => item.isPrimary)
    ) {
      await this.setPrimaryImage(
        vehicleId,
        remaining[0].id
      );
    }
  },

  async reorderImages(
    vehicleId: string,
    imageIds: string[]
  ): Promise<void> {
    void vehicleId;
    void imageIds;
  },
};