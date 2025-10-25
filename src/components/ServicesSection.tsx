import { Zap, Sun, Camera } from 'lucide-react';

const services = [
  {
    icon: Zap,
    title: 'Professional Wiring',
    description: 'Complete electrical solutions for residential and industrial spaces',
    image: 'https://images.unsplash.com/photo-1601462904263-f2fa0c851cb9?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxlbGVjdHJpY2FsJTIwd2lyaW5nJTIwcHJvZmVzc2lvbmFsfGVufDF8fHx8MTc2MTMxNTUyOXww&ixlib=rb-4.1.0&q=80&w=1080',
    features: [
      'Residential electrical installations',
      'Commercial and industrial wiring',
      'Electrical troubleshooting and repairs',
      'Electrical safety inspections',
      'Circuit breaker installations',
      'Lighting solutions'
    ]
  },
  {
    icon: Sun,
    title: 'Custom Solar Systems',
    description: 'Designed and installed solar power solutions',
    image: 'https://images.unsplash.com/photo-1668097613572-40b7c11c8727?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxzb2xhciUyMHBhbmVscyUyMGluc3RhbGxhdGlvbnxlbnwxfHx8fDE3NjEyNTYwMjl8MA&ixlib=rb-4.1.0&q=80&w=1080',
    features: [
      'Custom solar panel design',
      'Professional installation',
      'Solar inverter setup',
      'Battery storage solutions',
      'Maintenance and monitoring',
      'Energy efficiency consulting'
    ]
  },
  {
    icon: Camera,
    title: 'Advanced Surveillance',
    description: 'Advanced surveillance systems for complete protection',
    image: 'https://images.unsplash.com/photo-1665848383782-1ea74efde68f?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxzZWN1cml0eSUyMGNhbWVyYSUyMHN1cnZlaWxsYW5jZXxlbnwxfHx8fDE3NjEyNTc3MzN8MA&ixlib=rb-4.1.0&q=80&w=1080',
    features: [
      'CCTV camera installation',
      'IP surveillance systems',
      'Remote monitoring setup',
      'Access control systems',
      '24/7 recording solutions',
      'Security system maintenance'
    ]
  }
];

export function ServicesSection() {
  return (
    <section id="services" className="py-20 bg-white">
      <div className="container mx-auto px-4">
        <div className="text-center mb-12">
          <h2 className="text-4xl text-blue-900 mb-4">Our Services</h2>
          <p className="text-xl text-gray-600 max-w-3xl mx-auto">
            Comprehensive electrical and solar solutions tailored to your needs
          </p>
        </div>

        <div className="space-y-12">
          {services.map((service, index) => {
            const Icon = service.icon;
            return (
              <div
                key={index}
                className={`flex flex-col ${
                  index % 2 === 0 ? 'md:flex-row' : 'md:flex-row-reverse'
                } gap-8 items-center bg-gray-50 rounded-lg overflow-hidden shadow-lg`}
              >
                <div className="md:w-1/2">
                  <img
                    src={service.image}
                    alt={service.title}
                    className="w-full h-[400px] object-cover"
                  />
                </div>
                <div className="md:w-1/2 p-8">
                  <div className="flex items-center gap-4 mb-4">
                    <div className="w-12 h-12 bg-blue-900 rounded-full flex items-center justify-center">
                      <Icon className="w-6 h-6 text-red-500" />
                    </div>
                    <h3 className="text-3xl text-blue-900">{service.title}</h3>
                  </div>
                  <p className="text-xl text-gray-700 mb-6">{service.description}</p>
                  <ul className="space-y-2">
                    {service.features.map((feature, idx) => (
                      <li key={idx} className="flex items-start gap-2">
                        <span className="text-red-500 mt-1">✓</span>
                        <span className="text-gray-700">{feature}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}