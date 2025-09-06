import { Link } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Users, GraduationCap } from 'lucide-react';

const Index = () => {
  return (
    <div className="min-h-screen bg-gradient-to-br from-background via-secondary/50 to-accent/20">
      <div className="container mx-auto px-4 py-16">
        <div className="text-center mb-12">
          <h1 className="text-4xl md:text-6xl font-bold bg-gradient-poll bg-clip-text text-transparent mb-4">
            Live Polling System
          </h1>
          <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
            Real-time polling platform for interactive learning and engagement. 
            Choose your role to get started.
          </p>
        </div>

        <div className="grid md:grid-cols-2 gap-8 max-w-4xl mx-auto">
          <Card className="group hover:shadow-xl transition-all duration-300 hover:scale-105 border-teacher-accent/20 hover:border-teacher-accent">
            <CardHeader className="text-center pb-4">
              <div className="w-16 h-16 bg-gradient-teacher rounded-full flex items-center justify-center mx-auto mb-4 group-hover:scale-110 transition-transform">
                <GraduationCap className="h-8 w-8 text-teacher-primary-foreground" />
              </div>
              <CardTitle className="text-2xl text-teacher-primary">Teacher Portal</CardTitle>
              <CardDescription className="text-lg">
                Create polls, manage sessions, and view real-time results
              </CardDescription>
            </CardHeader>
            <CardContent className="text-center">
              <ul className="text-sm text-muted-foreground mb-6 space-y-2">
                <li>• Create interactive polls</li>
                <li>• Set custom time limits</li>
                <li>• View live results</li>
                <li>• Manage poll sessions</li>
              </ul>
              <Button asChild size="lg" className="w-full bg-teacher-primary hover:bg-teacher-secondary text-teacher-primary-foreground">
                <Link to="/teacher">Enter as Teacher</Link>
              </Button>
            </CardContent>
          </Card>

          <Card className="group hover:shadow-xl transition-all duration-300 hover:scale-105 border-student-accent/20 hover:border-student-accent">
            <CardHeader className="text-center pb-4">
              <div className="w-16 h-16 bg-gradient-student rounded-full flex items-center justify-center mx-auto mb-4 group-hover:scale-110 transition-transform">
                <Users className="h-8 w-8 text-student-primary-foreground" />
              </div>
              <CardTitle className="text-2xl text-student-primary">Student Portal</CardTitle>
              <CardDescription className="text-lg">
                Participate in polls and see results in real-time
              </CardDescription>
            </CardHeader>
            <CardContent className="text-center">
              <ul className="text-sm text-muted-foreground mb-6 space-y-2">
                <li>• Join active polls</li>
                <li>• Submit your answers</li>
                <li>• See live results</li>
                <li>• Track time remaining</li>
              </ul>
              <Button asChild size="lg" className="w-full bg-student-primary hover:bg-student-accent text-student-primary-foreground">
                <Link to="/student">Enter as Student</Link>
              </Button>
            </CardContent>
          </Card>
        </div>

        <div className="text-center mt-12">
          <p className="text-sm text-muted-foreground">
            Built with React, TypeScript, and Tailwind CSS
          </p>
        </div>
      </div>
    </div>
  );
};

export default Index;