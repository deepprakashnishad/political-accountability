// ========================= POLITICAL PARTIES ===========================
  // CRUD routes
  'POST /api/parties': { controller: "politics/PoliticalPartyController", action: "create" },
  'GET /api/parties': { controller: "politics/PoliticalPartyController", action: "find" },
  'GET /api/parties/:id': { controller: "politics/PoliticalPartyController", action: "findOne" },
  'PUT /api/parties/:id': { controller: "politics/PoliticalPartyController", action: "update" },
  'DELETE /api/parties/:id': { controller: "politics/PoliticalPartyController", action: "delete" },
  
  // Custom routes
  'GET /api/parties/state/:state': { controller: "politics/PoliticalPartyController", action: "findByState" },
  'GET /api/parties/category/:categoryId': { controller: "politics/PoliticalPartyController", action: "findByCategory" },
  'GET /api/parties/language/:language': { controller: "politics/PoliticalPartyController", action: "findByLanguage" },
  'GET /api/parties/:id/translations': { controller: "politics/PoliticalPartyController", action: "getTranslations" },
  'PUT /api/parties/:id/translations': { controller: "politics/PoliticalPartyController", action: "updateTranslations" },

  // ========================= POLITICAL CAMPAIGNS ===========================
  // CRUD routes
  'POST /api/campaigns': { controller: "politics/PoliticalCampaignController", action: "create" },
  'GET /api/campaigns': { controller: "politics/PoliticalCampaignController", action: "find" },
  'GET /api/campaigns/:id': { controller: "politics/PoliticalCampaignController", action: "findOne" },
  'PUT /api/campaigns/:id': { controller: "politics/PoliticalCampaignController", action: "update" },
  'DELETE /api/campaigns/:id': { controller: "politics/PoliticalCampaignController", action: "delete" },
  
  // Custom routes
  'GET /api/campaigns/party/:partyId': { controller: "politics/PoliticalCampaignController", action: "findByParty" },
  'GET /api/campaigns/level/:level': { controller: "politics/PoliticalCampaignController", action: "findByLevel" },
  'GET /api/campaigns/year/:year': { controller: "politics/PoliticalCampaignController", action: "findByElectionYear" },
  'GET /api/campaigns/language/:language': { controller: "politics/PoliticalCampaignController", action: "findByLanguage" },

  // ========================= MANIFESTOS ===========================
  // CRUD routes
  'POST /api/manifestos': { controller: "politics/ManifestoController", action: "create" },
  'GET /api/manifestos': { controller: "politics/ManifestoController", action: "find" },
  'GET /api/manifestos/:id': { controller: "politics/ManifestoController", action: "findOne" },
  'PUT /api/manifestos/:id': { controller: "politics/ManifestoController", action: "update" },
  'DELETE /api/manifestos/:id': { controller: "politics/ManifestoController", action: "delete" },
  
  // Custom routes
  'GET /api/manifestos/party/:partyId': { controller: "politics/ManifestoController", action: "findByParty" },
  'GET /api/manifestos/campaign/:campaignId': { controller: "politics/ManifestoController", action: "findByCampaign" },
  'GET /api/manifestos/language/:language': { controller: "politics/ManifestoController", action: "findByLanguage" },
  'GET /api/manifestos/:id/translated/:language': { controller: "politics/ManifestoController", action: "getTranslatedContent" },

  // ========================= MANIFESTO POINTS ===========================
  // CRUD routes
  'POST /api/manifesto-points': { controller: "politics/ManifestoPointController", action: "create" },
  'GET /api/manifesto-points': { controller: "politics/ManifestoPointController", action: "find" },
  'GET /api/manifesto-points/:id': { controller: "politics/ManifestoPointController", action: "findOne" },
  'PUT /api/manifesto-points/:id': { controller: "politics/ManifestoPointController", action: "update" },
  'DELETE /api/manifesto-points/:id': { controller: "politics/ManifestoPointController", action: "delete" },
  
  // Custom routes
  'GET /api/manifesto-points/manifesto/:manifestoId': { controller: "politics/ManifestoPointController", action: "findByManifesto" },
  'GET /api/manifesto-points/category/:categoryId': { controller: "politics/ManifestoPointController", action: "findByCategory" },
  'GET /api/manifesto-points/status/:status': { controller: "politics/ManifestoPointController", action: "findByStatus" },

  // ========================= POLITICAL CATEGORIES ===========================
  // CRUD routes
  'POST /api/categories': { controller: "politics/CategoryController", action: "create" },
  'GET /api/categories': { controller: "politics/CategoryController", action: "find" },
  'GET /api/categories/:id': { controller: "politics/CategoryController", action: "findOne" },
  'PUT /api/categories/:id': { controller: "politics/CategoryController", action: "update" },
  'DELETE /api/categories/:id': { controller: "politics/CategoryController", action: "delete" },
  
  // Custom routes
  'GET /api/categories/type/:type': { controller: "politics/CategoryController", action: "findByType" },
  'GET /api/categories/language/:language': { controller: "politics/CategoryController", action: "findByLanguage" },

  // ========================= PREDEFINED AGENDAS ===========================
  // CRUD routes
  'POST /api/predefined-agendas': { controller: "politics/PredefinedAgendaController", action: "create" },
  'GET /api/predefined-agendas': { controller: "politics/PredefinedAgendaController", action: "find" },
  'GET /api/predefined-agendas/:id': { controller: "politics/PredefinedAgendaController", action: "findOne" },
  'PUT /api/predefined-agendas/:id': { controller: "politics/PredefinedAgendaController", action: "update" },
  'DELETE /api/predefined-agendas/:id': { controller: "politics/PredefinedAgendaController", action: "delete" },
  
  // Custom routes
  'GET /api/predefined-agendas/category/:categoryId': { controller: "politics/PredefinedAgendaController", action: "findByCategory" },
  'GET /api/predefined-agendas/language/:language': { controller: "politics/PredefinedAgendaController", action: "findByLanguage" },

  // ========================= USER AGENDAS ===========================
  // CRUD routes
  'POST /api/user-agendas': { controller: "politics/UserAgendaController", action: "create" },
  'GET /api/user-agendas': { controller: "politics/UserAgendaController", action: "find" },
  'GET /api/user-agendas/:id': { controller: "politics/UserAgendaController", action: "findOne" },
  'PUT /api/user-agendas/:id': { controller: "politics/UserAgendaController", action: "update" },
  'DELETE /api/user-agendas/:id': { controller: "politics/UserAgendaController", action: "delete" },
  
  // Custom routes
  'GET /api/user-agendas/position/:position': { controller: "politics/UserAgendaController", action: "findByPosition" },
  'GET /api/user-agendas/agenda/:agendaId': { controller: "politics/UserAgendaController", action: "findByAgenda" },

  // ========================= LANGUAGES ===========================
  // CRUD routes
  'POST /api/languages': { controller: "politics/LanguageController", action: "create" },
  'GET /api/languages': { controller: "politics/LanguageController", action: "find" },
  'GET /api/languages/:id': { controller: "politics/LanguageController", action: "findOne" },
  'PUT /api/languages/:id': { controller: "politics/LanguageController", action: "update" },
  'DELETE /api/languages/:id': { controller: "politics/LanguageController", action: "delete" },
  
  // Custom routes
  'GET /api/languages/code/:code': { controller: "politics/LanguageController", action: "findByCode" },
  'GET /api/languages/active': { controller: "politics/LanguageController", action: "getActiveLanguages" },
  'PUT /api/languages/default/:code': { controller: "politics/LanguageController", action: "setDefaultLanguage" },