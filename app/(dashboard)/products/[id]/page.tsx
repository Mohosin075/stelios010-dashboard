"use client";

import React from "react";
import { useParams, useRouter } from "next/navigation";
import { ProductForm } from "@/components/products/ProductForm";
import { BackLink, Badge, Card, Loaded } from "@/components/ui/kit";
import { useApi } from "@/lib/api";
import type { ProductDetail } from "@/types/api";

export default function ProductDetailsPage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const query = useApi<ProductDetail>(`/admin/product/${id}`);
  return (
    <div className="w-full space-y-4">
      <BackLink href="/products">Back to Products</BackLink>
      <Loaded query={query}>
        {(product) => (
          <ProductForm
            product={product}
            // the saved change reloads this page by itself
            onDone={() => undefined}
            onCancel={() => router.push("/products")}
          >
            <Card title="Voice of User Summary">
              {product.reviews.tags.length > 0 && (
                <div className="flex flex-wrap gap-2">
                  {product.reviews.tags.map(({ tag, count }) => (
                    <Badge key={tag} tone="gold">
                      {tag} · {count}
                    </Badge>
                  ))}
                </div>
              )}
              <p className="text-xs text-gray-400">
                {product.reviews.count
                  ? `${product.reviews.average} out of 5 from ${product.reviews.count} review${product.reviews.count === 1 ? "" : "s"}`
                  : "No reviews yet."}
              </p>
              <p className="text-xs text-gray-400">
                {product.activeUsers} member{product.activeUsers === 1 ? " owns" : "s own"} it
              </p>
            </Card>
          </ProductForm>
        )}
      </Loaded>
    </div>
  );
}
