import React from 'react';
import { motion } from 'framer-motion';
import { Map, Shield, BarChart3, ArrowRight, Activity, Megaphone, ShieldCheck, Bell } from 'lucide-react';

interface HomePageProps {
  onLaunch: () => void;
  onApiDocsClick: () => void;
}

export const HomePage: React.FC<HomePageProps> = ({ onLaunch, onApiDocsClick }) => {
  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.2,
      },
    },
  };

  const itemVariants = {
    hidden: { y: 20, opacity: 0 },
    visible: {
      y: 0,
      opacity: 1,
      transition: {
        type: 'spring',
        stiffness: 100,
      },
    },
  };

  const featureCards = [
    {
      icon: <Map className="h-8 w-8 text-blue-500" />,
      title: 'Live Event Mapping',
      description: 'Visualize real-time city events, from traffic incidents to civic reports, on an interactive map.',
    },
    {
      icon: <Shield className="h-8 w-8 text-green-500" />,
      title: 'Route Safety Analysis',
      description: 'Plan your journey with our safest route suggestions, avoiding potential hotspots and delays.',
    },
    {
      icon: <BarChart3 className="h-8 w-8 text-purple-500" />,
      title: 'Sentiment Heatmaps',
      description: 'Understand the pulse of the city with AI-powered sentiment analysis across different districts.',
    },
    {
      icon: <Megaphone className="h-8 w-8 text-yellow-500" />,
      title: 'Community Reporting',
      description: 'Empower your community by reporting incidents in real-time to create a safer, more responsive city.',
    },
    {
      icon: <ShieldCheck className="h-8 w-8 text-indigo-500" />,
      title: 'Moderator Tools',
      description: 'A powerful dashboard for moderators to review, verify, and manage incoming reports for data accuracy.',
    },
    {
      icon: <Bell className="h-8 w-8 text-pink-500" />,
      title: 'Real-Time Alerts',
      description: 'Stay informed with instant notifications about important events happening in your area, from traffic to safety alerts.',
    },
  ];

  return (
    <div className="min-h-screen bg-gray-50 text-gray-800 flex flex-col items-center justify-center p-4 overflow-hidden">
      <div className="absolute inset-0 z-0 opacity-10">
        <div className="absolute top-0 left-0 w-64 h-64 bg-blue-200 rounded-full mix-blend-multiply filter blur-xl animate-blob"></div>
        <div className="absolute top-0 right-0 w-64 h-64 bg-green-200 rounded-full mix-blend-multiply filter blur-xl animate-blob animation-delay-2000"></div>
        <div className="absolute bottom-0 left-1/4 w-64 h-64 bg-purple-200 rounded-full mix-blend-multiply filter blur-xl animate-blob animation-delay-4000"></div>
      </div>

      <motion.div
        className="relative z-10 text-center max-w-4xl mx-auto"
        variants={containerVariants}
        initial="hidden"
        animate="visible"
      >
        <motion.div variants={itemVariants} className="flex justify-center items-center space-x-3 mb-4">
          <Activity className="h-12 w-12 text-blue-600" />
          <h1 className="text-5xl md:text-6xl font-bold tracking-tight text-gray-900">
            City Pulse
          </h1>
        </motion.div>

        <motion.p variants={itemVariants} className="mt-4 text-lg md:text-xl text-gray-600">
          Real-time insights for a smarter, safer urban experience.
        </motion.p>

        <motion.div variants={itemVariants} className="mt-10">
          <motion.button
            onClick={onLaunch}
            className="inline-flex items-center justify-center px-8 py-4 text-lg font-semibold text-white bg-blue-600 rounded-lg shadow-lg hover:bg-blue-700 transition-transform transform hover:scale-105"
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
          >
            Launch Dashboard
            <ArrowRight className="ml-2 h-5 w-5" />
          </motion.button>
        </motion.div>

        <motion.div
          variants={itemVariants}
          className="mt-16 grid grid-cols-1 md:grid-cols-3 gap-8 text-left"
        >
          {featureCards.map((card, index) => (
            <motion.div
              key={index}
              className="bg-white/60 backdrop-blur-sm p-6 rounded-xl shadow-md border border-gray-200"
              whileHover={{ y: -5, boxShadow: '0 10px 15px -3px rgba(0, 0, 0, 0.1), 0 4px 6px -2px rgba(0, 0, 0, 0.05)' }}
            >
              <div className="flex items-center mb-4">
                {card.icon}
                <h3 className="ml-4 text-lg font-semibold">{card.title}</h3>
              </div>
              <p className="text-sm text-gray-600">{card.description}</p>
            </motion.div>
          ))}
        </motion.div>
      </motion.div>

      <motion.footer
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 1.5 }}
        className="absolute bottom-4 text-center text-gray-500 text-sm"
      >
        <p>&copy; {new Date().getFullYear()} City Pulse. All rights reserved. | 
          <button onClick={onApiDocsClick} className="ml-2 font-medium text-blue-600 hover:underline">
            API for Business
          </button>
        </p>
      </motion.footer>
    </div>
  );
};