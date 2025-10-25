import React, { useState } from "react";
import { ImagePreviewModal } from "./ui/image-preview-modal";

interface GalleryImage {
  _id: string;
  url: string;
  title: string;
  description: string;
  category: string;
  order: number;
  createdAt: string;
}

interface GallerySectionProps {
  images: GalleryImage[];
}

export function GallerySection({ images }: GallerySectionProps) {
  const [selectedImageIndex, setSelectedImageIndex] = useState<number>(-1);

  if (images.length === 0) {
    return null;
  }

  return (
    <section id="gallery" className="py-20 bg-gray-50">
      <div className="container mx-auto px-4">
        <div className="text-center mb-12">
          <h2 className="text-4xl text-blue-900 mb-4">Our Work</h2>
          <p className="text-xl text-gray-600">
            Browse through our completed projects and installations
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {images.map((image, index) => (
            <div
              key={image._id}
              className="group relative overflow-hidden rounded-lg shadow-md hover:shadow-xl transition-shadow cursor-pointer"
              onClick={() => setSelectedImageIndex(index)}
            >
              <img
                src={image.url}
                alt={image.title || `Gallery ${index + 1}`}
                className="w-full h-64 object-cover transition-transform duration-300 group-hover:scale-105"
              />
              <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/80 to-transparent p-4">
                {image.title && (
                  <h3 className="text-white font-semibold mb-1">
                    {image.title}
                  </h3>
                )}
                {image.description && (
                  <p className="text-white/90 text-sm line-clamp-2">
                    {image.description}
                  </p>
                )}
                {image.category && (
                  <span className="inline-block mt-2 px-2 py-1 bg-blue-500/30 text-white text-xs rounded">
                    {image.category}
                  </span>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>

      <ImagePreviewModal
        isOpen={selectedImageIndex !== -1}
        onClose={() => setSelectedImageIndex(-1)}
        images={images}
        currentIndex={selectedImageIndex}
        onPrevious={() =>
          setSelectedImageIndex((prev) => Math.max(0, prev - 1))
        }
        onNext={() =>
          setSelectedImageIndex((prev) => Math.min(images.length - 1, prev + 1))
        }
      />
    </section>
  );
}
