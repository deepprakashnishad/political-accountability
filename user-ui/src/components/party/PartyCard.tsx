import React from 'react';
import { PoliticalParty } from '../../types';

interface PartyCardProps {
  party: PoliticalParty;
}

export const PartyCard: React.FC<PartyCardProps> = ({ party }) => {
  return (
    <div className="bg-white rounded-lg shadow-md hover:shadow-lg transition-shadow duration-300">
      <div className="p-6">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-xl font-semibold text-gray-900">{party.name}</h3>
          {party.symbol && (
            <img
              src={party.symbol}
              alt={`${party.name} symbol`}
              className="w-12 h-12 object-contain"
            />
          )}
        </div>
        
        <p className="text-gray-600 mb-4 line-clamp-3">{party.description}</p>
        
        <div className="space-y-2 text-sm text-gray-500">
          <div className="flex justify-between">
            <span>Founded:</span>
            <span className="font-medium">{party.foundedYear}</span>
          </div>
          {party.state && (
            <div className="flex justify-between">
              <span>State:</span>
              <span className="font-medium">{party.state}</span>
            </div>
          )}
        </div>

        {party.categories && party.categories.length > 0 && (
          <div className="mt-4 pt-4 border-t border-gray-200">
            <div className="flex flex-wrap gap-2">
              {party.categories.slice(0, 3).map(category => (
                <span
                  key={category.id}
                  className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-blue-100 text-blue-800"
                >
                  {category.name}
                </span>
              ))}
              {party.categories.length > 3 && (
                <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-gray-100 text-gray-800">
                  +{party.categories.length - 3} more
                </span>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};