import React from "react";
import { Card } from "./ui/card";

interface PortfolioItem {
  _id: string;
  title: string;
  description: string;
  images: string[];
  category: string;
  tags: string[];
  url: string;
  order: number;
  createdAt: string;
}

interface PortfolioSectionProps {
  items: PortfolioItem[];
}

export function PortfolioSection({
  items
}: PortfolioSectionProps): ReactElement | null {
  if (items.length === 0) {
    return null;
  }

  return (
    <section id="portfolio" className="py-20 bg-gray-50">
      <div className="container mx-auto px-4">
        <div className="text-center mb-12">
          <h2 className="text-4xl mb-4 text-blue-900">Our Portfolio</h2>
          <p className="text-xl text-gray-600">
            Showcasing our completed projects
          </p>
        </div>

        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
          {items.map((item: PortfolioItem) => (
            <Card
              key={item._id}
              className="overflow-hidden hover:shadow-xl transition-shadow"
            >
              <div className="aspect-video overflow-hidden">
                {item.images && item.images.length > 0 ? (
                  <img
                    src={item.images[0]}
                    alt={item.title}
                    className="w-full h-full object-cover hover:scale-105 transition-transform duration-300"
                  />
                ) : (
                  <div className="w-full h-full bg-gray-200 flex items-center justify-center">
                    <p className="text-gray-400">No image available</p>
                  </div>
                )}
              </div>
              <div className="p-6">
                {item.category && (
                  <div className="inline-block px-3 py-1 bg-red-100 text-red-600 text-sm rounded-full mb-3">
                    {item.category}
                  </div>
                )}
                <h3 className="text-2xl mb-2 text-blue-900">{item.title}</h3>
                {item.description && (
                  <p className="text-gray-600">{item.description}</p>
                )}
              </div>
            </Card>
          ))}
        </div>
      </div>
    </section>
  );
}
