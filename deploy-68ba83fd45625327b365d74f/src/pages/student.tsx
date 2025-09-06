import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { PollChart } from '@/components/PollChart';
import { CountdownTimer } from '@/components/CountdownTimer';
import { apiService, PollResults } from '@/services/api';
import { ArrowLeft, User, Vote, BarChart3, Clock } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';

const Student = () => {
  const [studentName, setStudentName] = useState('');
  const [isNameSet, setIsNameSet] = useState(false);
  const [pollResults, setPollResults] = useState<PollResults | null>(null);
  const [selectedOption, setSelectedOption] = useState('');
  const [hasAnswered, setHasAnswered] = useState(false);
  const [showResults, setShowResults] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const { toast } = useToast();

  useEffect(() => {
    // Check for existing student name in session
    const existingName = sessionStorage.getItem('studentName');
    if (existingName) {
      setStudentName(existingName);
      setIsNameSet(true);
    }
  }, []);

  useEffect(() => {
    if (isNameSet) {
      fetchPoll();
      const interval = setInterval(fetchPoll, 2000);
      return () => clearInterval(interval);
    }
  }, [isNameSet]);

  useEffect(() => {
    // Check if student has already answered this poll
    if (pollResults?.poll && pollResults?.answers && studentName) {
      const hasStudentAnswered = pollResults.answers.some(answer => answer.student === studentName);
      setHasAnswered(hasStudentAnswered);
      
      if (hasStudentAnswered) {
        setShowResults(true);
      }
    }
  }, [pollResults, studentName]);

  const fetchPoll = async () => {
    try {
      const data = await apiService.getPoll();
      setPollResults(data);
    } catch (error) {
      console.error('Error fetching poll:', error);
    }
  };

  const handleSetName = (e: React.FormEvent) => {
    e.preventDefault();
    if (studentName.trim()) {
      sessionStorage.setItem('studentName', studentName.trim());
      setIsNameSet(true);
      toast({
        title: "Welcome!",
        description: `Hello ${studentName.trim()}! Looking for active polls...`,
      });
    }
  };

  const handleSubmitAnswer = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!selectedOption) {
      toast({
        title: "No Option Selected",
        description: "Please select an option before submitting.",
        variant: "destructive"
      });
      return;
    }

    setIsSubmitting(true);
    try {
      await apiService.submitAnswer({
        student: studentName,
        option: selectedOption
      });

      setHasAnswered(true);
      setShowResults(true);
      await fetchPoll();
      
      toast({
        title: "Answer Submitted",
        description: "Your response has been recorded!",
      });
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to submit answer. Please try again.",
        variant: "destructive"
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleTimeUp = () => {
    setShowResults(true);
    toast({
      title: "Time's Up!",
      description: "The poll has ended. Showing results...",
    });
  };

  const isActivePoll = pollResults?.poll?.isActive && pollResults?.poll?.startTime;
  const totalVotes = pollResults?.answers?.length || 0;

  if (!isNameSet) {
    return (
      <div className="min-h-screen bg-gradient-student flex items-center justify-center p-4">
        <Card className="w-full max-w-md border-student-accent/20">
          <CardHeader className="text-center">
            <div className="w-16 h-16 bg-gradient-student rounded-full flex items-center justify-center mx-auto mb-4">
              <User className="h-8 w-8 text-student-primary-foreground" />
            </div>
            <CardTitle className="text-2xl text-student-primary">Welcome Student!</CardTitle>
            <CardDescription>Please enter your name to participate in polls</CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSetName} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="name">Your Name</Label>
                <Input
                  id="name"
                  placeholder="Enter your name..."
                  value={studentName}
                  onChange={(e) => setStudentName(e.target.value)}
                  className="border-student-accent/30 focus:border-student-accent"
                />
              </div>
              <Button type="submit" className="w-full bg-student-primary hover:bg-student-accent text-student-primary-foreground">
                Continue
              </Button>
            </form>
            <div className="mt-4 text-center">
              <Button variant="ghost" asChild className="text-student-primary hover:bg-student-secondary/20">
                <Link to="/">
                  <ArrowLeft className="h-4 w-4 mr-2" />
                  Back to Home
                </Link>
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-student">
      <div className="bg-student-primary/10 backdrop-blur-sm border-b border-student-accent/20">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <Button variant="ghost" asChild className="text-student-primary hover:bg-student-secondary/20">
                <Link to="/">
                  <ArrowLeft className="h-4 w-4 mr-2" />
                  Back to Home
                </Link>
              </Button>
              <h1 className="text-2xl font-bold text-student-primary">Student Portal</h1>
            </div>
            <div className="flex items-center gap-2 text-student-primary">
              <User className="h-5 w-5" />
              <span className="font-medium">{studentName}</span>
            </div>
          </div>
        </div>
      </div>

      <div className="container mx-auto px-4 py-8">
        {pollResults?.poll ? (
          <div className="grid lg:grid-cols-2 gap-8">
            {/* Poll Question & Options */}
            <Card className="border-student-accent/20">
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-student-primary">
                  <Vote className="h-5 w-5" />
                  Current Poll
                </CardTitle>
                {isActivePoll && pollResults.poll.startTime && (
                  <div className="flex items-center justify-between">
                    <CardDescription>Select your answer below</CardDescription>
                    <CountdownTimer
                      startTime={pollResults.poll.startTime}
                      timeLimit={pollResults.poll.timeLimit}
                      onTimeUp={handleTimeUp}
                      className="text-student-accent"
                    />
                  </div>
                )}
              </CardHeader>
              <CardContent>
                <div className="space-y-6">
                  <div className="p-4 bg-student-secondary/50 rounded-lg border border-student-accent/20">
                    <h3 className="text-lg font-semibold text-student-primary mb-2">
                      {pollResults.poll.question}
                    </h3>
                    <div className="flex items-center gap-2 text-sm text-muted-foreground">
                      <span>{totalVotes} students have answered</span>
                    </div>
                  </div>

                  {!showResults && isActivePoll ? (
                    <form onSubmit={handleSubmitAnswer} className="space-y-4">
                      <RadioGroup
                        value={selectedOption}
                        onValueChange={setSelectedOption}
                        className="space-y-3"
                      >
                        {pollResults.poll.options.map((option, index) => (
                          <div key={index} className="flex items-center space-x-3 p-3 rounded-lg border border-student-accent/20 hover:bg-student-secondary/30 transition-colors">
                            <RadioGroupItem
                              value={option}
                              id={`option-${index}`}
                              className="border-student-accent text-student-accent"
                            />
                            <Label
                              htmlFor={`option-${index}`}
                              className="flex-1 cursor-pointer text-student-primary"
                            >
                              {option}
                            </Label>
                          </div>
                        ))}
                      </RadioGroup>

                      <Button
                        type="submit"
                        disabled={!selectedOption || isSubmitting || hasAnswered}
                        className="w-full bg-student-primary hover:bg-student-accent text-student-primary-foreground"
                      >
                        {isSubmitting ? 'Submitting...' : hasAnswered ? 'Already Answered' : 'Submit Answer'}
                      </Button>
                    </form>
                  ) : (
                    <div className="text-center py-8">
                      <BarChart3 className="h-12 w-12 text-student-accent mx-auto mb-4" />
                      <p className="text-lg font-medium text-student-primary mb-2">
                        {hasAnswered ? 'Thank you for your response!' : 'Poll has ended'}
                      </p>
                      <p className="text-muted-foreground">
                        View the results in the chart →
                      </p>
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>

            {/* Results */}
            <Card className="border-student-accent/20">
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-student-primary">
                  <BarChart3 className="h-5 w-5" />
                  Poll Results
                </CardTitle>
                <CardDescription>
                  {showResults ? 'Live results' : 'Results will appear after you submit your answer'}
                </CardDescription>
              </CardHeader>
              <CardContent>
                {showResults ? (
                  <div className="space-y-6">
                    <div className="space-y-3">
                      {pollResults.poll.options.map((option, index) => {
                        const votes = pollResults.answers.filter(a => a.option === option).length;
                        const percentage = totalVotes > 0 ? (votes / totalVotes) * 100 : 0;
                        const isSelected = hasAnswered && pollResults.answers.some(a => a.student === studentName && a.option === option);
                        
                        return (
                          <div key={index} className="space-y-2">
                            <div className="flex justify-between text-sm">
                              <span className={`${isSelected ? 'font-bold text-student-primary' : 'text-student-primary'}`}>
                                {option} {isSelected && '(Your answer)'}
                              </span>
                              <span className="text-muted-foreground">{votes} votes ({percentage.toFixed(1)}%)</span>
                            </div>
                            <div className="w-full bg-secondary rounded-full h-2">
                              <div
                                className={`h-2 rounded-full transition-all duration-500 ${
                                  isSelected ? 'bg-student-primary' : 'bg-student-accent'
                                }`}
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
                    <p className="text-muted-foreground">Submit your answer to see results</p>
                  </div>
                )}
              </CardContent>
            </Card>
          </div>
        ) : (
          <Card className="border-student-accent/20">
            <CardContent className="text-center py-12">
              <Clock className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
              <h3 className="text-lg font-semibold text-student-primary mb-2">No Active Poll</h3>
              <p className="text-muted-foreground">
                Waiting for your teacher to create a poll...
              </p>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
};

export default Student;