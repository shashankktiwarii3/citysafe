const API_BASE_URL = import.meta.env.VITE_API_URL || '/api';

export interface SocialPost {
  id: string;
  text: string;
  timestamp: Date;
  location?: {
    latitude: number;
    longitude: number;
    area?: string;
  };
  platform: 'twitter' | 'facebook' | 'instagram' | 'reddit' | 'nextdoor';
  engagement: {
    likes: number;
    shares: number;
    comments: number;
  };
}

export interface UserReport {
  id: string;
  title: string;
  description: string;
  category: string;
  location: {
    latitude: number;
    longitude: number;
    area?: string;
  };
  timestamp: Date;
  mediaUrls?: string[];
}

export interface SentimentAnalysis {
  score: number; // -1 to 1
  classification: 'positive' | 'neutral' | 'negative';
  confidence: number; // 0 to 1
  emotions: string[];
  keywords: string[];
  summary: string;
}

export interface AreaSentiment {
  area: string;
  coordinates: { lat: number; lng: number };
  bounds: { north: number; south: number; east: number; west: number };
  sentiment: SentimentAnalysis;
  reportCount: number;
  sources: {
    social: number;
    userReports: number;
    civic: number;
  };
  lastUpdated: Date;
  trendDirection: 'up' | 'down' | 'stable';
  moodSummary: string;
}

/**
 * A helper function to make API calls to our backend.
 * This prevents exposing the Gemini API key on the client-side.
 */
async function fetchFromApi<T>(endpoint: string, body: any): Promise<T> {  
  // This is now a mock function and does not call a real backend.
  console.log(`[Mock API] Request for endpoint: ${endpoint}`, body);
  await new Promise(resolve => setTimeout(resolve, 500)); // Simulate network delay
  throw new Error(`[Mock API] Endpoint ${endpoint} not implemented.`);
}

const mockPositives = [
  "Well-maintained public parks and green spaces.",
  "Active community engagement and neighborhood events.",
  "Low reported crime rates in the last quarter.",
  "Good availability of public transportation.",
  "Streets are generally clean and well-lit at night.",
  "Positive feedback on local school performance.",
  "High walkability score with accessible sidewalks.",
  "Variety of local businesses and restaurants.",
  "Strong presence of community watch programs.",
  "Efficient garbage collection and sanitation services.",
  "Low levels of noise pollution reported.",
  "Ample parking availability in commercial areas.",
  "Family-friendly atmosphere with playgrounds.",
  "Recent infrastructure improvements (new roads, etc.).",
  "High ratings for local healthcare facilities.",
  "Quick emergency service response times.",
  "Vibrant local arts and culture scene.",
  "Farmers' markets provide fresh, local produce.",
  "Safe cycling lanes and bike-friendly routes.",
  "Strong sense of community pride and belonging.",
  "Well-preserved historical landmarks.",
  "Regular police patrols observed by residents.",
  "Low traffic congestion during peak hours.",
  "Access to quality recreational facilities.",
  "Clean air quality reports.",
  "Pet-friendly parks and public spaces.",
  "Reliable power grid with few outages.",
  "Stable and fast internet connectivity.",
  "Community libraries are well-stocked and utilized.",
  "Proactive local governance and responsive officials.",
  "New businesses opening in the area.",
  "Rising property values indicating desirability.",
  "Low number of vacant or derelict properties.",
  "Effective water management and drainage systems.",
  "Positive social media sentiment about the area.",
  "Diverse and inclusive community.",
  "Well-organized public festivals and celebrations.",
  "Availability of co-working spaces for remote work.",
  "Good access to major highways and transport links.",
  "Low reports of pest-related issues.",
  "Clean and safe public restrooms.",
  "Active local sports leagues and clubs.",
  "High resident satisfaction in recent surveys.",
  "Presence of shaded walkways and trees.",
  "Regular maintenance of public utilities.",
  "Low instances of stray animal complaints.",
  "Community gardens are thriving.",
  "Effective snow and debris removal in winter.",
  "Strong support for local artisans and creators.",
  "Minimal reports of vandalism or graffiti."
];

const mockNegatives = [
  "Reports of petty theft and break-ins have increased.",
  "Complaints about noise pollution from construction.",
  "Poor road conditions and numerous potholes.",
  "Inadequate street lighting in some residential areas.",
  "Concerns about speeding vehicles in school zones.",
  "Infrequent or unreliable public transportation.",
   "Issues with overflowing garbage bins and littering.",
  "Reports of illegal dumping in secluded areas.",
  "Concerns over waterlogging after heavy rains.",
  "Lack of sufficient public parking.",
  "Reports of stray dog menace in certain streets.",
  "Vandalism and graffiti on public property.",
  "Slow response times for non-emergency civic complaints.",
  "Complaints about inconsistent water supply.",
  "Lack of safe pedestrian crossings on major roads.",
  "Reports of drug-related activity in some parks.",
  "Poorly maintained public restrooms.",
  "Concerns about the safety of women after dark.",
  "Frequent power outages reported by residents.",
  "Abandoned buildings attracting anti-social elements.",
  "Traffic congestion is a major issue during peak hours.",
  "Lack of accessible facilities for disabled persons.",
  "Complaints about aggressive driving and road rage.",
  "Insufficient green spaces or recreational areas.",
  "Reports of chain-snatching incidents.",
  "Poor mobile network coverage in some pockets.",
  "Concerns about air quality from nearby industrial zones.",
  "Overcrowding in local schools.",
  "Lack of enforcement against illegal parking.",
  "Reports of harassment in public transport.",
  "Damaged sidewalks and footpaths.",
  "Pest control issues (mosquitoes, rodents).",
  "Unpleasant odors from sewage treatment plants.",
 "Lack of community centers or public gathering spaces.",
  "Reports of online scams targeting residents.",
  "Insufficient police patrolling at night.",
  "Disputes over property lines and encroachments.",
  "Lack of affordable housing options.",
  "Poorly managed traffic diversions for metro work.",
  "Complaints about unauthorized street vendors.",
  "Broken or non-functional public amenities (benches, lights).",
  "Concerns about the safety of children in parks.",
  "Reports of ATM fraud and card skimming.",
  "Lack of proper signage and road markings.",
  "Issues with wastewater and drainage blockages.",
  "Complaints about high property taxes.",
  "Reports of illegal construction activities."
];

const shuffleAndPick = (arr: string[], count: number): string[] => {
  const shuffled = [...arr].sort(() => 0.5 - Math.random());
  return shuffled.slice(0, count);
};

class SentimentAnalyzer {
  async analyzeSocialPosts(posts: SocialPost[]): Promise<SentimentAnalysis> {
    const combinedText = posts.map(post => post.text).join('\n');
    
    try {
      const analysis = await fetchFromApi<SentimentAnalysis>('analyze-sentiment', {
        type: 'social',
        content: combinedText,
      });
      return analysis;
    } catch (error) {
      console.error('Backend sentiment analysis error for social posts:', error);
      return this.getFallbackSentiment();
    }
  }

  async analyzeUserReports(reports: UserReport[]): Promise<SentimentAnalysis> {
    const combinedText = reports.map(report => 
      `${report.title}: ${report.description}`
    ).join('\n');
    
    try {
      const analysis = await fetchFromApi<SentimentAnalysis>('analyze-sentiment', {
        type: 'report',
        content: combinedText,
      });
      return analysis;
    } catch (error) {
      console.error('Backend sentiment analysis error for user reports:', error);
      return this.getFallbackSentiment();
    }
  }

  async generateAreaMoodSummary(
    socialSentiment: SentimentAnalysis,
    reportSentiment: SentimentAnalysis,
    area: string
  ): Promise<string> {
    try {
      const { summary } = await fetchFromApi<{ summary: string }>('generate-mood-summary', {
        socialSentiment,
        reportSentiment,
        area,
      });
      return summary;
    } catch (error) {
      console.error('Mood summary generation error:', error);
      return `Mixed sentiment in ${area} with ongoing community activity`;
    }
  }

  private getFallbackSentiment(): SentimentAnalysis {
    return {
      score: 0,
      classification: 'neutral',
      confidence: 0.3,
      emotions: [],
      keywords: [],
      summary: 'Unable to analyze sentiment - manual review required'
    };
  }
}

export class SentimentHeatmapService {
  private analyzer = new SentimentAnalyzer();

  async generateAreaSentiment(
    area: string,
    coordinates: { lat: number; lng: number },
    bounds: { north: number; south: number; east: number; west: number },
    socialPosts: SocialPost[],
    userReports: UserReport[]
  ): Promise<AreaSentiment> {
    
    // Analyze social media sentiment
    const socialSentiment = socialPosts.length > 0 
      ? await this.analyzer.analyzeSocialPosts(socialPosts)
      : { score: 0, classification: 'neutral' as const, confidence: 0, emotions: [], keywords: [], summary: '' };

    // Analyze user reports sentiment
    const reportSentiment = userReports.length > 0
      ? await this.analyzer.analyzeUserReports(userReports)
      : { score: 0, classification: 'neutral' as const, confidence: 0, emotions: [], keywords: [], summary: '' };

    // Combine sentiments with weighted average
    const socialWeight = socialPosts.length / (socialPosts.length + userReports.length + 1);
    const reportWeight = userReports.length / (socialPosts.length + userReports.length + 1);
    
    const combinedScore = (socialSentiment.score * socialWeight) + (reportSentiment.score * reportWeight);
    const combinedConfidence = Math.max(socialSentiment.confidence, reportSentiment.confidence);
    
    const classification = combinedScore > 0.2 ? 'positive' : 
                          combinedScore < -0.2 ? 'negative' : 'neutral';

    // Generate mood summary
    const moodSummary = await this.analyzer.generateAreaMoodSummary(
      socialSentiment, 
      reportSentiment, 
      area
    );

    // Determine trend direction (simplified - in production, compare with historical data)
    const trendDirection = combinedScore > 0.3 ? 'up' : 
                          combinedScore < -0.3 ? 'down' : 'stable';

    return {
      area,
      coordinates,
      bounds,
      sentiment: {
        score: combinedScore,
        classification,
        confidence: combinedConfidence,
        emotions: [...socialSentiment.emotions, ...reportSentiment.emotions].slice(0, 5),
        keywords: [...socialSentiment.keywords, ...reportSentiment.keywords].slice(0, 8),
        summary: moodSummary
      },
      reportCount: socialPosts.length + userReports.length,
      sources: {
        social: socialPosts.length,
        userReports: userReports.length,
        civic: 0 // Would be populated from civic data sources
      },
      lastUpdated: new Date(),
      trendDirection,
      moodSummary
    };
  }

  async updateHeatmapData(areas: string[]): Promise<AreaSentiment[]> {
    const results: AreaSentiment[] = [];
    
    for (const area of areas) {
      // In production, fetch real data from Firebase/APIs
      const socialPosts = await this.fetchSocialPostsForArea(area);
      const userReports = await this.fetchUserReportsForArea(area);
      const coordinates = await this.getAreaCoordinates(area);
      const bounds = await this.getAreaBounds(area);
      
      const areaSentiment = await this.generateAreaSentiment(
        area,
        coordinates,
        bounds,
        socialPosts,
        userReports
      );
      
      results.push(areaSentiment);
    }
    
    return results;
  }

  private async fetchSocialPostsForArea(area: string): Promise<SocialPost[]> {
    // Mock implementation - replace with actual API calls
    // For now, we generate some dummy posts to feed the analyzer
    const count = Math.floor(Math.random() * 20) + 5;
    return Array.from({ length: count }, (_, i) => ({
      id: `${area.replace(/\s/g, '_')}_social_${i}`,
      text: `This is a mock social media post about ${area}. The traffic is getting better! #community`,
      timestamp: new Date(),
      platform: 'twitter' as const,
      engagement: { likes: 0, shares: 0, comments: 0 }
    }));
  }

  private async fetchUserReportsForArea(area: string): Promise<UserReport[]> {
    // Mock implementation - replace with actual Firebase queries
    const count = Math.floor(Math.random() * 10) + 2;
    return Array.from({ length: count }, (_, i) => ({
      id: `${area.replace(/\s/g, '_')}_report_${i}`,
      title: `Issue in ${area}`,
      description: `A user reported a problem regarding infrastructure in ${area}.`,
      category: 'civic',
      location: { latitude: 0, longitude: 0 },
      timestamp: new Date(),
    }));
  }

  private async getAreaCoordinates(area: string): Promise<{ lat: number; lng: number }> {
    // Mock implementation - replace with geocoding service
    // Using a simple hash to generate pseudo-random but stable coordinates for mock data
    const hash = area.split('').reduce((acc, char) => acc + char.charCodeAt(0), 0);
    return { 
      lat: 17.4 + (hash % 1000) * 0.0001, 
      lng: 78.4 + (hash % 2000) * 0.0001 
    };
  }

  private async getAreaBounds(area: string): Promise<{ north: number; south: number; east: number; west: number }> {
    // Mock implementation - replace with area boundary service
    const coords = await this.getAreaCoordinates(area);
    const size = 0.01;
    return { 
      north: coords.lat + size, 
      south: coords.lat - size, 
      east: coords.lng + size, 
      west: coords.lng - size 
    };
  }

  async getPositivesAndNegativesForCoordinate(lat: number, lng: number): Promise<any> {
    // In a real app, you would find nearby events and posts,
    // combine their text, and send it for analysis. For this prototype,
    // we'll just return a random selection of hardcoded points.
    
    await new Promise(resolve => setTimeout(resolve, 1500)); // Simulate analysis time

    const positives = shuffleAndPick(mockPositives, 3);
    const negatives = shuffleAndPick(mockNegatives, 3);

    return {
      positives,
      negatives,
      summary: `This area presents a mix of strong community features and some infrastructure challenges that require attention.`,
      location: { lat, lng }
    };
  }
}

export const sentimentService = new SentimentHeatmapService();