import { useState, useEffect } from 'react';
import { ChevronLeft, ChevronRight, Quote, Star, Sparkles } from 'lucide-react';

interface Testimonial {
  id: number;
  name: string;
  childName: string;
  camp: string;
  content: string;
  avatar: string;
  rating: number;
}

const testimonials: Testimonial[] = [
  {
    id: 1,
    name: "Sarah Johnson",
    childName: "Emma",
    camp: "Summer Sports Camp",
    content: "My daughter Emma has completely transformed since joining the summer camp. Her swimming skills have improved dramatically, and she's made so many new friends. The regular updates and photos have made me feel connected to her experience even when I'm not there.",
    avatar: "https://images.pexels.com/photos/774909/pexels-photo-774909.jpeg?auto=compress&cs=tinysrgb&w=1260&h=750&dpr=1",
    rating: 5
  },
  {
    id: 2,
    name: "Michael Chen",
    childName: "Liam",
    camp: "Academic Excellence",
    content: "The academic camp has been perfect for Liam. He was struggling with mathematics, but the personalized approach and engaging activities have sparked his interest. The counselors are attentive and truly care about each child's progress.",
    avatar: "https://images.pexels.com/photos/220453/pexels-photo-220453.jpeg?auto=compress&cs=tinysrgb&w=1260&h=750&dpr=1",
    rating: 5
  },
  {
    id: 3,
    name: "Priya Sharma",
    childName: "Aryan",
    camp: "Arts and Performance",
    content: "I was amazed to see my son perform with such confidence during the camp showcase. The arts program has helped him discover talents we didn't know he had. The media gallery allowed my family overseas to see his performances too!",
    avatar: "https://images.pexels.com/photos/3763188/pexels-photo-3763188.jpeg?auto=compress&cs=tinysrgb&w=1260&h=750&dpr=1",
    rating: 5
  },
  {
    id: 4,
    name: "David Wilson",
    childName: "Sophia",
    camp: "Summer Sports Camp",
    content: "The camp's focus on both athletic skills and teamwork has been fantastic for Sophia. The coaches are professional yet approachable, and the variety of activities keeps her excited every day. The wellness reports help us understand how she's doing emotionally too.",
    avatar: "https://images.pexels.com/photos/1681010/pexels-photo-1681010.jpeg?auto=compress&cs=tinysrgb&w=1260&h=750&dpr=1",
    rating: 4
  },
];

const TestimonialCarousel = () => {
  const [current, setCurrent] = useState(0);
  const [transitioning, setTransitioning] = useState(false);
  
  const nextTestimonial = () => {
    if (!transitioning) {
      setTransitioning(true);
      setCurrent((prev) => (prev === testimonials.length - 1 ? 0 : prev + 1));
      setTimeout(() => setTransitioning(false), 500);
    }
  };
  
  const prevTestimonial = () => {
    if (!transitioning) {
      setTransitioning(true);
      setCurrent((prev) => (prev === 0 ? testimonials.length - 1 : prev - 1));
      setTimeout(() => setTransitioning(false), 500);
    }
  };
  
  // Auto-advance every 8 seconds
  useEffect(() => {
    const timer = setInterval(() => {
      nextTestimonial();
    }, 8000);
    
    return () => clearInterval(timer);
  }, [transitioning]);
  
  return (
    <div className="bg-gradient-to-br from-white to-blue-50 rounded-xl shadow-md p-6 md:p-10 relative overflow-hidden border border-blue-100 transform transition-all duration-300 hover:shadow-lg">
      {/* Decorative elements */}
      <div className="absolute top-0 right-0 opacity-5 pointer-events-none">
        <Quote size={200} />
      </div>
      <div className="absolute -bottom-16 -left-16 w-32 h-32 bg-burgundy opacity-5 rounded-full"></div>
      <div className="absolute top-20 left-10 w-6 h-6 bg-yellow-300 opacity-20 rounded-full"></div>
      <div className="absolute bottom-20 right-10 w-8 h-8 bg-blue-300 opacity-20 rounded-full"></div>
      
      <div className="relative z-10">
        <div className="max-w-3xl mx-auto">
          <div className="relative overflow-hidden min-h-[300px]">
            {testimonials.map((testimonial, index) => (
              <div 
                key={testimonial.id}
                className={`absolute w-full transition-all duration-500 ease-in-out ${
                  index === current 
                    ? 'opacity-100 translate-x-0' 
                    : index < current 
                      ? 'opacity-0 -translate-x-full'
                      : 'opacity-0 translate-x-full'
                }`}
              >
                <div className="text-center">
                  <div className="mb-6">
                    <div className="w-24 h-24 rounded-full mx-auto overflow-hidden border-4 border-white shadow-md relative">
                      <img 
                        src={testimonial.avatar} 
                        alt={testimonial.name} 
                        className="w-full h-full object-cover"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-navy/20 to-transparent"></div>
                    </div>
                    
                    {/* Star rating */}
                    <div className="mt-3 flex justify-center">
                      {[...Array(5)].map((_, i) => (
                        <Star
                          key={i}
                          size={18}
                          fill={i < testimonial.rating ? "#FFB800" : "none"}
                          stroke={i < testimonial.rating ? "#FFB800" : "#D1D5DB"}
                          className="mx-0.5"
                        />
                      ))}
                    </div>
                  </div>
                  
                  <div className="mb-6 flex justify-center">
                    <div className="bg-navy/10 p-2 rounded-full">
                      <Quote size={28} className="text-navy" />
                    </div>
                  </div>
                  
                  <blockquote className="text-lg md:text-xl italic text-gray-700 mb-6 leading-relaxed">
                    "{testimonial.content}"
                  </blockquote>
                  
                  <div className="bg-white/60 py-2 px-4 rounded-lg shadow-sm backdrop-blur-sm inline-block">
                    <p className="font-bold text-gray-800">{testimonial.name}</p>
                    <div className="flex items-center justify-center mt-1">
                      <Sparkles size={14} className="text-amber-500 mr-1" />
                      <p className="text-sm text-gray-600">
                        Parent of {testimonial.childName}, {testimonial.camp}
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
          
          {/* Navigation controls */}
          <div className="flex justify-center mt-8">
            {testimonials.map((_, index) => (
              <button
                key={index}
                onClick={() => {
                  if (!transitioning) {
                    setTransitioning(true);
                    setCurrent(index);
                    setTimeout(() => setTransitioning(false), 500);
                  }
                }}
                className={`w-3 h-3 mx-1 rounded-full transition-all duration-300 ${
                  current === index 
                    ? 'bg-navy scale-125 w-6' 
                    : 'bg-gray-300 hover:bg-gray-400'
                }`}
                aria-label={`Go to testimonial ${index + 1}`}
              />
            ))}
          </div>
        </div>
      </div>
      
      {/* Prev/Next buttons */}
      <button
        className="absolute left-4 top-1/2 transform -translate-y-1/2 p-2 bg-white/90 rounded-full shadow-md hover:bg-white transition-colors z-20 hover:scale-110 hover:shadow-lg transition-all duration-300"
        onClick={prevTestimonial}
        aria-label="Previous testimonial"
      >
        <ChevronLeft size={24} className="text-navy" />
      </button>
      
      <button
        className="absolute right-4 top-1/2 transform -translate-y-1/2 p-2 bg-white/90 rounded-full shadow-md hover:bg-white transition-colors z-20 hover:scale-110 hover:shadow-lg transition-all duration-300"
        onClick={nextTestimonial}
        aria-label="Next testimonial"
      >
        <ChevronRight size={24} className="text-navy" />
      </button>
    </div>
  );
};

export default TestimonialCarousel;