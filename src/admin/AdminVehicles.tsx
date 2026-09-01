import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { vehicleService } from "../services/vehicleService";
import { formatPrice, statusClass, statusLabel } from "../utils/format";
import type { Vehicle, VehicleStatus } from "../types";

export default function AdminVehicles() {
  const [vehicles, setVehicles] = useState<Vehicle[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [query, setQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [makeFilter, setMakeFilter] = useState("");

  async function loadVehicles() {
    try {
      setLoading(true);
      setError("");

      const data = await vehicleService.getAll();
      setVehicles(data);
    } catch (err) {
      console.error("Failed to load vehicles:", err);

      setError(
        err instanceof Error
          ? err.message
          : "Failed to load vehicles."
      );
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    void loadVehicles();
  }, []);

  const makes = useMemo(
    () =>
      Array.from(
        new Set(vehicles.map((vehicle) => vehicle.make))
      ).sort(),
    [vehicles]
  );

  const filtered = useMemo(() => {
    let list = [...vehicles];

    if (query.trim()) {
      const q = query.toLowerCase().trim();

      list = list.filter((vehicle) =>
        `${vehicle.year} ${vehicle.make} ${vehicle.model} ${vehicle.bodyType} ${vehicle.location}`
          .toLowerCase()
          .includes(q)
      );
    }

    if (statusFilter) {
      list = list.filter(
        (vehicle) => vehicle.status === statusFilter
      );
    }

    if (makeFilter) {
      list = list.filter(
        (vehicle) => vehicle.make === makeFilter
      );
    }

    return list.sort(
      (a, b) =>
        new Date(b.createdAt).getTime() -
        new Date(a.createdAt).getTime()
    );
  }, [vehicles, query, statusFilter, makeFilter]);

  async function handleDelete(id: string, name: string) {
    if (!confirm(`Delete "${name}"? This cannot be undone.`)) {
      return;
    }

    try {
      await vehicleService.remove(id);

      setVehicles((current) =>
        current.filter((vehicle) => vehicle.id !== id)
      );
    } catch (err) {
      console.error("Failed to delete vehicle:", err);
      alert("Could not delete the vehicle.");
    }
  }

  async function handleDuplicate(id: string) {
    try {
      const copy = await vehicleService.duplicate(id);

      if (copy) {
        await loadVehicles();
        alert(
          `Duplicated as "${copy.year} ${copy.make} ${copy.model}".`
        );
      }
    } catch (err) {
      console.error("Failed to duplicate vehicle:", err);
      alert("Could not duplicate the vehicle.");
    }
  }

  async function handleStatus(
    id: string,
    status: VehicleStatus
  ) {
    try {
      await vehicleService.setStatus(id, status);

      setVehicles((current) =>
        current.map((vehicle) =>
          vehicle.id === id
            ? {
                ...vehicle,
                status,
                updatedAt: new Date().toISOString(),
              }
            : vehicle
        )
      );
    } catch (err) {
      console.error("Failed to update vehicle status:", err);
      alert("Could not update the vehicle status.");
    }
  }

  if (loading) {
    return (
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-bold text-navy-950">
            Vehicles
          </h1>

          <p className="text-sm text-navy-500 mt-1">
            Loading vehicles from Supabase...
          </p>
        </div>

        <div className="card p-10 text-center">
          <p className="text-sm text-navy-500">
            Loading vehicle inventory...
          </p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-bold text-navy-950">
            Vehicles
          </h1>

          <p className="text-sm text-navy-500 mt-1">
            Unable to load vehicle inventory.
          </p>
        </div>

        <div className="card p-6 border border-rose-200 bg-rose-50">
          <p className="text-sm text-rose-800">
            {error}
          </p>

          <button
            type="button"
            onClick={() => void loadVehicles()}
            className="btn-primary mt-4"
          >
            Try again
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-navy-950">
            Vehicles
          </h1>

          <p className="text-sm text-navy-500 mt-1">
            {vehicles.length} total · {filtered.length} shown
          </p>
        </div>

        <div className="flex gap-2">
          <button
            type="button"
            onClick={() => void loadVehicles()}
            className="btn-secondary"
          >
            Refresh
          </button>

          <Link
            to="/admin/vehicles/new"
            className="btn-primary self-start sm:self-auto"
          >
            + Add vehicle
          </Link>
        </div>
      </div>

      <div className="card p-4 flex flex-col sm:flex-row gap-3">
        <input
          type="search"
          placeholder="Search make, model, body type, location..."
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          className="input flex-1"
        />

        <select
          value={makeFilter}
          onChange={(e) => setMakeFilter(e.target.value)}
          className="input sm:w-44"
        >
          <option value="">All makes</option>

          {makes.map((make) => (
            <option key={make} value={make}>
              {make}
            </option>
          ))}
        </select>

        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="input sm:w-44"
        >
          <option value="">All statuses</option>
          <option value="available">Available</option>
          <option value="reserved">Reserved</option>
          <option value="sold">Sold</option>
        </select>
      </div>

      {filtered.length === 0 ? (
        <div className="card p-10 text-center">
          <p className="text-navy-700 font-medium">
            No vehicles match your search.
          </p>

          <Link
            to="/admin/vehicles/new"
            className="btn-primary mt-4 inline-flex"
          >
            Add a vehicle
          </Link>
        </div>
      ) : (
        <>
          <div className="hidden lg:block card overflow-hidden">
            <table className="w-full text-sm">
              <thead className="bg-navy-50 text-navy-600 text-xs uppercase tracking-wide">
                <tr>
                  <th className="text-left font-medium px-4 py-3">
                    Vehicle
                  </th>

                  <th className="text-left font-medium px-4 py-3">
                    Price
                  </th>

                  <th className="text-left font-medium px-4 py-3">
                    Status
                  </th>

                  <th className="text-left font-medium px-4 py-3">
                    Updated
                  </th>

                  <th className="text-right font-medium px-4 py-3">
                    Actions
                  </th>
                </tr>
              </thead>

              <tbody className="divide-y divide-navy-100">
                {filtered.map((vehicle) => (
                  <tr
                    key={vehicle.id}
                    className="hover:bg-navy-50/50"
                  >
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-3">
                        <div className="h-10 w-14 rounded bg-navy-100 overflow-hidden flex-shrink-0">
                          {vehicle.images[0] && (
                            <img
                              src={vehicle.images[0].url}
                              alt={vehicle.images[0].alt}
                              className="h-full w-full object-cover"
                            />
                          )}
                        </div>

                        <div className="min-w-0">
                          <p className="font-medium text-navy-950 truncate">
                            {vehicle.year} {vehicle.make}{" "}
                            {vehicle.model}
                          </p>

                          <p className="text-xs text-navy-500">
                            {vehicle.bodyType} ·{" "}
                            {vehicle.mileage.toLocaleString()} km
                          </p>
                        </div>
                      </div>
                    </td>

                    <td className="px-4 py-3 text-navy-800 font-medium">
                      {formatPrice(
                        vehicle.price,
                        vehicle.currency
                      )}
                    </td>

                    <td className="px-4 py-3">
                      <select
                        value={vehicle.status}
                        onChange={(e) =>
                          void handleStatus(
                            vehicle.id,
                            e.target.value as VehicleStatus
                          )
                        }
                        className={`input py-1 text-xs ${statusClass(
                          vehicle.status
                        )}`}
                        aria-label={`Status for ${vehicle.make} ${vehicle.model}`}
                      >
                        <option value="available">
                          Available
                        </option>

                        <option value="reserved">
                          Reserved
                        </option>

                        <option value="sold">
                          Sold
                        </option>
                      </select>
                    </td>

                    <td className="px-4 py-3 text-navy-500 text-xs">
                      {new Date(
                        vehicle.updatedAt
                      ).toLocaleDateString()}
                    </td>

                    <td className="px-4 py-3 text-right whitespace-nowrap">
                      <Link
                        to={`/admin/vehicles/${vehicle.id}/edit`}
                        className="text-xs font-medium text-brand-700 hover:text-brand-800 mr-3"
                      >
                        Edit
                      </Link>

                      <button
                        type="button"
                        onClick={() =>
                          void handleDuplicate(vehicle.id)
                        }
                        className="text-xs font-medium text-navy-600 hover:text-navy-900 mr-3"
                      >
                        Duplicate
                      </button>

                      <button
                        type="button"
                        onClick={() =>
                          void handleDelete(
                            vehicle.id,
                            `${vehicle.year} ${vehicle.make} ${vehicle.model}`
                          )
                        }
                        className="text-xs font-medium text-rose-600 hover:text-rose-800"
                      >
                        Delete
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="lg:hidden grid gap-3">
            {filtered.map((vehicle) => (
              <div
                key={vehicle.id}
                className="card p-4"
              >
                <div className="flex gap-3">
                  <div className="h-16 w-24 rounded bg-navy-100 overflow-hidden flex-shrink-0">
                    {vehicle.images[0] && (
                      <img
                        src={vehicle.images[0].url}
                        alt={vehicle.images[0].alt}
                        className="h-full w-full object-cover"
                      />
                    )}
                  </div>

                  <div className="min-w-0 flex-1">
                    <p className="font-medium text-navy-950">
                      {vehicle.year} {vehicle.make}{" "}
                      {vehicle.model}
                    </p>

                    <p className="text-xs text-navy-500">
                      {vehicle.bodyType} ·{" "}
                      {formatPrice(
                        vehicle.price,
                        vehicle.currency
                      )}
                    </p>

                    <div className="mt-1.5">
                      <span
                        className={statusClass(
                          vehicle.status
                        )}
                      >
                        {statusLabel(vehicle.status)}
                      </span>
                    </div>
                  </div>
                </div>

                <div className="mt-3 flex items-center gap-2 flex-wrap">
                  <select
                    value={vehicle.status}
                    onChange={(e) =>
                      void handleStatus(
                        vehicle.id,
                        e.target.value as VehicleStatus
                      )
                    }
                    className="input py-1 text-xs flex-1 min-w-[120px]"
                    aria-label={`Status for ${vehicle.make} ${vehicle.model}`}
                  >
                    <option value="available">
                      Available
                    </option>

                    <option value="reserved">
                      Reserved
                    </option>

                    <option value="sold">
                      Sold
                    </option>
                  </select>

                  <Link
                    to={`/admin/vehicles/${vehicle.id}/edit`}
                    className="btn-secondary px-3 py-1.5 text-xs"
                  >
                    Edit
                  </Link>

                  <button
                    type="button"
                    onClick={() =>
                      void handleDuplicate(vehicle.id)
                    }
                    className="btn-secondary px-3 py-1.5 text-xs"
                  >
                    Copy
                  </button>

                  <button
                    type="button"
                    onClick={() =>
                      void handleDelete(
                        vehicle.id,
                        `${vehicle.year} ${vehicle.make} ${vehicle.model}`
                      )
                    }
                    className="btn px-3 py-1.5 text-xs bg-rose-50 text-rose-700 hover:bg-rose-100"
                  >
                    Delete
                  </button>
                </div>
              </div>
            ))}
          </div>
        </>
      )}
    </div>
  );
}