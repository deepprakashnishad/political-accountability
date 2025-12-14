import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import type { Category } from '../types';
import { categoryService } from '../services/api/categoryService';

export const Categories: React.FC = () => {
  const [selectedType, setSelectedType] = useState<string>('all');
  const [searchTerm, setSearchTerm] = useState('');
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const navigate = useNavigate();

  useEffect(() => {
    const load = async () => {
      setLoading(true);
      setError(null);
      try {
        let data: Category[] = [];
        if (selectedType === 'all') {
          data = await categoryService.getAll();
        } else {
          data = await categoryService.getByType(selectedType);
        }
        setCategories(data || []);
      } catch (err: any) {
        console.error('Failed to load categories', err);
        setError(err?.message || 'Failed to load categories');
      } finally {
        setLoading(false);
      }
    };

    load();
  }, [selectedType]);

  const categoryTypes = [
    { value: 'all', label: 'All Categories' },
    { value: 'public_need', label: 'Public Needs' },
    { value: 'sector', label: 'Sectors' },
    { value: 'issue', label: 'Issues' },
    { value: 'other', label: 'Other' }
  ];

  const filteredCategories = categories.filter(category => {
    const matchesSearch = (category.name || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
                         (category.description || '').toLowerCase().includes(searchTerm.toLowerCase());
    const matchesType = selectedType === 'all' || category.type === selectedType;
    return matchesSearch && matchesType;
  });

  const getTypeColor = (type: string) => {
    switch (type) {
      case 'public_need': return 'bg-blue-100 text-blue-800';
      case 'sector': return 'bg-green-100 text-green-800';
      case 'issue': return 'bg-purple-100 text-purple-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  return (
    <div className="space-y-6">
      {loading && (
        <div className="p-6 text-center">
          <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <div className="text-gray-600">Loading categories...</div>
        </div>
      )}

      {error && (
        <div className="p-4 bg-red-50 border border-red-200 text-red-700 rounded">{error}</div>
      )}

      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Political Categories</h1>
          <p className="text-gray-600 mt-2">Browse issues and sectors that matter to you</p>
        </div>
      </div>

      {/* Filters */}
      <div className="bg-white rounded-xl shadow-md p-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Search Categories</label>
            <input
              type="text"
              placeholder="Search by name or description..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Filter by Type</label>
            <select
              value={selectedType}
              onChange={(e) => setSelectedType(e.target.value)}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
            >
              {categoryTypes.map(type => (
                <option key={type.value} value={type.value}>{type.label}</option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {/* Categories Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredCategories.map(category => {
          const partyCount = (category.parties || []).length;
          const manifestoCount = (category.manifestos || []).length;
          return (
            <div key={category.id} className="bg-white rounded-xl shadow-md hover:shadow-lg transition-shadow p-6">
              <div className="flex justify-between items-start mb-4">
                <h3 className="text-xl font-semibold text-gray-900">{category.name}</h3>
                <span className={`px-2 py-1 text-xs rounded-full ${getTypeColor(category.type)}`}>
                  {category.type.replace('_', ' ')}
                </span>
              </div>
              
              <p className="text-gray-600 mb-4">{category.description}</p>
              
              <div className="flex justify-between text-sm text-gray-500">
                <span>{partyCount} parties</span>
                <span>{manifestoCount} manifestos</span>
              </div>
              
              <button onClick={() => navigate(`/categories/${category.id}`)} className="w-full mt-4 bg-blue-600 text-white py-2 px-4 rounded-lg hover:bg-blue-700 transition-colors">
                Explore Category
              </button>
            </div>
          );
        })}
      </div>

      {filteredCategories.length === 0 && (
        <div className="text-center py-12">
          <div className="text-gray-400 text-6xl mb-4">🔍</div>
          <h3 className="text-lg font-medium text-gray-900 mb-2">No categories found</h3>
          <p className="text-gray-600">Try adjusting your search or filters</p>
        </div>
      )}
    </div>
  );
};