import { useEffect, useMemo, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import Seo from "../components/Seo";
import VehicleCard from "../components/VehicleCard";
import { websiteJsonLd, breadcrumbJsonLd } from "../components/JsonLd";
import { usePreviewStore } from "../hooks/usePreviewStore";
import { vehicleService } from "../services/vehicleService";
import type {
  BodyType,
  FuelType,
  Transmission,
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

type SortKey =
  | "newest"
  | "price-asc"
  | "price-desc"
  | "year-desc"
  | "mileage-asc";

const SORT_OPTIONS: { value: SortKey; label: string }[] = [
  { value: "newest", label: "Newest" },
  { value: "price-asc", label: "Price: Low to High" },
  { value: "price-desc", label: "Price: High to Low" },
  { value: "year-desc", label: "Year: Newest" },
  { value: "mileage-asc", label: "Mileage: Lowest" },
];

export default function VehiclesPage() {
  const { vehicles } = usePreviewStore();
  const [params, setParams] = useSearchParams();
  const [filtersOpen, setFiltersOpen] = useState(false);

  const [makes, setMakes] = useState<string[]>([]);
  const [models, setModels] = useState<string[]>([]);

  const filters = {
    make: params.get("make") || "",
    model: params.get("model") || "",
    minPrice: params.get("minPrice") || "",
    maxPrice: params.get("maxPrice") || "",
    year: params.get("year") || "",
    bodyType: params.get("bodyType") || "",
    fuel: params.get("fuel") || "",
    transmission: params.get("transmission") || "",
    status: params.get("status") || "",
  };

  const sortParam = params.get("sort");

  const sort: SortKey =
    sortParam === "price-asc" ||
    sortParam === "price-desc" ||
    sortParam === "year-desc" ||
    sortParam === "mileage-asc"
      ? sortParam
      : "newest";

  useEffect(() => {
    let cancelled = false;

    async function loadMakes() {
      try {
        const result = await vehicleService.getMakes();

        if (!cancelled) {
          setMakes(result);
        }
      } catch (error) {
        console.error("Failed to load vehicle makes:", error);

        if (!cancelled) {
          setMakes([]);
        }
      }
    }

    loadMakes();

    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    let cancelled = false;

    async function loadModels() {
      try {
        const result = await vehicleService.getModels(
          filters.make || undefined
        );

        if (!cancelled) {
          setModels(result);
        }
      } catch (error) {
        console.error("Failed to load vehicle models:", error);

        if (!cancelled) {
          setModels([]);
        }
      }
    }

    loadModels();

    return () => {
      cancelled = true;
    };
  }, [filters.make]);

  const filtered = useMemo(() => {
    let list = [...vehicles];

    if (filters.make) {
      list = list.filter((vehicle) => vehicle.make === filters.make);
    }

    if (filters.model) {
      list = list.filter((vehicle) => vehicle.model === filters.model);
    }

    if (filters.year) {
      list = list.filter(
        (vehicle) => String(vehicle.year) === filters.year
      );
    }

    if (filters.bodyType) {
      list = list.filter(
        (vehicle) => vehicle.bodyType === filters.bodyType
      );
    }

    if (filters.fuel) {
      list = list.filter(
        (vehicle) => vehicle.fuel === filters.fuel
      );
    }

    if (filters.transmission) {
      list = list.filter(
        (vehicle) =>
          vehicle.transmission === filters.transmission
      );
    }

    if (filters.status) {
      list = list.filter(
        (vehicle) => vehicle.status === filters.status
      );
    }

    if (filters.minPrice) {
      list = list.filter(
        (vehicle) =>
          vehicle.price >= Number(filters.minPrice)
      );
    }

    if (filters.maxPrice) {
      list = list.filter(
        (vehicle) =>
          vehicle.price <= Number(filters.maxPrice)
      );
    }

    switch (sort) {
      case "price-asc":
        list.sort((a, b) => a.price - b.price);
        break;

      case "price-desc":
        list.sort((a, b) => b.price - a.price);
        break;

      case "year-desc":
        list.sort((a, b) => b.year - a.year);
        break;

      case "mileage-asc":
        list.sort((a, b) => a.mileage - b.mileage);
        break;

      case "newest":
      default:
        list.sort(
          (a, b) =>
            new Date(b.createdAt).getTime() -
            new Date(a.createdAt).getTime()
        );
        break;
    }

    return list;
  }, [
    vehicles,
    filters.make,
    filters.model,
    filters.minPrice,
    filters.maxPrice,
    filters.year,
    filters.bodyType,
    filters.fuel,
    filters.transmission,
    filters.status,
    sort,
  ]);

  const activeFilterCount =
    Object.values(filters).filter(Boolean).length;

  function update(key: string, value: string) {
    const next = new URLSearchParams(params);

    if (value) {
      next.set(key, value);
    } else {
      next.delete(key);
    }

    if (key === "make") {
      next.delete("model");
    }

    setParams(next, { replace: true });
  }

  function clearAll() {
    setParams(new URLSearchParams(), { replace: true });
  }

  const jsonLd = [
    websiteJsonLd(),
    breadcrumbJsonLd([
      { name: "Home", path: "/" },
      { name: "Vehicles", path: "/vehicles" },
    ]),
  ];

  return (
    <>
      <Seo
        title="Cars for Sale in Uyo, Akwa Ibom | Fidelity Motors"
        description="Browse cars and vehicles for sale in Uyo, Akwa Ibom through Fidelity Motors Limited. Filter by make, price, year, body type, fuel and transmission."
        path="/vehicles"
        jsonLd={jsonLd}
      />

      <div className="bg-navy-950 text-white py-10 lg:py-14">
        <div className="container-page">
          <div className="text-navy-300 mb-4">
            <BreadcrumbsDark
              items={[
                { name: "Home", path: "/" },
                { name: "Vehicles" },
              ]}
            />
          </div>

          <h1 className="text-2xl sm:text-3xl lg:text-4xl font-bold text-white text-balance">
            Cars &amp; Vehicles for Sale in Uyo
          </h1>

          <p className="mt-3 text-navy-200 max-w-2xl">
            Explore vehicles available through Fidelity Motors
            Limited in Uyo, Akwa Ibom.
          </p>
        </div>
      </div>

      <div className="container-page py-8 lg:py-12">
        <div className="grid lg:grid-cols-[280px_1fr] gap-8">
          <aside className="lg:sticky lg:top-24 lg:self-start">
            <div className="flex items-center justify-between lg:hidden mb-3">
              <button
                type="button"
                onClick={() =>
                  setFiltersOpen((value) => !value)
                }
                className="btn-secondary px-4 py-2.5 text-sm"
                aria-expanded={filtersOpen}
              >
                {filtersOpen ? "Hide filters" : "Show filters"}

                {activeFilterCount > 0 && (
                  <span className="ml-1.5 badge bg-brand-100 text-brand-700">
                    {activeFilterCount}
                  </span>
                )}
              </button>
            </div>

            <div
              className={`${
                filtersOpen ? "block" : "hidden"
              } lg:block`}
            >
              <div className="card p-5">
                <div className="flex items-center justify-between mb-4">
                  <h2 className="font-semibold text-navy-950">
                    Filters
                  </h2>

                  {activeFilterCount > 0 && (
                    <button
                      type="button"
                      onClick={clearAll}
                      className="text-sm text-brand-700 hover:text-brand-800 font-medium"
                    >
                      Clear filters
                    </button>
                  )}
                </div>

                <div className="space-y-4">
                  <FilterSelect
                    label="Make"
                    value={filters.make}
                    onChange={(value) =>
                      update("make", value)
                    }
                    options={makes}
                  />

                  <FilterSelect
                    label="Model"
                    value={filters.model}
                    onChange={(value) =>
                      update("model", value)
                    }
                    options={models}
                    disabled={models.length === 0}
                  />

                  <div className="grid grid-cols-2 gap-3">
                    <FilterNumber
                      label="Min price"
                      value={filters.minPrice}
                      onChange={(value) =>
                        update("minPrice", value)
                      }
                    />

                    <FilterNumber
                      label="Max price"
                      value={filters.maxPrice}
                      onChange={(value) =>
                        update("maxPrice", value)
                      }
                    />
                  </div>

                  <FilterNumber
                    label="Year"
                    value={filters.year}
                    onChange={(value) =>
                      update("year", value)
                    }
                  />

                  <FilterSelect
                    label="Body type"
                    value={filters.bodyType}
                    onChange={(value) =>
                      update("bodyType", value)
                    }
                    options={BODY_TYPES}
                  />

                  <FilterSelect
                    label="Fuel"
                    value={filters.fuel}
                    onChange={(value) =>
                      update("fuel", value)
                    }
                    options={FUELS}
                  />

                  <FilterSelect
                    label="Transmission"
                    value={filters.transmission}
                    onChange={(value) =>
                      update("transmission", value)
                    }
                    options={TRANSMISSIONS}
                  />

                  <FilterSelect
                    label="Status"
                    value={filters.status}
                    onChange={(value) =>
                      update("status", value)
                    }
                    options={STATUSES.map(
                      (status) =>
                        status.charAt(0).toUpperCase() +
                        status.slice(1)
                    )}
                    rawOptions={STATUSES}
                  />
                </div>
              </div>
            </div>
          </aside>

          <div>
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-6">
              <p className="text-sm text-navy-600">
                Showing{" "}
                <span className="font-semibold text-navy-950">
                  {filtered.length}
                </span>{" "}
                of {vehicles.length} vehicles
              </p>

              <div className="flex items-center gap-2">
                <label
                  htmlFor="sort"
                  className="text-sm text-navy-500"
                >
                  Sort by:
                </label>

                <select
                  id="sort"
                  value={sort}
                  onChange={(event) =>
                    update("sort", event.target.value)
                  }
                  className="input w-auto py-2 text-sm"
                >
                  {SORT_OPTIONS.map((option) => (
                    <option
                      key={option.value}
                      value={option.value}
                    >
                      {option.label}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {filtered.length === 0 ? (
              <div className="card p-10 text-center">
                <p className="text-navy-700 font-medium">
                  No vehicles match your filters.
                </p>

                <p className="text-sm text-navy-500 mt-1">
                  Try adjusting or clearing your filters.
                </p>

                <button
                  type="button"
                  onClick={clearAll}
                  className="btn-secondary mt-4"
                >
                  Clear filters
                </button>
              </div>
            ) : (
              <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
                {filtered.map((vehicle) => (
                  <VehicleCard
                    key={vehicle.id}
                    vehicle={vehicle}
                  />
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </>
  );
}

function FilterSelect({
  label,
  value,
  onChange,
  options,
  rawOptions,
  disabled,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  options: string[];
  rawOptions?: string[];
  disabled?: boolean;
}) {
  return (
    <div>
      <label className="label">{label}</label>

      <select
        value={value}
        onChange={(event) =>
          onChange(event.target.value)
        }
        className="input"
        disabled={disabled}
      >
        <option value="">Any</option>

        {options.map((option, index) => (
          <option
            key={option}
            value={
              rawOptions
                ? rawOptions[index]
                : option
            }
          >
            {option}
          </option>
        ))}
      </select>
    </div>
  );
}

function FilterNumber({
  label,
  value,
  onChange,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
}) {
  return (
    <div>
      <label className="label">{label}</label>

      <input
        type="number"
        value={value}
        onChange={(event) =>
          onChange(event.target.value)
        }
        placeholder="—"
        className="input"
        min="0"
      />
    </div>
  );
}

function BreadcrumbsDark({
  items,
}: {
  items: {
    name: string;
    path?: string;
  }[];
}) {
  return (
    <nav aria-label="Breadcrumb" className="text-sm">
      <ol className="flex flex-wrap items-center gap-1.5 text-navy-400">
        {items.map((item, index) => {
          const isLast = index === items.length - 1;

          return (
            <li
              key={item.name}
              className="flex items-center gap-1.5"
            >
              {item.path && !isLast ? (
                <Link
                  to={item.path}
                  className="hover:text-white transition-colors"
                >
                  {item.name}
                </Link>
              ) : (
                <span
                  aria-current="page"
                  className="text-white font-medium"
                >
                  {item.name}
                </span>
              )}

              {!isLast && (
                <span
                  aria-hidden="true"
                  className="text-navy-600"
                >
                  /
                </span>
              )}
            </li>
          );
        })}
      </ol>
    </nav>
  );
}