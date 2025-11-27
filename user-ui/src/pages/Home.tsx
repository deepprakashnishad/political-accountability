import React from 'react';

export const Home: React.FC = () => {
  return (
    <div className="space-y-4 md:space-y-6">
      {/* Welcome Section */}
      <div className="bg-gradient-to-r from-blue-600 to-purple-700 rounded-xl md:rounded-2xl p-6 md:p-8 text-white">
        <h1 className="text-2xl md:text-4xl font-bold mb-3 md:mb-4">Welcome to Political Accountability</h1>
        <p className="text-base md:text-xl opacity-90 leading-relaxed">
          Track political promises, compare manifestos, and hold parties accountable
        </p>
      </div>

      {/* Quick Stats - Stack on mobile, grid on desktop */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3 md:gap-6">
        <div className="bg-white rounded-lg md:rounded-xl shadow-md p-4 md:p-6 text-center">
          <div className="text-2xl md:text-3xl mb-1 md:mb-2">🏛️</div>
          <h3 className="text-sm md:font-semibold text-gray-900 mb-1">Parties</h3>
          <p className="text-xl md:text-2xl font-bold text-blue-600">12</p>
        </div>

        <div className="bg-white rounded-lg md:rounded-xl shadow-md p-4 md:p-6 text-center">
          <div className="text-2xl md:text-3xl mb-1 md:mb-2">📋</div>
          <h3 className="text-sm md:font-semibold text-gray-900 mb-1">Manifestos</h3>
          <p className="text-xl md:text-2xl font-bold text-green-600">8</p>
        </div>

        <div className="bg-white rounded-lg md:rounded-xl shadow-md p-4 md:p-6 text-center">
          <div className="text-2xl md:text-3xl mb-1 md:mb-2">🎯</div>
          <h3 className="text-sm md:font-semibold text-gray-900 mb-1">Your Agendas</h3>
          <p className="text-xl md:text-2xl font-bold text-purple-600">5</p>
        </div>

        <div className="bg-white rounded-lg md:rounded-xl shadow-md p-4 md:p-6 text-center">
          <div className="text-2xl md:text-3xl mb-1 md:mb-2">📊</div>
          <h3 className="text-sm md:font-semibold text-gray-900 mb-1">Promises</h3>
          <p className="text-xl md:text-2xl font-bold text-orange-600">142</p>
        </div>
      </div>

      {/* Quick Actions - Stack on mobile */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 md:gap-6">
        <div className="bg-white rounded-lg md:rounded-xl shadow-md p-4 md:p-6 hover:shadow-lg transition-shadow">
          <div className="flex items-center mb-3 md:mb-4">
            <div className="p-2 md:p-3 bg-blue-100 rounded-lg">
              <span className="text-xl md:text-2xl">➕</span>
            </div>
            <h3 className="text-lg md:text-xl font-semibold ml-3 md:ml-4">Submit Agenda</h3>
          </div>
          <p className="text-gray-600 text-sm md:text-base mb-3 md:mb-4">
            Share what matters to you and compare with party promises
          </p>
          <button className="w-full bg-blue-600 text-white py-2 px-4 rounded-lg hover:bg-blue-700 transition-colors text-sm md:text-base">
            Submit Agenda
          </button>
        </div>

        <div className="bg-white rounded-lg md:rounded-xl shadow-md p-4 md:p-6 hover:shadow-lg transition-shadow">
          <div className="flex items-center mb-3 md:mb-4">
            <div className="p-2 md:p-3 bg-green-100 rounded-lg">
              <span className="text-xl md:text-2xl">🏛️</span>
            </div>
            <h3 className="text-lg md:text-xl font-semibold ml-3 md:ml-4">Browse Parties</h3>
          </div>
          <p className="text-gray-600 text-sm md:text-base mb-3 md:mb-4">
            Explore political parties and their manifestos
          </p>
          <button className="w-full bg-green-600 text-white py-2 px-4 rounded-lg hover:bg-green-700 transition-colors text-sm md:text-base">
            View Parties
          </button>
        </div>

        <div className="bg-white rounded-lg md:rounded-xl shadow-md p-4 md:p-6 hover:shadow-lg transition-shadow">
          <div className="flex items-center mb-3 md:mb-4">
            <div className="p-2 md:p-3 bg-purple-100 rounded-lg">
              <span className="text-xl md:text-2xl">📊</span>
            </div>
            <h3 className="text-lg md:text-xl font-semibold ml-3 md:ml-4">Compare Promises</h3>
          </div>
          <p className="text-gray-600 text-sm md:text-base mb-3 md:mb-4">
            See how party promises align with your needs
          </p>
          <button className="w-full bg-purple-600 text-white py-2 px-4 rounded-lg hover:bg-purple-700 transition-colors text-sm md:text-base">
            Compare Now
          </button>
        </div>
      </div>

      {/* Recent Activity */}
      <div className="bg-white rounded-lg md:rounded-xl shadow-md">
        <div className="p-4 md:p-6 border-b border-gray-200">
          <h2 className="text-xl md:text-2xl font-semibold text-gray-900">Recent Political Updates</h2>
        </div>
        <div className="p-4 md:p-6 space-y-3 md:space-y-4">
          <div className="flex items-start p-3 md:p-4 border border-gray-200 rounded-lg">
            <div className="p-2 md:p-3 bg-blue-100 rounded-lg flex-shrink-0">
              <span className="text-lg md:text-xl">📢</span>
            </div>
            <div className="ml-3 md:ml-4 flex-1 min-w-0">
              <h4 className="font-semibold text-gray-900 text-sm md:text-base">New Manifesto Published</h4>
              <p className="text-gray-600 text-xs md:text-sm mt-1">
                Democratic Party released their 2024 election manifesto
              </p>
            </div>
            <span className="text-xs text-gray-500 flex-shrink-0 ml-2 md:ml-4">2h ago</span>
          </div>

          <div className="flex items-start p-3 md:p-4 border border-gray-200 rounded-lg">
            <div className="p-2 md:p-3 bg-green-100 rounded-lg flex-shrink-0">
              <span className="text-lg md:text-xl">✅</span>
            </div>
            <div className="ml-3 md:ml-4 flex-1 min-w-0">
              <h4 className="font-semibold text-gray-900 text-sm md:text-base">Promise Completed</h4>
              <p className="text-gray-600 text-xs md:text-sm mt-1">
                Infrastructure development project completed as promised
              </p>
            </div>
            <span className="text-xs text-gray-500 flex-shrink-0 ml-2 md:ml-4">1d ago</span>
          </div>
        </div>
      </div>
    </div>
  );
};