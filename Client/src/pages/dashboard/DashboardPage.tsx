import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Plus, BarChart3, Users, Clock, Link2, Trash2, Lock, Globe, Eye } from "lucide-react";
import { Button } from "../../components/ui/button";
import { Card, CardContent, Badge, Separator } from "../../components/ui/index";
import { useAuthStore } from "../../store/auth.store";
import { api } from "../../lib/api";
import { toast } from "../../components/ui/toast";
import { formatDate, copyToClipboard, timeAgo } from "../../lib/utils";

interface Poll {
  id: string;
  title: string;
  description?: string;
  isPublished: boolean;
  isClosed: boolean;
  isAnonymous: boolean;
  requireAuth: boolean;
  expiresAt?: string;
  createdAt: string;
  questions: { id: string }[];
}

export default function DashboardPage() {
  const { user } = useAuthStore();
  const navigate = useNavigate();
  const [polls, setPolls] = useState<Poll[]>([]);
  const [loading, setLoading] = useState(true);
  const [totalVotes, setTotalVotes] = useState(0);

  
  useEffect(() => {
    fetchPolls();
  }, []);

  const fetchPolls = async () => {
    try {
      const { data } = await api.get("/polls/me");
      setPolls(data.rows || []);
    } catch {
      toast.error("Failed to load polls");
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (pollId: string) => {
    if (!confirm("Delete this poll?")) return;
    try {
      await api.delete(`/polls/${pollId}`);
      setPolls((p) => p.filter((poll) => poll.id !== pollId));
      toast.success("Poll deleted");
    } catch (err: any) {
      toast.error(err.response?.data?.message || "Failed to delete");
    }
  };

  const handleCopyLink = (pollId: string) => {
    copyToClipboard(`${window.location.origin}/poll/${pollId}`);
    toast.success("Link copied!");
  };

  const getPollStatus = (poll: Poll) => {
    if (poll.isClosed) return { label: "Closed", variant: "secondary" as const };
    if (!poll.isPublished) return { label: "Draft", variant: "outline" as const };
    if (poll.expiresAt && new Date(poll.expiresAt) < new Date())
      return { label: "Expired", variant: "warning" as const };
    return { label: "Live", variant: "success" as const };
  };

  if (loading) {
    return (
      <div className="max-w-6xl mx-auto px-4 py-12">
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {[...Array(3)].map((_, i) => (
            <div key={i} className="h-48 rounded-xl bg-muted animate-pulse" />
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto px-4 py-10">
      {/* Header */}
      <div className="mb-10 flex flex-col gap-6 rounded-3xl bg-background/60 backdrop-blur-md p-6 shadow-sm md:flex-row md:items-center md:justify-between">
        {/* Left Content */}
        <div className="space-y-2">
          <div className="flex items-center gap-3">
            <div>
              <h1 className="font-display text-3xl font-bold tracking-tight text-foreground">
                Welcome, {user?.name?.split(" ")[0]}
                <span className="text-4xl ml-2 inline-block animate-waving-hand">👋🏻</span>
              </h1>

              <p className="mt-1 text-sm text-muted-foreground">
                Manage your polls, monitor engagement, and track analytics from your dashboard.
              </p>
            </div>
          </div>

          {/* Optional Stats / Status */}
          <div className="flex flex-wrap items-center gap-3 pt-2 text-xs text-muted-foreground">
            <span className="rounded-full border px-3 py-1 bg-muted/40">Real-time Insights</span>
            <span className="rounded-full border px-3 py-1 bg-muted/40">Secure Polling</span>
            <span className="rounded-full border px-3 py-1 bg-muted/40">Team Collaboration</span>
          </div>
        </div>

        {/* Right Action */}
        <div className="flex items-center gap-3">
          
          <Button variant="outline" size="lg" className="rounded-xl"
          onClick={() => navigate(`/polls/${polls[0].id}/analytics`)}>
            View Analytics
          </Button>

          <Button
            onClick={() => navigate("/polls/create")}
            size="lg"
            className="
        rounded-xl px-5 shadow-md
        hover:shadow-lg transition-all duration-200
      "
          >
            <Plus className="mr-2 h-4 w-4" />
            Create New Poll
          </Button>
        </div>
      </div>

      {/* Stats strip */}
      <div className="grid grid-cols-3 gap-4 mb-8">
        {[
          { label: "Total Polls", value: polls.length, icon: BarChart3 },
          {
            label: "Live Polls",
            value: polls.filter((p) => p.isPublished && !p.isClosed).length,
            icon: Globe,
          },
          { label: "Drafts", value: polls.filter((p) => !p.isPublished).length, icon: Clock },
        ].map((stat) => (
          <Card key={stat.label} className="p-4 glass-card relative overflow-hidden group">
            <div className="absolute inset-0 bg-gradient-to-br from-primary/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
            <div className="flex items-center gap-3 relative z-10">
              <div className="h-10 w-10 rounded-xl bg-primary/10 flex items-center justify-center">
                <stat.icon className="h-5 w-5 text-primary" />
              </div>
              <div>
                <p className="text-2xl font-bold tracking-tight">{stat.value}</p>
                <p className="text-xs text-muted-foreground font-medium uppercase tracking-wider">
                  {stat.label}
                </p>
              </div>
            </div>
          </Card>
        ))}
      </div>

      {/* Poll list */}
      {polls.length === 0 ? (
        <Card className="p-16 text-center glass-card border-dashed border-2 border-muted-foreground/20">
          <div className="h-20 w-20 rounded-full bg-primary/10 flex items-center justify-center mx-auto mb-6 shadow-inner">
            <BarChart3 className="h-10 w-10 text-primary" />
          </div>
          <h3 className="font-display font-semibold text-2xl mb-2">No polls yet</h3>
          <p className="text-muted-foreground mb-8 max-w-sm mx-auto">
            Ready to gather some insights? Create your very first poll and start collecting
            responses instantly.
          </p>
          <Button
            onClick={() => navigate("/polls/create")}
            size="lg"
            className="shadow-lg shadow-primary/20"
          >
            <Plus className="h-5 w-5 mr-2" /> Create your first poll
          </Button>
        </Card>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {polls.map((poll) => {
            const status = getPollStatus(poll);
            return (
              <Card
                key={poll.id}
                className="flex flex-col glass-card card-hover cursor-pointer group relative overflow-hidden"
                onClick={() => navigate(`/polls/${poll.id}/analytics`)}
              >
                <div className="absolute top-0 left-0 w-1 h-full bg-gradient-to-b from-primary to-violet-500 opacity-50 group-hover:opacity-100 transition-opacity" />
                <CardContent className="p-6 flex flex-col h-full relative z-10 pl-7">
                  <div className="flex items-start justify-between gap-2 mb-4">
                    <Badge variant={status.variant} className="shadow-sm">
                      {status.label}
                    </Badge>
                    <div
                      className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-all transform translate-x-2 group-hover:translate-x-0"
                      onClick={(e) => e.stopPropagation()}
                    >
                      <Button
                        variant="secondary"
                        size="icon"
                        className="h-8 w-8 rounded-full shadow-sm"
                        onClick={() => handleCopyLink(poll.id)}
                      >
                        <Link2 className="h-4 w-4" />
                      </Button>
                      <Button
                        variant="destructive"
                        size="icon"
                        className="h-8 w-8 rounded-full shadow-sm bg-destructive/10 text-destructive hover:bg-destructive hover:text-white"
                        onClick={() => handleDelete(poll.id)}
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>

                  <h3 className="font-display font-semibold text-lg leading-snug mb-2 line-clamp-2 flex-1 group-hover:text-primary transition-colors">
                    {poll.title}
                  </h3>
                  {poll.description && (
                    <p className="text-sm text-muted-foreground line-clamp-2 mb-4">
                      {poll.description}
                    </p>
                  )}

                  <Separator className="my-4 opacity-50" />

                  <div className="flex items-center gap-4 text-xs font-medium text-muted-foreground">
                    <span className="flex items-center gap-1.5">
                      <BarChart3 className="h-3.5 w-3.5 text-primary/70" />
                      {poll.questions?.length || 0} qs
                    </span>
                    <span className="flex items-center gap-1.5">
                      {poll.isAnonymous ? (
                        <Users className="h-3.5 w-3.5 text-violet-500/70" />
                      ) : (
                        <Lock className="h-3.5 w-3.5 text-amber-500/70" />
                      )}
                      {poll.isAnonymous ? "Anon" : "Auth"}
                    </span>
                    <span className="ml-auto flex items-center gap-1.5">
                      <Clock className="h-3.5 w-3.5 opacity-70" />
                      {timeAgo(poll.createdAt)}
                    </span>
                  </div>

                  {poll.expiresAt && (
                    <div className="mt-3 text-xs font-medium text-warning flex items-center gap-1.5 bg-warning/10 w-fit px-2 py-1 rounded-md">
                      <Clock className="h-3 w-3" /> Expires {formatDate(poll.expiresAt)}
                    </div>
                  )}
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
}
