
import React from 'react';
import { motion } from 'framer-motion';
import { X } from 'lucide-react';

interface Article {
  id: string;
  title: string;
  excerpt: string;
  author: string;
  updatedOn: string;
  image: string;
  caption: string;
  tags: string[];
  description: string;
  url: string;
}

interface NewsArticleModalProps {
  article: Article | null;
  onClose: () => void;
}

export const NewsArticleModal: React.FC<NewsArticleModalProps> = ({ article, onClose }) => {
  if (!article) return null;

  return (
    <motion.div
      className="fixed inset-0 bg-black bg-opacity-50 z-[10002] flex items-center justify-center p-4"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
    >
      <motion.div
        className="bg-white rounded-lg shadow-xl w-full max-w-3xl max-h-[90vh] overflow-y-auto p-6"
        initial={{ scale: 0.9, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        exit={{ scale: 0.9, opacity: 0 }}
      >
        <div className="flex items-start justify-between mb-4">
          <h2 className="text-2xl font-bold text-gray-900">{article.title}</h2>
          <button onClick={onClose} className="p-2 text-gray-500 hover:text-gray-700 rounded-full">
            <X className="h-6 w-6" />
          </button>
        </div>
        
        <div className="mb-4 text-sm text-gray-500">
          <span>By {article.author}</span>
        </div>

        <img src={article.image} alt={article.caption} className="w-full h-auto rounded-lg mb-2" />
        <p className="text-center text-sm text-gray-600 mb-6">{article.caption}</p>

        <div className="prose max-w-none mb-6" dangerouslySetInnerHTML={{ __html: article.description }}></div>

        <div className="mb-6">
          <h4 className="font-semibold mb-2">Tags:</h4>
          <div className="flex flex-wrap gap-2">
            {article.tags.map(tag => (
              <span key={tag} className="bg-gray-100 text-gray-800 text-xs font-medium px-2.5 py-0.5 rounded-full">
                {tag}
              </span>
            ))}
          </div>
        </div>

        <a 
          href={article.url} 
          target="_blank" 
          rel="noopener noreferrer"
          className="text-blue-600 hover:underline"
        >
          Read full article
        </a>

      </motion.div>
    </motion.div>
  );
};
