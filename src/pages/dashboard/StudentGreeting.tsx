import { useState, useEffect } from 'react';
import { Sun, Cloud, CloudRain, Moon, Smile, Award, Star } from 'lucide-react';
import type { Student } from '../../lib/supabase';

interface StudentGreetingProps {
  student: Student;
}

const StudentGreeting = ({ student }: StudentGreetingProps) => {
  const [timeOfDay, setTimeOfDay] = useState<'morning' | 'afternoon' | 'evening'>('morning');
  const [greeting, setGreeting] = useState('');
  const [emoji, setEmoji] = useState('👋');
  const [fact, setFact] = useState('');
  
  useEffect(() => {
    // Determine time of day
    const hour = new Date().getHours();
    if (hour < 12) {
      setTimeOfDay('morning');
    } else if (hour < 18) {
      setTimeOfDay('afternoon');
    } else {
      setTimeOfDay('evening');
    }
    
    // Set random greeting
    const morningGreetings = [
      "Rise and shine! We are ready for another day of camp adventures?",
      "Good morning! Today is full of exciting activities!",
      "Hello! The day is just beginning with fun activities ahead!"
    ];
    
    const afternoonGreetings = [
      "The day's activities are going well!",
      "Afternoon check-in! See what's happening at camp!",
      "Halfway through the day! Check out today's highlights!"
    ];
    
    const eveningGreetings = [
      "Wrapping up another wonderful day at camp!",
      "Evening update! See what your child did today!",
      "Time to rest after a fun-filled day at camp!"
    ];
    
    let greetingOptions;
    switch(timeOfDay) {
      case 'morning':
        greetingOptions = morningGreetings;
        break;
      case 'afternoon':
        greetingOptions = afternoonGreetings;
        break;
      case 'evening':
        greetingOptions = eveningGreetings;
        break;
      default:
        greetingOptions = morningGreetings;
    }
    
    const randomGreeting = greetingOptions[Math.floor(Math.random() * greetingOptions.length)];
    setGreeting(randomGreeting);
    
    // Set random emoji
    const emojis = ['👋', '🌟', '🎉', '😊', '🎭', '🎨', '🏊‍♂️', '⚽', '🎾', '🏓'];
    setEmoji(emojis[Math.floor(Math.random() * emojis.length)]);
    
    // Set random fun fact
    const funFacts = [
      "Did you know? Children can learn a new language faster than adults!",
      "Fun fact: Laughing is contagious - it only takes 17 milliseconds for our brain to react to laughter!",
      "Camp fact: Outdoor play can improve attention span and boost creativity!",
      "Summer camp helps build social skills and independence in children.",
      "Sports activities improve coordination and teach teamwork skills.",
      "Creative activities stimulate different parts of the brain!"
    ];
    setFact(funFacts[Math.floor(Math.random() * funFacts.length)]);
    
  }, []);
  
  const getTimeIcon = () => {
    switch(timeOfDay) {
      case 'morning':
        return <Sun size={24} className="text-amber-500" />;
      case 'afternoon':
        return <Cloud size={24} className="text-blue-500" />;
      case 'evening':
        return <Moon size={24} className="text-indigo-500" />;
      default:
        return <Sun size={24} className="text-amber-500" />;
    }
  };
  
  return (
    <div className="bg-gradient-to-br from-white to-blue-50 rounded-xl shadow-md p-5 border border-blue-100 transform transition-all duration-300 hover:shadow-lg relative overflow-hidden">
      {/* Decorative background elements */}
      <div className="absolute -top-12 -right-12 w-24 h-24 rounded-full bg-yellow-200 opacity-20"></div>
      <div className="absolute -bottom-8 -left-8 w-16 h-16 rounded-full bg-blue-200 opacity-20"></div>
      
      <div className="relative z-10">
        <div className="flex items-center space-x-3 mb-3">
          {getTimeIcon()}
          <h2 className="text-xl font-bold text-gray-900">Good {timeOfDay}, {student.full_name?.split(' ')[0]}! {emoji}</h2>
        </div>
        
        <p className="text-gray-600 mb-4">{greeting}</p>
        
        <div className="flex items-start bg-white/60 p-3 rounded-lg backdrop-blur-sm">
          <div className="bg-yellow-100 p-2 rounded-full mr-3">
            <Star size={18} className="text-yellow-600" />
          </div>
          <div>
            <p className="text-sm font-medium text-gray-700">Did you know?</p>
            <p className="text-sm text-gray-600">{fact}</p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default StudentGreeting;