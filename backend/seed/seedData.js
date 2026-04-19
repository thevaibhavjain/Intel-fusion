const mongoose = require('mongoose');
require('dotenv').config({ path: require('path').join(__dirname, '..', '.env') });

const IntelligencePoint = require('../models/IntelligencePoint');

const seedData = [
  // === OSINT (10 points) ===
  {
    type: 'OSINT', title: 'Social Media Sentiment Surge - Delhi NCR',
    description: 'Spike in negative sentiment detected across Twitter/X regarding civic infrastructure failures in Delhi NCR region. Over 15,000 posts in 24hrs.',
    latitude: 28.6139, longitude: 77.2090, source: 'Web Scraper', category: 'Social Media',
    confidence: 78, tags: ['social-media', 'delhi', 'infrastructure'], status: 'active',
  },
  {
    type: 'OSINT', title: 'Port Activity Anomaly - Mumbai Harbor',
    description: 'Unusual increase in cargo vessel arrivals at Mumbai port. 3x normal throughput detected via AIS tracking data.',
    latitude: 18.9388, longitude: 72.8354, source: 'MongoDB Auto-Fetch', category: 'Financial Data',
    confidence: 85, tags: ['maritime', 'trade', 'anomaly'], status: 'active',
  },
  {
    type: 'OSINT', title: 'Tech Corridor Expansion - Bangalore',
    description: 'Open source reporting indicates new IT Special Economic Zone approvals in Whitefield-Sarjapur corridor.',
    latitude: 12.9716, longitude: 77.5946, source: 'S3 Retrieval', category: 'News Report',
    confidence: 72, tags: ['tech', 'development', 'bangalore'], status: 'active',
  },
  {
    type: 'OSINT', title: 'Fishing Fleet Displacement - Chennai Coast',
    description: 'Satellite AIS data shows large-scale displacement of fishing vessels from traditional grounds near Chennai coast.',
    latitude: 13.0827, longitude: 80.2707, source: 'S3 Retrieval', category: 'Satellite Feed',
    confidence: 65, tags: ['maritime', 'fisheries', 'displacement'], status: 'active',
  },
  {
    type: 'OSINT', title: 'Industrial Output Monitoring - Kolkata',
    description: 'Factory emission data from Kolkata industrial belt shows 40% reduction indicating possible production slowdown.',
    latitude: 22.5726, longitude: 88.3639, source: 'Web Scraper', category: 'Financial Data',
    confidence: 60, tags: ['industrial', 'emissions', 'economic'], status: 'active',
  },
  {
    type: 'OSINT', title: 'Cyber Threat Intel - Hyderabad IT Hub',
    description: 'Multiple dark web forum mentions of targeted phishing campaigns against Hyderabad-based IT companies.',
    latitude: 17.3850, longitude: 78.4867, source: 'MongoDB Auto-Fetch', category: 'News Report',
    confidence: 88, tags: ['cyber', 'threat', 'it-sector'], status: 'active',
  },
  {
    type: 'OSINT', title: 'Agricultural Distress Signals - Pune Region',
    description: 'News aggregation shows increasing reports of crop failure and farmer protests in Pune-Nashik agricultural belt.',
    latitude: 18.5204, longitude: 73.8567, source: 'Web Scraper', category: 'News Report',
    confidence: 75, tags: ['agriculture', 'protest', 'crop-failure'], status: 'active',
  },
  {
    type: 'OSINT', title: 'Tourism Surge Analysis - Jaipur',
    description: 'Online booking data scrape reveals 200% YoY increase in international tourist bookings for Jaipur heritage sites.',
    latitude: 26.9124, longitude: 75.7873, source: 'S3 Retrieval', category: 'Financial Data',
    confidence: 82, tags: ['tourism', 'economic', 'heritage'], status: 'active',
  },
  {
    type: 'OSINT', title: 'Supply Chain Disruption - Ahmedabad',
    description: 'Textile industry supply chain monitoring indicates raw material shortages affecting Ahmedabad garment manufacturers.',
    latitude: 23.0225, longitude: 72.5714, source: 'MongoDB Auto-Fetch', category: 'Financial Data',
    confidence: 70, tags: ['supply-chain', 'textile', 'industry'], status: 'active',
  },
  {
    type: 'OSINT', title: 'Election Rhetoric Monitoring - Lucknow',
    description: 'NLP analysis of political speeches in UP indicates shifting campaign narratives ahead of municipal elections.',
    latitude: 26.8467, longitude: 80.9462, source: 'Web Scraper', category: 'Social Media',
    confidence: 55, tags: ['politics', 'election', 'nlp-analysis'], status: 'unverified',
  },

  // === HUMINT (10 points) ===
  {
    type: 'HUMINT', title: 'Border Activity Report - Rajasthan Sector',
    description: 'Field agent reports increased movement of heavy vehicles along the Barmer-Jaisalmer corridor during nighttime hours.',
    latitude: 26.4587, longitude: 71.3918, source: 'Field Report', category: 'Surveillance Log',
    confidence: 72, tags: ['border', 'movement', 'vehicles'], status: 'active',
  },
  {
    type: 'HUMINT', title: 'Informant Debrief - Mumbai Docks',
    description: 'Source indicates unusual container rerouting at JNPT port. Several containers marked for Colombo redirected to unlisted warehouses.',
    latitude: 18.9500, longitude: 72.9500, source: 'Agent Debrief', category: 'Informant Debrief',
    confidence: 65, tags: ['port', 'smuggling', 'containers'], status: 'active',
  },
  {
    type: 'HUMINT', title: 'Community Tension Assessment - Varanasi',
    description: 'Field team reports rising inter-community tensions near Varanasi old city area. Situation currently stable but requires monitoring.',
    latitude: 25.3176, longitude: 83.0068, source: 'Field Report', category: 'Field Report',
    confidence: 80, tags: ['community', 'tension', 'monitoring'], status: 'active',
  },
  {
    type: 'HUMINT', title: 'Surveillance Log - Srinagar Valley',
    description: 'Routine surveillance confirms normal civilian movement patterns in Srinagar downtown. No anomalies detected this reporting period.',
    latitude: 34.0837, longitude: 74.7973, source: 'CSV Import', category: 'Surveillance Log',
    confidence: 85, tags: ['surveillance', 'routine', 'normal'], status: 'active',
  },
  {
    type: 'HUMINT', title: 'Meeting Record - Guwahati Contact',
    description: 'Scheduled meeting with local contact in Guwahati confirms new road construction project near Indo-Myanmar border region.',
    latitude: 26.1445, longitude: 91.7362, source: 'Agent Debrief', category: 'Meeting Record',
    confidence: 60, tags: ['infrastructure', 'border', 'construction'], status: 'active',
  },
  {
    type: 'HUMINT', title: 'Market Intelligence - Amritsar Trade Zone',
    description: 'Source in Amritsar reports new informal cross-border trade routes emerging near Wagah area. Goods primarily textiles and electronics.',
    latitude: 31.6340, longitude: 74.8723, source: 'Field Report', category: 'Informant Debrief',
    confidence: 55, tags: ['trade', 'border', 'informal'], status: 'unverified',
  },
  {
    type: 'HUMINT', title: 'Infrastructure Assessment - Leh-Ladakh',
    description: 'Field team completed road infrastructure assessment along Leh-Manali highway. Several segments require urgent repairs before winter.',
    latitude: 34.1526, longitude: 77.5771, source: 'Field Report', category: 'Field Report',
    confidence: 90, tags: ['infrastructure', 'roads', 'assessment'], status: 'active',
  },
  {
    type: 'HUMINT', title: 'Coastal Watch Report - Kochi',
    description: 'Fishermen community network reports sighting of unidentified vessel approximately 50nm off Kochi coast during early morning hours.',
    latitude: 9.9312, longitude: 76.2673, source: 'CSV Import', category: 'Surveillance Log',
    confidence: 45, tags: ['maritime', 'coastal', 'unidentified'], status: 'unverified',
  },
  {
    type: 'HUMINT', title: 'Ground Assessment - Patna Flood Zone',
    description: 'Field team reports on ongoing flood relief operations in Patna districts. Significant displacement of 5000+ families in low-lying areas.',
    latitude: 25.6093, longitude: 85.1376, source: 'Field Report', category: 'Field Report',
    confidence: 92, tags: ['flood', 'disaster', 'relief'], status: 'active',
  },
  {
    type: 'HUMINT', title: 'Contact Report - Imphal Sector',
    description: 'Local contact in Imphal reports peaceful resolution of recent community dispute. Situation de-escalated after local leadership intervention.',
    latitude: 24.8170, longitude: 93.9368, source: 'Agent Debrief', category: 'Meeting Record',
    confidence: 70, tags: ['community', 'resolution', 'northeast'], status: 'active',
  },

  // === IMINT (10 points) ===
  {
    type: 'IMINT', title: 'Satellite Capture - New Airstrip Construction',
    description: 'High-resolution satellite imagery reveals ongoing construction of a new airstrip facility near Daulat Beg Oldi, Ladakh.',
    latitude: 35.3894, longitude: 77.9269, source: 'Satellite Capture', category: 'Satellite Image',
    confidence: 93, tags: ['military', 'construction', 'airstrip'],
    imageUrl: '/uploads/images/sample_imint_1.jpg', status: 'active',
  },
  {
    type: 'IMINT', title: 'Drone Recon - Coastal Erosion Mapping',
    description: 'Drone survey imagery documenting severe coastal erosion along Sundarbans delta region. Estimated 200m land loss in 12 months.',
    latitude: 21.9497, longitude: 89.1833, source: 'Drone Recon', category: 'Drone Footage',
    confidence: 88, tags: ['coastal', 'erosion', 'environment'],
    imageUrl: '/uploads/images/sample_imint_2.jpg', status: 'active',
  },
  {
    type: 'IMINT', title: 'Ground Photo - Bridge Construction Progress',
    description: 'Field photography of new strategic bridge construction over Brahmaputra river near Dibrugarh, Assam. 60% completion estimated.',
    latitude: 27.4728, longitude: 94.9120, source: 'Manual Upload', category: 'Ground Photo',
    confidence: 95, tags: ['infrastructure', 'bridge', 'construction'],
    imageUrl: '/uploads/images/sample_imint_3.jpg', status: 'active',
  },
  {
    type: 'IMINT', title: 'Aerial Survey - Solar Farm Installation',
    description: 'Aerial imagery of massive solar farm installation in Rajasthan desert near Bhadla. Estimated 2000+ acre deployment visible.',
    latitude: 27.5389, longitude: 71.9106, source: 'Drone Recon', category: 'Aerial Survey',
    confidence: 90, tags: ['energy', 'solar', 'infrastructure'],
    imageUrl: '/uploads/images/sample_imint_4.jpg', status: 'active',
  },
  {
    type: 'IMINT', title: 'Satellite Capture - Port Expansion',
    description: 'Satellite imagery showing significant expansion activity at Visakhapatnam port. New container terminal construction visible.',
    latitude: 17.6868, longitude: 83.2185, source: 'Satellite Capture', category: 'Satellite Image',
    confidence: 85, tags: ['port', 'expansion', 'maritime'],
    imageUrl: '/uploads/images/sample_imint_5.jpg', status: 'active',
  },
  {
    type: 'IMINT', title: 'Drone Footage - Urban Development',
    description: 'Drone survey of rapid urban sprawl in outskirts of Gurugram. Unauthorized construction detected in green belt zone.',
    latitude: 28.4595, longitude: 77.0266, source: 'Drone Recon', category: 'Drone Footage',
    confidence: 78, tags: ['urban', 'construction', 'violation'],
    imageUrl: '/uploads/images/sample_imint_6.jpg', status: 'active',
  },
  {
    type: 'IMINT', title: 'Satellite Image - Water Body Analysis',
    description: 'Multi-spectral satellite analysis of depleting water levels in Hussain Sagar Lake, Hyderabad. 35% reduction from last year.',
    latitude: 17.4239, longitude: 78.4738, source: 'Satellite Capture', category: 'Satellite Image',
    confidence: 82, tags: ['water', 'environment', 'depletion'],
    imageUrl: '/uploads/images/sample_imint_7.jpg', status: 'active',
  },
  {
    type: 'IMINT', title: 'Ground Photo - Railway Corridor',
    description: 'Field photography documenting progress of dedicated freight corridor near Kanpur. Steel laying phase in progress.',
    latitude: 26.4499, longitude: 80.3319, source: 'Manual Upload', category: 'Ground Photo',
    confidence: 88, tags: ['railway', 'freight', 'infrastructure'],
    imageUrl: '/uploads/images/sample_imint_8.jpg', status: 'active',
  },
  {
    type: 'IMINT', title: 'Aerial Survey - Mining Operations',
    description: 'Aerial imagery of open-pit mining operations in Jharkhand. Environmental compliance assessment in progress.',
    latitude: 23.6102, longitude: 85.2799, source: 'Drone Recon', category: 'Aerial Survey',
    confidence: 75, tags: ['mining', 'environment', 'compliance'],
    imageUrl: '/uploads/images/sample_imint_9.jpg', status: 'active',
  },
  {
    type: 'IMINT', title: 'Satellite Capture - Dam Reservoir Levels',
    description: 'Satellite monitoring of Sardar Sarovar Dam reservoir. Water levels at 78% capacity, higher than seasonal average.',
    latitude: 21.8300, longitude: 73.7500, source: 'Satellite Capture', category: 'Satellite Image',
    confidence: 91, tags: ['dam', 'water', 'monitoring'],
    imageUrl: '/uploads/images/sample_imint_10.jpg', status: 'active',
  },
];

async function seed() {
  try {
    await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/intel_fusion_dashboard');
    console.log('Connected to MongoDB');

    await IntelligencePoint.deleteMany({});
    console.log('Cleared existing data');

    const result = await IntelligencePoint.insertMany(seedData);
    console.log(`\nSeeded ${result.length} intelligence points:`);
    console.log(`  OSINT: ${result.filter(r => r.type === 'OSINT').length}`);
    console.log(`  HUMINT: ${result.filter(r => r.type === 'HUMINT').length}`);
    console.log(`  IMINT: ${result.filter(r => r.type === 'IMINT').length}`);
    console.log('\nSeed completed successfully!');

    await mongoose.disconnect();
    process.exit(0);
  } catch (error) {
    console.error('Seed failed:', error.message);
    process.exit(1);
  }
}

seed();
