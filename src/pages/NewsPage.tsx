import React, { useState, useEffect, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Search, Filter, X, Newspaper, Calendar, MapPin } from 'lucide-react';
import crimeData from '../../crime_with_locations.json';
import civicData from '../../civic_with_locations.json';

// Combine and format data to look like news articles
const allArticles = [...crimeData, ...civicData].map((item, index) => ({
  ...item,
  id: item.id || `news-${index}`,
  timestamp: new Date(Date.now() - index * 3600000 * Math.random()), // Fake timestamps
  source: index % 2 === 0 ? 'City Times' : 'Urban Herald',
  imageUrl: `https://picsum.photos/seed/${item.id}/800/400` // Placeholder images
}));

const NewsArticleCard = ({ article }: { article: any }) => (
  <motion.div
    layout
    initial={{ opacity: 0, scale: 0.9 }}
    animate={{ opacity: 1, scale: 1 }}
    exit={{ opacity: 0, scale: 0.9 }}
    transition={{ duration: 0.3 }}
    className="bg-white rounded-lg shadow-md overflow-hidden hover:shadow-xl transition-shadow duration-300"
  >
    <img src={article.imageUrl} alt={article.title} className="w-full h-48 object-cover" />
    <div className="p-4">
      <div className="flex items-center justify-between text-xs text-gray-500 mb-2">
        <span className="font-semibold text-blue-600 uppercase">{article.new_category}</span>
        <div className="flex items-center space-x-1">
          <Calendar className="h-3 w-3" />
          <span>{new Date(article.timestamp).toLocaleDateString()}</span>
        </div>
      </div>
      <h3 className="text-lg font-bold text-gray-900 mb-2 line-clamp-2 h-14">{article.title}</h3>
      <p className="text-sm text-gray-600 mb-4 line-clamp-3 h-16">{article.description}</p>
      <div className="flex items-center justify-between text-xs text-gray-500">
        <div className="flex items-center space-x-1">
          <MapPin className="h-3 w-3" />
          <span>{article.location_name}</span>
        </div>
        <span className="font-medium">{article.source}</span>
      </div>
    </div>
  </motion.div>
);

export const NewsPage: React.FC = () => {
  const [articles, setArticles] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('');

  useEffect(() => {
    // Simulate API fetch
    setTimeout(() => {
      const sortedArticles = allArticles.sort((a, b) => b.timestamp.getTime() - a.timestamp.getTime());
      setArticles(sortedArticles);
      setIsLoading(false);
    }, 1000);
  }, []);

  const filteredArticles = useMemo(() => {
    return articles.filter(article => {
      const matchesSearch =
        article.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        article.description.toLowerCase().includes(searchQuery.toLowerCase());
      
      const matchesCategory = !categoryFilter || article.new_category.toLowerCase() === categoryFilter;

      return matchesSearch && matchesCategory;
    });
  }, [articles, searchQuery, categoryFilter]);

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-full bg-gray-50">
        <div className="animate-spin rounded-full h-16 w-16 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  return (
    <div className="bg-gray-50 min-h-full">
      <header className="bg-white shadow-sm sticky top-0 z-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <Newspaper className="h-8 w-8 text-blue-600" />
              <h1 className="text-2xl font-bold text-gray-900">Latest News</h1>
            </div>
          </div>
          <div className="mt-4 flex items-center space-x-4">
            {/* Search Bar */}
            <div className="flex-1 relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
              <input
                type="text"
                placeholder="Search articles..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
            {/* Filter Dropdown */}
            <div className="relative">
              <Filter className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
              <select
                value={categoryFilter}
                onChange={(e) => setCategoryFilter(e.target.value)}
                className="pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 appearance-none bg-white"
              >
                <option value="">All Categories</option>
                <option value="crime">Crime</option>
                <option value="civic">Civic</option>
              </select>
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <AnimatePresence>
          <motion.div 
            layout
            className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8"
          >
            {filteredArticles.map(article => (
              <NewsArticleCard key={article.id} article={article} />
            ))}
          </motion.div>
        </AnimatePresence>
        {filteredArticles.length === 0 && (
          <div className="text-center py-16">
            <p className="text-gray-600">No articles found matching your criteria.</p>
          </div>
        )}
      </main>
    </div>
  );
};

export default NewsPage;