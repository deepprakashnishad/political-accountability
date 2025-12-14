import React from 'react';
import { X, Globe, Users, FileText, Calendar, MapPin, ExternalLink } from 'lucide-react';

export const PartyDetailsModal = ({ party, isOpen, onClose }:any) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
      <div className="bg-white rounded-2xl shadow-2xl max-w-4xl w-full max-h-[90vh] overflow-y-auto">
        <div className="p-6">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-2xl font-bold text-gray-900">{party.name}</h2>
            <button onClick={onClose} className="p-2 hover:bg-gray-100 rounded-lg">
              <X className="h-5 w-5" />
            </button>
          </div>
          
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            <div className="lg:col-span-2">
              <div className="bg-gradient-to-br from-blue-50 to-indigo-50 rounded-xl p-6 mb-6">
                <div className="flex items-start justify-between">
                  <div>
                    <h3 className="text-lg font-semibold mb-2">About {party.abbreviation}</h3>
                    <p className="text-gray-600">{party.description}</p>
                  </div>
                  <div className="h-16 w-16 bg-white rounded-xl shadow-sm flex items-center justify-center">
                    <Globe className="h-8 w-8 text-blue-600" />
                  </div>
                </div>
              </div>
              
              <div className="grid grid-cols-2 gap-4 mb-6">
                <div className="bg-white border rounded-xl p-4">
                  <div className="flex items-center mb-2">
                    <Calendar className="h-4 w-4 text-gray-400 mr-2" />
                    <span className="text-sm text-gray-500">Founded</span>
                  </div>
                  <p className="text-lg font-semibold">{party.foundedYear}</p>
                </div>
                <div className="bg-white border rounded-xl p-4">
                  <div className="flex items-center mb-2">
                    <MapPin className="h-4 w-4 text-gray-400 mr-2" />
                    <span className="text-sm text-gray-500">Headquarters</span>
                  </div>
                  <p className="text-lg font-semibold">{party.state}</p>
                </div>
                <div className="bg-white border rounded-xl p-4">
                  <div className="flex items-center mb-2">
                    <Users className="h-4 w-4 text-gray-400 mr-2" />
                    <span className="text-sm text-gray-500">Members</span>
                  </div>
                  <p className="text-lg font-semibold">
                    {party.membership ? party.membership.toLocaleString() : 'N/A'}
                  </p>
                </div>
                <div className="bg-white border rounded-xl p-4">
                  <div className="flex items-center mb-2">
                    <FileText className="h-4 w-4 text-gray-400 mr-2" />
                    <span className="text-sm text-gray-500">Manifestos</span>
                  </div>
                  <p className="text-lg font-semibold">{party.manifestos?.length || 0}</p>
                </div>
              </div>
              
              <div className="mb-6">
                <h4 className="font-semibold mb-3">Leadership</h4>
                <div className="space-y-3">
                  {party.candidates?.slice(0, 3).map((candidate, idx) => (
                    <div key={idx} className="flex items-center p-3 border rounded-lg">
                      <div className="h-10 w-10 bg-blue-100 rounded-full flex items-center justify-center mr-3">
                        <Users className="h-5 w-5 text-blue-600" />
                      </div>
                      <div>
                        <p className="font-medium">{candidate.name}</p>
                        <p className="text-sm text-gray-500">{candidate.position}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
            
            <div className="space-y-6">
              <div className="bg-white border rounded-xl p-4">
                <h4 className="font-semibold mb-3">Party Categories</h4>
                <div className="space-y-2">
                  {party.categories?.map((cat, idx) => (
                    <div key={idx} className="flex items-center justify-between">
                      <div className="flex items-center">
                        <div 
                          className="h-3 w-3 rounded-full mr-2"
                          style={{ backgroundColor: cat.color }}
                        />
                        <span>{cat.name}</span>
                      </div>
                      <span className="text-sm text-gray-500">{cat.description}</span>
                    </div>
                  ))}
                </div>
              </div>
              
              <div className="bg-white border rounded-xl p-4">
                <h4 className="font-semibold mb-3">Quick Links</h4>
                <div className="space-y-2">
                  <a href={party.website} target="_blank" rel="noopener noreferrer" 
                    className="flex items-center justify-between p-2 hover:bg-gray-50 rounded-lg">
                    <span className="text-blue-600">Official Website</span>
                    <ExternalLink className="h-4 w-4" />
                  </a>
                  <button className="w-full text-left p-2 hover:bg-gray-50 rounded-lg">
                    View Campaigns
                  </button>
                  <button className="w-full text-left p-2 hover:bg-gray-50 rounded-lg">
                    Download Manifestos
                  </button>
                </div>
              </div>
              
              <div className="bg-blue-50 border border-blue-100 rounded-xl p-4">
                <h4 className="font-semibold mb-2">Status</h4>
                <div className={`inline-flex items-center px-3 py-1 rounded-full text-sm ${
                  party.isActive 
                    ? 'bg-green-100 text-green-800'
                    : 'bg-gray-100 text-gray-800'
                }`}>
                  {party.isActive ? 'Active • Accepting Applications' : 'Inactive'}
                </div>
                <p className="text-sm text-gray-600 mt-2">
                  Last updated: {new Date(party.updatedAt).toLocaleDateString()}
                </p>
              </div>
            </div>
          </div>
        </div>
        
        <div className="border-t p-6">
          <div className="flex justify-end space-x-3">
            <button onClick={onClose} className="px-4 py-2 border rounded-lg hover:bg-gray-50">
              Close
            </button>
            <button className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700">
              Edit Party
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};