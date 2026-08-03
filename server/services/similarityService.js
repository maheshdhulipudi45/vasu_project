import Complaint from '../models/Complaint.js';

const STOP_WORDS = new Set([
  'a', 'about', 'above', 'after', 'again', 'against', 'all', 'am', 'an', 'and', 'any', 'are', 'arent', 
  'as', 'at', 'be', 'because', 'been', 'before', 'being', 'below', 'between', 'both', 'but', 'by', 
  'cant', 'cannot', 'could', 'couldnt', 'did', 'didnt', 'do', 'does', 'doesnt', 'doing', 'dont', 
  'down', 'during', 'each', 'few', 'for', 'from', 'further', 'had', 'hadnt', 'has', 'hasnt', 'have', 
  'havent', 'having', 'he', 'hed', 'hell', 'hes', 'her', 'here', 'heres', 'hers', 'herself', 'him', 
  'himself', 'his', 'how', 'hows', 'i', 'id', 'ill', 'im', 'ive', 'if', 'in', 'into', 'is', 'isnt', 
  'it', 'its', 'itself', 'lets', 'me', 'more', 'most', 'mustnt', 'my', 'myself', 'no', 'nor', 'not', 
  'of', 'off', 'on', 'once', 'only', 'or', 'other', 'ought', 'our', 'ours', 'ourselves', 'out', 'over', 
  'own', 'same', 'shant', 'she', 'shed', 'shell', 'shes', 'should', 'shouldnt', 'so', 'some', 'such', 
  'than', 'that', 'thats', 'the', 'their', 'theirs', 'them', 'themselves', 'then', 'there', 'theres', 
  'these', 'they', 'theyd', 'theyll', 'theyre', 'theyve', 'this', 'those', 'through', 'to', 'too', 
  'under', 'until', 'up', 'very', 'was', 'wasnt', 'we', 'wed', 'well', 'were', 'weve', 'werent', 
  'what', 'whats', 'when', 'whens', 'where', 'wheres', 'which', 'while', 'who', 'whos', 'whom', 
  'why', 'whys', 'with', 'wont', 'would', 'wouldnt', 'you', 'youd', 'youll', 'youre', 'youve', 
  'your', 'yours', 'yourself', 'yourselves', 'is', 'the', 'of', 'to', 'in', 'that', 'for', 'on'
]);

// Tokenize text into words, lowercase, filter punctuation and short words/stop words
const getTokens = (text) => {
  if (!text) return new Set();
  const words = text
    .toLowerCase()
    .replace(/[^\w\s]/g, ' ')
    .split(/\s+/);
  return new Set(
    words.filter(word => word.length > 2 && !STOP_WORDS.has(word))
  );
};

// Calculate Jaccard similarity between two sets
const calculateJaccard = (setA, setB) => {
  if (setA.size === 0 || setB.size === 0) return 0;
  const intersection = new Set([...setA].filter(x => setB.has(x)));
  const union = new Set([...setA, ...setB]);
  return intersection.size / union.size;
};

/**
 * Check if a similar complaint exists in the database.
 * Matches by category and calculates combined title & description similarity.
 * Returns the most similar complaint if similarity > threshold (default 0.35).
 */
export const findSimilarComplaint = async (category, title, description, threshold = 0.35) => {
  try {
    const existingComplaints = await Complaint.find({
      category,
      status: { $ne: 'Closed' }
    });

    const newTitleTokens = getTokens(title);
    const newDescTokens = getTokens(description);

    let mostSimilar = null;
    let maxSimilarity = 0;

    for (const comp of existingComplaints) {
      const compTitleTokens = getTokens(comp.title);
      const compDescTokens = getTokens(comp.description);

      const titleSim = calculateJaccard(newTitleTokens, compTitleTokens);
      const descSim = calculateJaccard(newDescTokens, compDescTokens);

      // Give slightly more weight to the title (40%) and description (60%)
      const combinedSim = (titleSim * 0.4) + (descSim * 0.6);

      if (combinedSim > maxSimilarity) {
        maxSimilarity = combinedSim;
        mostSimilar = comp;
      }
    }

    if (maxSimilarity >= threshold) {
      return {
        similar: true,
        score: maxSimilarity,
        complaint: {
          _id: mostSimilar._id,
          complaintId: mostSimilar.complaintId,
          title: mostSimilar.title,
          description: mostSimilar.description,
          status: mostSimilar.status,
          supportCount: mostSimilar.supportCount
        }
      };
    }

    return { similar: false };
  } catch (error) {
    console.error('Similarity search error:', error);
    return { similar: false, error };
  }
};
