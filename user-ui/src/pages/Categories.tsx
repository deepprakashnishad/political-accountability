import React, { useState } from 'react';

interface Category {
  id: string;
  name: string;
  type: 'issue' | 'sector' | 'public_need' | 'other';
  description: string;
  partyCount: number;
  manifestoCount: number;
}

export const Categories: React.FC = () => {
  const [selectedType, setSelectedType] = useState<string>('all');
  const [searchTerm, setSearchTerm] = useState('');

  const categories: Category[] = [
    {
      id: '1',
      name: 'Healthcare',
      type: 'public_need',
      description: 'Medical services, public health, and healthcare infrastructure',
      partyCount: 8,
      manifestoCount: 12
    },
    {
      id: '2',
      name: 'Education',
      type: 'public_need',
      description: 'Schools, universities, and educational reforms',
      partyCount: 7,
      manifestoCount: 10
    },
    {
      id: '3',
      name: 'Economy',
      type: 'sector',
      description: 'Economic policies, taxation, and business development',
      partyCount: 9,
      manifestoCount: 15
    },
    {
      id: '4',
      name: 'Environment',
      type: 'issue',
      description: 'Climate change, conservation, and sustainability',
      partyCount: 6,
      manifestoCount: 8
    },
    {
      id: '5',
      name: 'Infrastructure',
      type: 'sector',
      description: 'Transportation, utilities, and public works',
      partyCount: 5,
      manifestoCount: 7
    },
    {
      id: '6',
      name: 'Social Justice',
      type: 'issue',
      description: 'Equality, human rights, and social welfare',
      partyCount: 4,
      manifestoCount: 6
    }
  ];

  const categoryTypes = [
    { value: 'all', label: 'All Categories' },
    { value: 'public_need', label: 'Public Needs' },
    { value: 'sector', label: 'Sectors' },
    { value: 'issue', label: 'Issues' },
    { value: 'other', label: 'Other' }
  ];

  const filteredCategories = categories.filter(category => {
    const matchesSearch = category.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         category.description.toLowerCase().includes(searchTerm.toLowerCase());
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
        {filteredCategories.map(category => (
          <div key={category.id} className="bg-white rounded-xl shadow-md hover:shadow-lg transition-shadow p-6">
            <div className="flex justify-between items-start mb-4">
              <h3 className="text-xl font-semibold text-gray-900">{category.name}</h3>
              <span className={`px-2 py-1 text-xs rounded-full ${getTypeColor(category.type)}`}>
                {category.type.replace('_', ' ')}
              </span>
            </div>
            
            <p className="text-gray-600 mb-4">{category.description}</p>
            
            <div className="flex justify-between text-sm text-gray-500">
              <span>{category.partyCount} parties</span>
              <span>{category.manifestoCount} manifestos</span>
            </div>
            
            <button className="w-full mt-4 bg-blue-600 text-white py-2 px-4 rounded-lg hover:bg-blue-700 transition-colors">
              Explore Category
            </button>
          </div>
        ))}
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