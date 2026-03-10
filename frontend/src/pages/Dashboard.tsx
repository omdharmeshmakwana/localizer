import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/landing/Footer";
import { Button } from "@/components/ui/button";
import { 
  Plus, 
  Video, 
  Clock, 
  Check, 
  AlertCircle,
  MoreHorizontal,
  Play,
  Download,
  Trash2,
  Sparkles,
  ArrowRight
} from "lucide-react";
import { Link } from "react-router-dom";

const mockJobs = [
  {
    id: 1,
    title: "Product Commercial",
    status: "completed",
    location: "Tokyo, Japan",
    language: "Japanese",
    createdAt: "2 hours ago",
    duration: "0:45",
    thumbnail: null,
  },
  {
    id: 2,
    title: "Brand Story Video",
    status: "processing",
    location: "Mumbai, India",
    language: "Hindi",
    createdAt: "5 hours ago",
    duration: "2:30",
    thumbnail: null,
    progress: 65,
  },
  {
    id: 3,
    title: "Tutorial Series Ep.1",
    status: "completed",
    location: "Paris, France",
    language: "French",
    createdAt: "1 day ago",
    duration: "5:12",
    thumbnail: null,
  },
  {
    id: 4,
    title: "Social Media Ad",
    status: "failed",
    location: "Dubai, UAE",
    language: "Arabic",
    createdAt: "2 days ago",
    duration: "0:30",
    thumbnail: null,
    error: "Processing timeout",
  },
];

const statusConfig = {
  completed: {
    icon: Check,
    color: "text-primary",
    bg: "bg-primary/20",
    label: "Completed",
  },
  processing: {
    icon: Clock,
    color: "text-yellow-500",
    bg: "bg-yellow-500/20",
    label: "Processing",
  },
  failed: {
    icon: AlertCircle,
    color: "text-destructive",
    bg: "bg-destructive/20",
    label: "Failed",
  },
};

export default function Dashboard() {
  return (
    <div className="min-h-screen bg-background flex flex-col">
      <Navbar />
      
      <main className="flex-1 pt-24 pb-16">
        <div className="container mx-auto px-4 max-w-6xl">
          {/* Header */}
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
            <div>
              <h1 className="font-display text-3xl md:text-4xl font-bold mb-2">
                Your Projects
              </h1>
              <p className="text-muted-foreground">
                Manage and track all your video localizations
              </p>
            </div>
            <Link to="/create">
              <Button variant="hero" size="lg">
                <Plus className="w-5 h-5 mr-2" />
                New Localization
              </Button>
            </Link>
          </div>

          {/* Stats */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
            <div className="glass rounded-xl p-4 border-primary/20">
              <div className="text-2xl font-bold glow-text">12</div>
              <div className="text-sm text-muted-foreground">Total Projects</div>
            </div>
            <div className="glass rounded-xl p-4 border-primary/20">
              <div className="text-2xl font-bold text-primary">8</div>
              <div className="text-sm text-muted-foreground">Completed</div>
            </div>
            <div className="glass rounded-xl p-4 border-primary/20">
              <div className="text-2xl font-bold text-yellow-500">3</div>
              <div className="text-sm text-muted-foreground">Processing</div>
            </div>
            <div className="glass rounded-xl p-4 border-primary/20">
              <div className="flex items-center gap-2">
                <Sparkles className="w-5 h-5 text-primary" />
                <span className="text-2xl font-bold">47</span>
              </div>
              <div className="text-sm text-muted-foreground">Credits Left</div>
            </div>
          </div>

          {/* Jobs List */}
          <div className="glass rounded-2xl border-primary/20 overflow-hidden">
            <div className="p-4 border-b border-border">
              <h2 className="font-semibold">Recent Projects</h2>
            </div>
            
            <div className="divide-y divide-border">
              {mockJobs.map((job) => {
                const status = statusConfig[job.status as keyof typeof statusConfig];
                const StatusIcon = status.icon;

                return (
                  <div
                    key={job.id}
                    className="p-4 hover:bg-muted/30 transition-colors"
                  >
                    <div className="flex items-center gap-4">
                      {/* Thumbnail */}
                      <div className="w-24 h-14 rounded-lg bg-muted flex items-center justify-center flex-shrink-0">
                        <Video className="w-6 h-6 text-muted-foreground" />
                      </div>

                      {/* Info */}
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-3 mb-1">
                          <h3 className="font-medium truncate">{job.title}</h3>
                          <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs ${status.bg} ${status.color}`}>
                            <StatusIcon className="w-3 h-3" />
                            {status.label}
                          </span>
                        </div>
                        <div className="flex items-center gap-4 text-sm text-muted-foreground">
                          <span>{job.location}</span>
                          <span>•</span>
                          <span>{job.language}</span>
                          <span>•</span>
                          <span>{job.duration}</span>
                        </div>
                        
                        {/* Progress bar for processing */}
                        {job.status === "processing" && job.progress && (
                          <div className="mt-2 h-1 rounded-full bg-muted max-w-xs">
                            <div 
                              className="h-full bg-primary rounded-full transition-all"
                              style={{ width: `${job.progress}%` }}
                            />
                          </div>
                        )}
                        
                        {/* Error message */}
                        {job.status === "failed" && job.error && (
                          <p className="text-sm text-destructive mt-1">{job.error}</p>
                        )}
                      </div>

                      {/* Timestamp */}
                      <div className="text-sm text-muted-foreground hidden md:block">
                        {job.createdAt}
                      </div>

                      {/* Actions */}
                      <div className="flex items-center gap-2">
                        {job.status === "completed" && (
                          <>
                            <Button variant="ghost" size="icon">
                              <Play className="w-4 h-4" />
                            </Button>
                            <Button variant="ghost" size="icon">
                              <Download className="w-4 h-4" />
                            </Button>
                          </>
                        )}
                        {job.status === "failed" && (
                          <Button variant="ghost" size="sm" className="text-primary">
                            Retry
                          </Button>
                        )}
                        <Button variant="ghost" size="icon">
                          <MoreHorizontal className="w-4 h-4" />
                        </Button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Empty State (shown when no jobs) */}
          {/* <div className="glass rounded-2xl border-primary/20 p-12 text-center">
            <div className="w-16 h-16 rounded-2xl bg-muted flex items-center justify-center mx-auto mb-4">
              <Video className="w-8 h-8 text-muted-foreground" />
            </div>
            <h3 className="text-xl font-semibold mb-2">No projects yet</h3>
            <p className="text-muted-foreground mb-6">Start by uploading or generating a video to localize</p>
            <Link to="/create">
              <Button variant="hero">
                Create Your First Project
                <ArrowRight className="w-5 h-5 ml-2" />
              </Button>
            </Link>
          </div> */}
        </div>
      </main>

      <Footer />
    </div>
  );
}
