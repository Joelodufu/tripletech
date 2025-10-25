import React from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "./dialog";
import { ChevronLeft, ChevronRight, X } from "lucide-react";
import { Button } from "./button";

interface ImagePreviewModalProps {
  isOpen: boolean;
  onClose: () => void;
  images: Array<{
    url: string;
    title?: string;
    description?: string;
  }>;
  currentIndex: number;
  onPrevious: () => void;
  onNext: () => void;
}

export function ImagePreviewModal({
  isOpen,
  onClose,
  images,
  currentIndex,
  onPrevious,
  onNext
}: ImagePreviewModalProps) {
  if (!images[currentIndex]) return null;

  const image = images[currentIndex];

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-4xl w-full bg-white p-0 overflow-hidden">
        <DialogHeader className="absolute top-2 right-2 z-50">
          <Button
            variant="ghost"
            size="icon"
            className="rounded-full bg-white/80 hover:bg-white"
            onClick={onClose}
          >
            <X className="h-4 w-4" />
          </Button>
        </DialogHeader>

        <div className="relative aspect-[16/9] bg-black">
          <img
            src={image.url}
            alt={image.title || "Image"}
            className="w-full h-full object-contain"
          />

          <div className="absolute inset-0 flex items-center justify-between p-4">
            <Button
              variant="ghost"
              size="icon"
              className="rounded-full bg-white/80 hover:bg-white"
              onClick={onPrevious}
              disabled={currentIndex === 0}
            >
              <ChevronLeft className="h-4 w-4" />
            </Button>
            <Button
              variant="ghost"
              size="icon"
              className="rounded-full bg-white/80 hover:bg-white"
              onClick={onNext}
              disabled={currentIndex === images.length - 1}
            >
              <ChevronRight className="h-4 w-4" />
            </Button>
          </div>
        </div>

        {(image.title || image.description) && (
          <div className="p-6">
            {image.title && (
              <DialogTitle className="text-xl mb-2">{image.title}</DialogTitle>
            )}
            {image.description && (
              <p className="text-gray-600">{image.description}</p>
            )}
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}
