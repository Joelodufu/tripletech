import { Shield, Award, Users } from 'lucide-react';

export function AboutSection() {
  return (
    <section id="about" className="py-20 bg-gray-50">
      <div className="container mx-auto px-4">
        <div className="text-center mb-12">
          <h2 className="text-4xl text-blue-900 mb-4">About Tr3ple-Tech</h2>
          <p className="text-xl text-gray-600 max-w-3xl mx-auto">
            Leading provider of certified electrical and solar solutions for homes and businesses
          </p>
        </div>

        <div className="grid md:grid-cols-3 gap-8 mb-12">
          <div className="bg-white p-8 rounded-lg shadow-md text-center">
            <div className="w-16 h-16 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <Shield className="w-8 h-8 text-blue-900" />
            </div>
            <h3 className="text-xl text-blue-900 mb-2">Certified Professionals</h3>
            <p className="text-gray-600">
              Our team consists of fully certified and experienced electrical engineers and technicians
            </p>
          </div>

          <div className="bg-white p-8 rounded-lg shadow-md text-center">
            <div className="w-16 h-16 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <Award className="w-8 h-8 text-blue-900" />
            </div>
            <h3 className="text-xl text-blue-900 mb-2">Quality Service</h3>
            <p className="text-gray-600">
              We deliver top-quality electrical and solar solutions that exceed industry standards
            </p>
          </div>

          <div className="bg-white p-8 rounded-lg shadow-md text-center">
            <div className="w-16 h-16 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <Users className="w-8 h-8 text-blue-900" />
            </div>
            <h3 className="text-xl text-blue-900 mb-2">Customer Focused</h3>
            <p className="text-gray-600">
              Your satisfaction is our priority, with tailored solutions for every project
            </p>
          </div>
        </div>

        <div className="bg-white p-8 rounded-lg shadow-md">
          <h3 className="text-2xl text-blue-900 mb-4">Our Mission</h3>
          <p className="text-gray-700 mb-4">
            At Tr3ple-Tech Global Ventures, we are committed to providing reliable, efficient, and 
            sustainable electrical and solar solutions. With years of experience in the industry, 
            we have built a reputation for excellence in both residential and commercial projects.
          </p>
          <p className="text-gray-700">
            Our team of certified professionals works diligently to ensure every project is completed 
            to the highest standards, using cutting-edge technology and best practices to deliver 
            results that stand the test of time.
          </p>
        </div>
      </div>
    </section>
  );
}
