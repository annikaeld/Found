import { useSearchParams } from "react-router";
import { useEffect, useState } from "react";
import { ProductCard } from "../components/ProductCard";
import { Button } from "@/components/ui/button";
import { getProducts } from "../services/productsApi";
import type { Product } from "../types/product";

export function ProductsPage() {
  const [searchParams, setSearchParams] = useSearchParams();

  const [products, setProducts] = useState<Product[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const searchTerm = searchParams.get("search") ?? "";
  const sortBy = searchParams.get("sort") ?? "";

  useEffect(() => {
    const fetchAllProducts = async () => {
      setIsLoading(true);
      setError(null);

      try {
        const productData = await getProducts();
        setProducts(productData);
      } catch (error) {
        if (error instanceof Error) {
          setError(error.message);
        } else {
          setError("Could not fetch products");
        }
      } finally {
        setIsLoading(false);
      }
    };

    fetchAllProducts();
  }, []);

  const updateSearchParams = (key: "search" | "sort", value: string) => {
    const params = new URLSearchParams(searchParams);

    if (value) {
      params.set(key, value);
    } else {
      params.delete(key);
    }

    setSearchParams(params, { replace: true });
  };

  const resetFilters = () => {
    const params = new URLSearchParams(searchParams);

    params.delete("search");
    params.delete("sort");

    setSearchParams(params, { replace: true });
  };

  if (isLoading) {
    return (
      <section className="min-h-screen p-8">
        <p>Loading products...</p>
      </section>
    );
  }

  if (error) {
    return (
      <section className="min-h-screen p-8">
        <p role="alert">{error}</p>
      </section>
    );
  }

  if (products.length === 0) {
    return (
      <section className="min-h-screen p-8">
        <p>No products found</p>
      </section>
    );
  }

  const normalizedSearchTerm = searchTerm.trim().toLowerCase();

  const filteredProducts = products.filter((product) => {
    const titleMatches = product.title
      .toLowerCase()
      .includes(normalizedSearchTerm);

    const tagMatches = product.tags.some((tag) =>
      tag.toLowerCase().includes(normalizedSearchTerm),
    );

    return titleMatches || tagMatches;
  });

  const sortedProducts = [...filteredProducts];

  switch (sortBy) {
    case "price-asc":
      sortedProducts.sort((a, b) => a.discountedPrice - b.discountedPrice);
      break;

    case "price-desc":
      sortedProducts.sort((a, b) => b.discountedPrice - a.discountedPrice);
      break;

    case "rating":
      sortedProducts.sort((a, b) => b.rating - a.rating);
      break;
  }

  const hasActiveFilters = Boolean(searchTerm || sortBy);
  const resultCount = sortedProducts.length;

  return (
    <section className="min-h-screen px-4 py-5 sm:p-8">
      <h1 className="text-3xl font-bold">Shop</h1>

      <div className="mt-6 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div className="w-full max-w-md">
          <label className="mb-2 block font-medium" htmlFor="product-search">
            Search
          </label>

          <input
            className="h-11 w-full rounded-md border bg-card px-3"
            id="product-search"
            type="search"
            value={searchTerm}
            onChange={(event) =>
              updateSearchParams("search", event.target.value)
            }
            placeholder="Name or tag"
          />
        </div>

        <div className="w-full sm:w-56">
          <label className="mb-2 block font-medium" htmlFor="product-sort">
            Sort by
          </label>

          <select
            id="product-sort"
            className="h-11 w-full rounded-md border bg-card px-3"
            value={sortBy}
            onChange={(event) => updateSearchParams("sort", event.target.value)}
          >
            <option value="">Default order</option>
            <option value="price-asc">Price: Low to high</option>
            <option value="price-desc">Price: High to low</option>
            <option value="rating">Highest rated</option>
          </select>
        </div>
      </div>

      <div className="mt-4 flex min-h-10 items-center justify-between gap-4">
        <p className="text-sm text-muted-foreground" role="status">
          {resultCount} {resultCount === 1 ? "item" : "items"}
        </p>

        {hasActiveFilters && resultCount > 0 && (
          <Button
            type="button"
            variant="link"
            onClick={resetFilters}
            className="px-0"
          >
            Reset filters
          </Button>
        )}
      </div>

      {resultCount === 0 ? (
        <div className="py-20 text-center">
          <h2 className="text-xl font-semibold">No results found</h2>

          <p className="mt-3 text-muted-foreground">Try a different keyword.</p>

          <Button type="button" className="mt-6" onClick={resetFilters}>
            Show all items
          </Button>
        </div>
      ) : (
        <div className="mt-4 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {sortedProducts.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      )}
    </section>
  );
}
