import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { PollChart } from '@/components/PollChart';
import { CountdownTimer } from '@/components/CountdownTimer';
import { apiService, Poll, PollResults } from '@/services/api';
import { ArrowLeft, Plus, BarChart3, Users, Clock } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';

const Teacher = () => {
  const [pollResults, setPollResults] = useState<PollResults | null>(null);
  const [isCreating, setIsCreating] = useState(false);
  const [formData, setFormData] = useState({
    question: '',
    options: '',
    timeLimit: 60
  });
  const { toast } = useToast();

  useEffect(() => {
    fetchPoll();
    const interval = setInterval(fetchPoll, 2000);
    return () => clearInterval(interval);
  }, []);

  const fetchPoll = async () => {
    try {
      const data = await apiService.getPoll();
      setPollResults(data);
    } catch (error) {
      console.error('Error fetching poll:', error);
    }
  };

  const handleCreatePoll = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!formData.question.trim() || !formData.options.trim()) {
      toast({
        title: "Missing Information",
        description: "Please provide both question and options.",
        variant: "destructive"
      });
      return;
    }

    const options = formData.options
      .split('\n')
      .map(opt => opt.trim())
      .filter(opt => opt.length > 0);

    if (options.length < 2) {
      toast({
        title: "Not Enough Options",
        description: "Please provide at least 2 options.",
        variant: "destructive"
      });
      return;
    }

    setIsCreating(true);
    try {
      const poll = await apiService.createPoll({
        question: formData.question,
        options,
        timeLimit: formData.timeLimit
      });

      // For development, store in localStorage
      apiService.createMockPoll({
        ...poll,
        startTime: new Date().toISOString(),
        isActive: true
      });

      setFormData({ question: '', options: '', timeLimit: 60 });
      await fetchPoll();
      
      toast({
        title: "Poll Created",
        description: "Your poll is now live for students!",
      });
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to create poll. Please try again.",
        variant: "destructive"
      });
    } finally {
      setIsCreating(false);
    }
  };

  const handleTimeUp = () => {
    if (pollResults?.poll) {
      const updatedPoll = { ...pollResults.poll, isActive: false };
      localStorage.setItem('currentPoll', JSON.stringify(updatedPoll));
      fetchPoll();
    }
  };

  const isActivePoll = pollResults?.poll?.isActive && pollResults?.poll?.startTime;
  const totalVotes = pollResults?.answers?.length || 0;

  return (
    <div className="min-h-screen bg-gradient-teacher">
      <div className="bg-teacher-primary/95 backdrop-blur-sm border-b border-teacher-accent/20">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <Button variant="ghost" asChild className="text-teacher-primary-foreground hover:bg-teacher-secondary/20">
                <Link to="/">
                  <ArrowLeft className="h-4 w-4 mr-2" />
                  Back to Home
                </Link>
              </Button>
              <h1 className="text-2xl font-bold text-teacher-primary-foreground">Teacher Dashboard</h1>
            </div>
          </div>
        </div>
      </div>

      <div className="container mx-auto px-4 py-8">
        <div className="grid lg:grid-cols-2 gap-8">
          {/* Poll Creation Form */}
          <Card className="border-teacher-accent/20">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-teacher-primary">
                <Plus className="h-5 w-5" />
                Create New Poll
              </CardTitle>
              <CardDescription>
                Create interactive polls for your students
              </CardDescription>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleCreatePoll} className="space-y-6">
                <div className="space-y-2">
                  <Label htmlFor="question">Question</Label>
                  <Input
                    id="question"
                    placeholder="Enter your poll question..."
                    value={formData.question}
                    onChange={(e) => setFormData(prev => ({ ...prev, question: e.target.value }))}
                    className="border-teacher-accent/30 focus:border-teacher-accent"
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="options">Options (one per line)</Label>
                  <Textarea
                    id="options"
                    placeholder="Option 1&#10;Option 2&#10;Option 3"
                    value={formData.options}
                    onChange={(e) => setFormData(prev => ({ ...prev, options: e.target.value }))}
                    className="border-teacher-accent/30 focus:border-teacher-accent min-h-24"
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="timeLimit">Time Limit (seconds)</Label>
                  <Input
                    id="timeLimit"
                    type="number"
                    min="10"
                    max="300"
                    value={formData.timeLimit}
                    onChange={(e) => setFormData(prev => ({ ...prev, timeLimit: parseInt(e.target.value) || 60 }))}
                    className="border-teacher-accent/30 focus:border-teacher-accent"
                  />
                </div>

                <Button
                  type="submit"
                  disabled={isCreating || !!isActivePoll}
                  className="w-full bg-teacher-accent hover:bg-teacher-accent/80 text-white"
                >
                  {isCreating ? 'Creating...' : isActivePoll ? 'Poll Active' : 'Create Poll'}
                </Button>
              </form>
            </CardContent>
          </Card>

          {/* Current Poll & Results */}
          <Card className="border-teacher-accent/20">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-teacher-primary">
                <BarChart3 className="h-5 w-5" />
                Live Poll Results
              </CardTitle>
              <CardDescription>
                Real-time results from your active poll
              </CardDescription>
            </CardHeader>
            <CardContent>
              {pollResults?.poll ? (
                <div className="space-y-6">
                  <div className="p-4 bg-teacher-secondary/10 rounded-lg border border-teacher-accent/20">
                    <h3 className="font-semibold text-lg mb-2 text-teacher-primary">
                      {pollResults.poll.question}
                    </h3>
                    <div className="flex items-center gap-4 text-sm text-muted-foreground">
                      <div className="flex items-center gap-1">
                        <Users className="h-4 w-4" />
                        <span>{totalVotes} votes</span>
                      </div>
                      {isActivePoll && pollResults.poll.startTime && (
                        <CountdownTimer
                          startTime={pollResults.poll.startTime}
                          timeLimit={pollResults.poll.timeLimit}
                          onTimeUp={handleTimeUp}
                          className="text-teacher-accent"
                        />
                      )}
                    </div>
                  </div>

                  <div className="space-y-3">
                    <h4 className="font-medium text-teacher-primary">Options:</h4>
                    {pollResults.poll.options.map((option, index) => {
                      const votes = pollResults.answers.filter(a => a.option === option).length;
                      const percentage = totalVotes > 0 ? (votes / totalVotes) * 100 : 0;
                      
                      return (
                        <div key={index} className="space-y-2">
                          <div className="flex justify-between text-sm">
                            <span className="text-teacher-primary">{option}</span>
                            <span className="text-muted-foreground">{votes} votes ({percentage.toFixed(1)}%)</span>
                          </div>
                          <div className="w-full bg-secondary rounded-full h-2">
                            <div
                              className="bg-teacher-accent h-2 rounded-full transition-all duration-500"
                              style={{ width: `${percentage}%` }}
                            />
                          </div>
                        </div>
                      );
                    })}
                  </div>

                  {totalVotes > 0 && (
                    <div className="h-64">
                      <PollChart
                        options={pollResults.poll.options}
                        answers={pollResults.answers}
                        className="h-full"
                      />
                    </div>
                  )}
                </div>
              ) : (
                <div className="text-center py-12">
                  <Clock className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                  <p className="text-muted-foreground">No active poll. Create one to get started!</p>
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
};

export default Teacher;