// API service for polling system
// Note: Replace BASE_URL with actual backend URL when available

const BASE_URL = 'http://localhost:3001'; // Replace with actual backend URL

export interface Poll {
  id?: string;
  question: string;
  options: string[];
  timeLimit: number;
  startTime?: string;
  isActive?: boolean;
}

export interface PollAnswer {
  student: string;
  option: string;
}

export interface PollResults {
  poll: Poll;
  answers: PollAnswer[];
}

class ApiService {
  async createPoll(poll: Omit<Poll, 'id' | 'startTime' | 'isActive'>): Promise<Poll> {
    try {
      const response = await fetch(`${BASE_URL}/create-poll`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(poll),
      });
      
      if (!response.ok) {
        throw new Error('Failed to create poll');
      }
      
      return await response.json();
    } catch (error) {
      console.error('Error creating poll:', error);
      // Mock response for development
      return {
        id: Date.now().toString(),
        question: poll.question,
        options: poll.options,
        timeLimit: poll.timeLimit,
        startTime: new Date().toISOString(),
        isActive: true,
      };
    }
  }

  async getPoll(): Promise<PollResults | null> {
    try {
      const response = await fetch(`${BASE_URL}/poll`);
      
      if (!response.ok) {
        throw new Error('Failed to fetch poll');
      }
      
      return await response.json();
    } catch (error) {
      console.error('Error fetching poll:', error);
      // Mock response for development
      const mockPoll = localStorage.getItem('currentPoll');
      const mockAnswers = localStorage.getItem('pollAnswers');
      
      if (mockPoll) {
        return {
          poll: JSON.parse(mockPoll),
          answers: mockAnswers ? JSON.parse(mockAnswers) : [],
        };
      }
      
      return null;
    }
  }

  async submitAnswer(answer: PollAnswer): Promise<void> {
    try {
      const response = await fetch(`${BASE_URL}/answer`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(answer),
      });
      
      if (!response.ok) {
        throw new Error('Failed to submit answer');
      }
    } catch (error) {
      console.error('Error submitting answer:', error);
      // Mock response for development
      const existingAnswers = localStorage.getItem('pollAnswers');
      const answers = existingAnswers ? JSON.parse(existingAnswers) : [];
      
      // Remove previous answer from same student
      const filteredAnswers = answers.filter((a: PollAnswer) => a.student !== answer.student);
      filteredAnswers.push(answer);
      
      localStorage.setItem('pollAnswers', JSON.stringify(filteredAnswers));
    }
  }

  // Development helper to create mock poll
  createMockPoll(poll: Poll): void {
    localStorage.setItem('currentPoll', JSON.stringify(poll));
    localStorage.setItem('pollAnswers', JSON.stringify([]));
  }

  // Development helper to clear mock data
  clearMockData(): void {
    localStorage.removeItem('currentPoll');
    localStorage.removeItem('pollAnswers');
  }
}

export const apiService = new ApiService();