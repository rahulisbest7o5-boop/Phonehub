"use client";

import { useEffect, useRef, useState } from "react";

export default function ImageUpload() {
  const inputRef = useRef<HTMLInputElement>(null);

  const [preview, setPreview] = useState("");
  const [fileName, setFileName] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    return () => {
      if (preview) URL.revokeObjectURL(preview);
    };
  }, [preview]);

  function removeImage() {
    setPreview("");
    setFileName("");
    setError("");

    if (inputRef.current) {
      inputRef.current.value = "";
    }
  }

  function handleImage(event: React.ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];

    if (!file) return;

    const allowedTypes = ["image/png", "image/jpeg", "image/webp"];

    if (!allowedTypes.includes(file.type)) {
      removeImage();
      setError("Please select a PNG, JPG or WEBP image.");
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      removeImage();
      setError("Image must be smaller than 5 MB.");
      return;
    }

    setError("");
    setFileName(file.name);
    setPreview(URL.createObjectURL(file));
  }

  return (
    <div className="space-y-3">
      <label className="font-medium text-slate-900">
        Product Image (Optional)
      </label>

      <div className="rounded-xl border-2 border-dashed border-slate-300 bg-slate-50 p-8 text-center">
        {preview ? (
          <div className="space-y-4">
            <img
              src={preview}
              alt="Product preview"
              className="mx-auto h-48 object-contain"
            />

            <p className="text-sm text-slate-600">{fileName}</p>

            <button
              type="button"
              onClick={removeImage}
              className="rounded-lg bg-red-100 px-4 py-2 text-red-700 hover:bg-red-200"
            >
              Remove Image
            </button>
          </div>
        ) : (
          <div className="space-y-3">
            <div className="text-4xl">📁</div>

            <h3 className="font-semibold text-slate-900">
              Upload Product Image
            </h3>

            <p className="text-sm text-slate-500">
              Select an image from your computer.
            </p>

            <button
              type="button"
              onClick={() => inputRef.current?.click()}
              className="rounded-lg bg-blue-600 px-5 py-3 font-medium text-white hover:bg-blue-700"
            >
              Choose Image
            </button>

            <p className="text-xs text-slate-500">
              PNG, JPG, WEBP · Maximum 5 MB
            </p>
          </div>
        )}

        <input
          ref={inputRef}
          type="file"
          name="image"
          accept="image/png,image/jpeg,image/webp"
          onChange={handleImage}
          className="hidden"
        />
      </div>

      {error && <p className="text-sm text-red-600">{error}</p>}

      <p className="text-xs text-slate-500">
        You can add a phone without uploading an image.
      </p>
    </div>
  );
}
