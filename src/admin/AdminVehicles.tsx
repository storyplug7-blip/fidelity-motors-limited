import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { usePreviewStore } from "../hooks/usePreviewStore";
import { vehicleService } from "../services/vehicleService";
import { formatPrice, statusClass, statusLabel } from "../utils/format";
import type { VehicleStatus } from "../types";

export default function AdminVehicles() {
  const { vehicles } = usePreviewStore();
  const [query, setQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("");
  const [makeFilter, setMakeFilter] = useState<string>("");

  // Get makes directly from the vehicles already loaded in the page.
  // This avoids calling the async Supabase service during rendering.
  const makes = useMemo(
    () => Array.from(new Set(vehicles.map((v) => v.make))).sort(),
    [vehicles]
  );

  const filtered = useMemo(() => {
    let list = [...vehicles];

    if (query) {
      const q = query.toLowerCase();

      list = list.filter((v) =>
        `${v.year} ${v.make} ${v.model} ${v.bodyType} ${v.location}`
          .toLowerCase()
          .includes(q)
      );
    }

    if (statusFilter) {
      list = list.filter((v) => v.status === statusFilter);
    }

    if (makeFilter) {
      list = list.filter((v) => v.make === makeFilter);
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
      alert("Vehicle deleted successfully.");
      window.location.reload();
    } catch (error) {
      console.error(error);
      alert("Could not delete the vehicle.");
    }
  }

  async function handleDuplicate(id: string) {
    try {
      const copy = await vehicleService.duplicate(id);

      if (copy) {
        alert(
          `Duplicated as "${copy.year} ${copy.make} ${copy.model}".`
        );
        window.location.reload();
      }
    } catch (error) {
      console.error(error);
      alert("Could not duplicate the vehicle.");
    }
  }

  async function handleStatus(
    id: string,
    status: VehicleStatus
  ) {
    try {
      await vehicleService.setStatus(id, status);
      window.location.reload();
    } catch (error) {
      console.error(error);
      alert("Could not update the vehicle status.");
    }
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

        <Link
          to="/admin/vehicles/new"
          className="btn-primary self-start sm:self-auto"
        >
          + Add vehicle
        </Link>
      </div>

      <div className="card p-4 flex flex-col sm:flex-row gap-3">
        <input
          type="search"
          placeholder="Search make, model, body type, location…"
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
                {filtered.map((v) => (
                  <tr
                    key={v.id}
                    className="hover:bg-navy-50/50"
                  >
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-3">
                        <div className="h-10 w-14 rounded bg-navy-100 overflow-hidden flex-shrink-0">
                          {v.images[0] && (
                            <img
                              src={v.images[0].url}
                              alt=""
                              className="h-full w-full object-cover"
                            />
                          )}
                        </div>

                        <div className="min-w-0">
                          <p className="font-medium text-navy-950 truncate">
                            {v.year} {v.make} {v.model}
                          </p>

                          <p className="text-xs text-navy-500">
                            {v.bodyType} ·{" "}
                            {v.mileage.toLocaleString()} km
                          </p>
                        </div>
                      </div>
                    </td>

                    <td className="px-4 py-3 text-navy-800 font-medium">
                      {formatPrice(v.price, v.currency)}
                    </td>

                    <td className="px-4 py-3">
                      <select
                        value={v.status}
                        onChange={(e) =>
                          handleStatus(
                            v.id,
                            e.target.value as VehicleStatus
                          )
                        }
                        className={`input py-1 text-xs ${statusClass(
                          v.status
                        )}`}
                        aria-label={`Status for ${v.make} ${v.model}`}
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
                        v.updatedAt
                      ).toLocaleDateString()}
                    </td>

                    <td className="px-4 py-3 text-right whitespace-nowrap">
                      <Link
                        to={`/admin/vehicles/${v.id}/edit`}
                        className="text-xs font-medium text-brand-700 hover:text-brand-800 mr-3"
                      >
                        Edit
                      </Link>

                      <button
                        onClick={() => handleDuplicate(v.id)}
                        className="text-xs font-medium text-navy-600 hover:text-navy-900 mr-3"
                      >
                        Duplicate
                      </button>

                      <button
                        onClick={() =>
                          handleDelete(
                            v.id,
                            `${v.year} ${v.make} ${v.model}`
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
            {filtered.map((v) => (
              <div key={v.id} className="card p-4">
                <div className="flex gap-3">
                  <div className="h-16 w-24 rounded bg-navy-100 overflow-hidden flex-shrink-0">
                    {v.images[0] && (
                      <img
                        src={v.images[0].url}
                        alt=""
                        className="h-full w-full object-cover"
                      />
                    )}
                  </div>

                  <div className="min-w-0 flex-1">
                    <p className="font-medium text-navy-950">
                      {v.year} {v.make} {v.model}
                    </p>

                    <p className="text-xs text-navy-500">
                      {v.bodyType} ·{" "}
                      {formatPrice(v.price, v.currency)}
                    </p>

                    <div className="mt-1.5">
                      <span className={statusClass(v.status)}>
                        {statusLabel(v.status)}
                      </span>
                    </div>
                  </div>
                </div>

                <div className="mt-3 flex items-center gap-2 flex-wrap">
                  <select
                    value={v.status}
                    onChange={(e) =>
                      handleStatus(
                        v.id,
                        e.target.value as VehicleStatus
                      )
                    }
                    className="input py-1 text-xs flex-1 min-w-[120px]"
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
                    to={`/admin/vehicles/${v.id}/edit`}
                    className="btn-secondary px-3 py-1.5 text-xs"
                  >
                    Edit
                  </Link>

                  <button
                    onClick={() => handleDuplicate(v.id)}
                    className="btn-secondary px-3 py-1.5 text-xs"
                  >
                    Copy
                  </button>

                  <button
                    onClick={() =>
                      handleDelete(
                        v.id,
                        `${v.year} ${v.make} ${v.model}`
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