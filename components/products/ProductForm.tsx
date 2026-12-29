"use client";

import React, { useState } from "react";
import { Button, Card, Field, FileBox, formValues, Photo } from "@/components/ui/kit";
import { api, toForm, useAction, useApi } from "@/lib/api";
import { CATEGORIES, categoryLabel, fileUrl } from "@/lib/format";
import { cn } from "@/lib/utils";
import type { PioneerRow, ProductDetail } from "@/types/api";

const lines = (text: string) =>
  text
    .split("\n")
    .map((line) => line.trim())
    .filter(Boolean);
const LIMBS = [
  ["Upper Limb", ["hand", "elbow", "arm"]],
  ["Lower Limb", ["knee", "foot", "leg"]],
] as const;

// creates a product, or edits `product`
export function ProductForm({
  product,
  onDone,
  onCancel,
  children,
}: {
  product?: ProductDetail;
  onDone: (id: string) => void;
  onCancel: () => void;
  children?: React.ReactNode;
}) {
  const { data: pioneers } = useApi<PioneerRow[]>(
    "/admin/pioneer?status=active&limit=100&sortBy=name&sortOrder=asc",
  );
  const { busy, run } = useAction();
  const [category, setCategory] = useState(product?.category ?? CATEGORIES[0]);
  const [images, setImages] = useState<File[]>([]);
  const [video, setVideo] = useState<File[]>([]);

  const current = product?.pioneer;
  const choices = [
    ["", "No Pioneer"] as const,
    // the present one may be past the first hundred
    ...(current && !pioneers?.some((p) => p._id === current._id)
      ? [[current._id, current.name] as const]
      : []),
    ...(pioneers ?? []).map((p) => [p._id, p.name] as const),
  ];

  const submit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const values = formValues(e.currentTarget);
    const body = toForm(
      {
        name: values.name,
        category,
        description: values.description,
        specs: lines(values.specs),
        variants: lines(values.variants),
        ...(values.pioneer && { pioneer: values.pioneer }),
        ...(values.manufacturerName && { manufacturerName: values.manufacturerName }),
        ...(values.specSheetUrl && { specSheetUrl: values.specSheetUrl }),
        ...(values.status && { status: values.status }),
      },
      { images, postVideo: video },
    );
    let id = product?._id ?? "";
    const saved = await run(
      async () => {
        const result = product
          ? await api.patch<{ _id: string }>(`/admin/product/${product._id}`, body)
          : await api.post<{ _id: string }>("/admin/product", body);
        id = result.data._id;
      },
      product ? "Product saved" : "Product created",
    );
    if (!saved) return;
    setImages([]);
    setVideo([]);
    onDone(id);
  };

  return (
    <form onSubmit={submit} className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
      <div className="lg:col-span-5 space-y-4">
        <Card title="Product Media">
          {!!product?.images.length && (
            <div className="grid grid-cols-3 gap-2">
              {product.images.map((image) => (
                <Photo key={image} src={image} className="w-full aspect-square rounded-lg border border-white/[0.06]" />
              ))}
            </div>
          )}
          <FileBox
            label={product?.images.length ? "Replace all photos (up to 5)" : "Upload product photos (up to 5)"}
            accept="image/jpeg,image/png"
            multiple
            max={5}
            files={images}
            onFiles={setImages}
          />
          {product?.video && (
            <video controls preload="metadata" src={fileUrl(product.video)} className="w-full rounded-lg bg-black max-h-56" />
          )}
          <FileBox
            label={product?.video ? "Replace product video" : "Upload product video"}
            accept="video/mp4,video/quicktime"
            files={video}
            onFiles={setVideo}
          />
        </Card>
        {children}
      </div>

      <Card title={product ? "Edit Product" : "New Product"} className="lg:col-span-7">
        <Field label="Product Name" name="name" required maxLength={120} defaultValue={product?.name} />
        <Field
          key={`${choices.length}`}
          label="Pioneer"
          name="pioneer"
          defaultValue={current?._id ?? ""}
          options={current ? choices.slice(1) : choices}
        />
        <Field
          label="Manufacturer"
          name="manufacturerName"
          maxLength={120}
          hint="Shown when there is no Pioneer"
          defaultValue={product?.manufacturerName}
        />
        <Field label="Product Description" name="description" rows={4} maxLength={2000} defaultValue={product?.description} />
        <div role="radiogroup" aria-label="Product Type" className="grid grid-cols-2 gap-4">
          {LIMBS.map(([limb, types]) => (
            <div key={limb} className="space-y-2">
              <p className="text-xs font-medium text-gray-400">{limb}</p>
              {types.map((type) => (
                <button
                  key={type}
                  type="button"
                  role="radio"
                  aria-checked={category === type}
                  onClick={() => setCategory(type)}
                  className={cn(
                    "w-full py-2.5 px-4 rounded-xl text-xs font-semibold cursor-pointer border",
                    category === type
                      ? "bg-[#252110] border-[#FFC800] text-[#FFC800]"
                      : "bg-[#161820] border-[#232630] text-gray-400 hover:text-gray-200 hover:bg-[#1A1D26]",
                  )}
                >
                  {categoryLabel(type)}
                </button>
              ))}
            </div>
          ))}
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <Field label="Specifications" name="specs" rows={4} hint="One per line" defaultValue={product?.specs.join("\n")} />
          <Field label="Variants" name="variants" rows={4} hint="One per line" defaultValue={product?.variants.join("\n")} />
        </div>
        <Field label="Spec Sheet Link" name="specSheetUrl" type="url" maxLength={500} placeholder="https://" defaultValue={product?.specSheetUrl} />
        {product && ["approved", "inactive"].includes(product.status) && (
          <Field
            label="Status"
            name="status"
            defaultValue={product.status}
            hint="An inactive product is hidden from the app"
            options={[
              ["approved", "Active"],
              ["inactive", "Inactive"],
            ]}
          />
        )}
        <div className="flex items-center gap-3 pt-2">
          <Button onClick={onCancel}>Cancel</Button>
          <Button type="submit" kind="primary" disabled={busy}>
            {busy ? "Saving…" : product ? "Save Changes" : "Create Product"}
          </Button>
        </div>
      </Card>
    </form>
  );
}
