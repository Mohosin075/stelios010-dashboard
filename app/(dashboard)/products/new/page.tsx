"use client";

import React from "react";
import { useRouter } from "next/navigation";
import { ProductForm } from "@/components/products/ProductForm";
import { BackLink } from "@/components/ui/kit";

export default function NewProductPage() {
  const router = useRouter();
  return (
    <div className="w-full space-y-4">
      <BackLink href="/products">Back to Products</BackLink>
      <ProductForm
        onDone={(id) => router.replace(`/products/${id}`)}
        onCancel={() => router.push("/products")}
      />
    </div>
  );
}
