import { Layout } from "@/components/Layout";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useAuth } from "@/hooks/use-auth";
import {
  useAllTemplates,
  useAllUsers,
  useApproveTemplate,
  useDeleteTemplate,
  useIsAdmin,
  usePendingTemplates,
  useUpdateUserRole,
} from "@/hooks/use-backend";
import type { Template, UserProfile, UserRole } from "@/lib/types";
import { cn } from "@/lib/utils";
import {
  AlertTriangle,
  CheckCircle,
  Download,
  FileVideo,
  Loader2,
  Lock,
  Shield,
  Trash2,
  Users,
  XCircle,
} from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";

// ── Helpers ───────────────────────────────────────────────────────────────────

function timeAgo(ts: bigint): string {
  const diff = Date.now() - Number(ts / 1_000_000n);
  const mins = Math.floor(diff / 60000);
  if (mins < 60) return `${mins}m ago`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs}h ago`;
  return `${Math.floor(hrs / 24)}d ago`;
}

function formatCount(n: bigint): string {
  const v = Number(n);
  if (v >= 1_000_000) return `${(v / 1_000_000).toFixed(1)}M`;
  if (v >= 1_000) return `${(v / 1_000).toFixed(1)}K`;
  return String(v);
}

const ROLE_LABELS: Record<string, string> = {
  Free: "Free",
  Pro: "Pro",
  Lifetime: "Lifetime",
  Creator: "Creator",
  Admin: "Admin",
};

const ROLE_COLORS: Record<string, string> = {
  Admin: "bg-secondary/20 text-secondary border-secondary/30",
  Creator: "bg-primary/20 text-primary border-primary/30",
  Pro: "bg-chart-3/20 text-chart-3 border-chart-3/30",
  Lifetime: "bg-chart-4/20 text-chart-4 border-chart-4/30",
  Free: "bg-muted text-muted-foreground border-border",
};

// ── Metric Card ───────────────────────────────────────────────────────────────

interface MetricCardProps {
  label: string;
  value: string | number;
  icon: React.ReactNode;
  glow?: "primary" | "secondary" | "warning" | "success";
  loading?: boolean;
}

function MetricCard({ label, value, icon, glow, loading }: MetricCardProps) {
  const glowClass =
    glow === "primary"
      ? "border-primary/30 bg-primary/5"
      : glow === "secondary"
        ? "border-secondary/30 bg-secondary/5"
        : glow === "warning"
          ? "border-chart-3/30 bg-chart-3/5"
          : "border-chart-4/30 bg-chart-4/5";

  return (
    <div
      className={cn(
        "glass rounded-xl p-5 border flex items-center gap-4 transition-smooth",
        glowClass,
      )}
    >
      <div
        className={cn(
          "w-12 h-12 rounded-lg flex items-center justify-center flex-shrink-0",
          glow === "primary"
            ? "bg-primary/15"
            : glow === "secondary"
              ? "bg-secondary/15"
              : glow === "warning"
                ? "bg-chart-3/15"
                : "bg-chart-4/15",
        )}
      >
        {icon}
      </div>
      <div className="min-w-0">
        <p className="text-xs text-muted-foreground uppercase tracking-widest font-mono">
          {label}
        </p>
        {loading ? (
          <Skeleton className="h-7 w-16 mt-1" />
        ) : (
          <p className="text-2xl font-display font-bold text-foreground mt-0.5">
            {value}
          </p>
        )}
      </div>
    </div>
  );
}

// ── Pending Approvals Tab ─────────────────────────────────────────────────────

function PendingTab() {
  const { data: templates = [], isLoading } = usePendingTemplates();
  const approveMut = useApproveTemplate();
  const deleteMut = useDeleteTemplate();

  async function handleApprove(t: Template) {
    try {
      await approveMut.mutateAsync(t.id);
      toast.success(`"${t.title}" approved!`);
    } catch {
      toast.error("Failed to approve template.");
    }
  }

  async function handleReject(t: Template) {
    try {
      await deleteMut.mutateAsync(t.id);
      toast.success(`"${t.title}" rejected and removed.`);
    } catch {
      toast.error("Failed to reject template.");
    }
  }

  if (isLoading) {
    return (
      <div data-ocid="admin.pending.loading_state" className="space-y-3 py-4">
        {[1, 2, 3].map((i) => (
          <Skeleton key={i} className="h-14 w-full rounded-lg" />
        ))}
      </div>
    );
  }

  if (templates.length === 0) {
    return (
      <div
        data-ocid="admin.pending.empty_state"
        className="flex flex-col items-center justify-center py-20 text-center"
      >
        <CheckCircle className="w-12 h-12 text-chart-4 mb-4 opacity-60" />
        <p className="text-lg font-display font-semibold text-foreground">
          All caught up!
        </p>
        <p className="text-sm text-muted-foreground mt-1">
          No templates pending review.
        </p>
      </div>
    );
  }

  return (
    <div className="glass rounded-xl border border-primary/15 overflow-hidden">
      <Table>
        <TableHeader>
          <TableRow className="border-b border-primary/15 hover:bg-transparent">
            <TableHead className="text-muted-foreground font-mono text-xs uppercase tracking-widest">
              Title
            </TableHead>
            <TableHead className="text-muted-foreground font-mono text-xs uppercase tracking-widest">
              Category
            </TableHead>
            <TableHead className="text-muted-foreground font-mono text-xs uppercase tracking-widest">
              Submitted
            </TableHead>
            <TableHead className="text-right text-muted-foreground font-mono text-xs uppercase tracking-widest">
              Actions
            </TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {templates.map((t, i) => (
            <TableRow
              key={t.id.toString()}
              data-ocid={`admin.pending.item.${i + 1}`}
              className="border-b border-primary/10 hover:bg-primary/5 transition-colors"
            >
              <TableCell className="font-medium text-foreground max-w-[200px] truncate">
                {t.title}
              </TableCell>
              <TableCell>
                <Badge
                  variant="outline"
                  className="text-xs border-border text-muted-foreground"
                >
                  {t.category}
                </Badge>
              </TableCell>
              <TableCell className="text-muted-foreground text-sm font-mono">
                {timeAgo(t.createdAt)}
              </TableCell>
              <TableCell className="text-right">
                <div className="flex items-center justify-end gap-2">
                  <Button
                    type="button"
                    size="sm"
                    data-ocid={`admin.pending.approve_button.${i + 1}`}
                    onClick={() => handleApprove(t)}
                    disabled={
                      approveMut.isPending && approveMut.variables === t.id
                    }
                    className="bg-chart-4/20 hover:bg-chart-4/30 text-chart-4 border border-chart-4/30 h-8 px-3 text-xs transition-smooth"
                  >
                    {approveMut.isPending && approveMut.variables === t.id ? (
                      <Loader2 className="w-3 h-3 animate-spin" />
                    ) : (
                      <CheckCircle className="w-3 h-3 mr-1" />
                    )}
                    Approve
                  </Button>
                  <Button
                    type="button"
                    size="sm"
                    variant="destructive"
                    data-ocid={`admin.pending.delete_button.${i + 1}`}
                    onClick={() => handleReject(t)}
                    disabled={
                      deleteMut.isPending && deleteMut.variables === t.id
                    }
                    className="h-8 px-3 text-xs opacity-80 hover:opacity-100 transition-smooth"
                  >
                    {deleteMut.isPending && deleteMut.variables === t.id ? (
                      <Loader2 className="w-3 h-3 animate-spin" />
                    ) : (
                      <XCircle className="w-3 h-3 mr-1" />
                    )}
                    Reject
                  </Button>
                </div>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  );
}

// ── All Templates Tab ─────────────────────────────────────────────────────────

function AllTemplatesTab() {
  const { data: templates = [], isLoading } = useAllTemplates();
  const deleteMut = useDeleteTemplate();
  const [search, setSearch] = useState("");

  const filtered = templates.filter(
    (t) =>
      t.title.toLowerCase().includes(search.toLowerCase()) ||
      t.category.toLowerCase().includes(search.toLowerCase()),
  );

  async function handleDelete(t: Template) {
    try {
      await deleteMut.mutateAsync(t.id);
      toast.success(`"${t.title}" deleted.`);
    } catch {
      toast.error("Failed to delete template.");
    }
  }

  return (
    <div className="space-y-4">
      <div className="relative">
        <Input
          data-ocid="admin.templates.search_input"
          placeholder="Search by title or category…"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="glass border-primary/20 focus:border-primary/50 bg-card/50 pl-4 h-10 text-sm"
        />
      </div>

      {isLoading ? (
        <div data-ocid="admin.templates.loading_state" className="space-y-3">
          {[1, 2, 3, 4].map((i) => (
            <Skeleton key={i} className="h-14 w-full rounded-lg" />
          ))}
        </div>
      ) : filtered.length === 0 ? (
        <div
          data-ocid="admin.templates.empty_state"
          className="flex flex-col items-center justify-center py-16 text-center"
        >
          <FileVideo className="w-12 h-12 text-muted-foreground mb-4 opacity-40" />
          <p className="text-muted-foreground">
            {search ? "No templates match your search." : "No templates yet."}
          </p>
        </div>
      ) : (
        <div className="glass rounded-xl border border-primary/15 overflow-hidden">
          <Table>
            <TableHeader>
              <TableRow className="border-b border-primary/15 hover:bg-transparent">
                <TableHead className="text-muted-foreground font-mono text-xs uppercase tracking-widest">
                  Title
                </TableHead>
                <TableHead className="text-muted-foreground font-mono text-xs uppercase tracking-widest">
                  Category
                </TableHead>
                <TableHead className="text-muted-foreground font-mono text-xs uppercase tracking-widest">
                  Status
                </TableHead>
                <TableHead className="text-muted-foreground font-mono text-xs uppercase tracking-widest text-right">
                  Downloads
                </TableHead>
                <TableHead className="text-right text-muted-foreground font-mono text-xs uppercase tracking-widest">
                  Actions
                </TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filtered.map((t, i) => (
                <TableRow
                  key={t.id.toString()}
                  data-ocid={`admin.templates.item.${i + 1}`}
                  className="border-b border-primary/10 hover:bg-primary/5 transition-colors"
                >
                  <TableCell className="font-medium text-foreground max-w-[180px] truncate">
                    {t.title}
                  </TableCell>
                  <TableCell>
                    <Badge
                      variant="outline"
                      className="text-xs border-border text-muted-foreground"
                    >
                      {t.category}
                    </Badge>
                  </TableCell>
                  <TableCell>
                    {t.isApproved ? (
                      <Badge className="text-xs bg-chart-4/20 text-chart-4 border border-chart-4/30">
                        Approved
                      </Badge>
                    ) : (
                      <Badge className="text-xs bg-chart-3/20 text-chart-3 border border-chart-3/30">
                        Pending
                      </Badge>
                    )}
                  </TableCell>
                  <TableCell className="text-right font-mono text-sm text-muted-foreground">
                    {formatCount(t.downloadCount)}
                  </TableCell>
                  <TableCell className="text-right">
                    <Button
                      type="button"
                      size="sm"
                      variant="destructive"
                      data-ocid={`admin.templates.delete_button.${i + 1}`}
                      onClick={() => handleDelete(t)}
                      disabled={
                        deleteMut.isPending && deleteMut.variables === t.id
                      }
                      className="h-8 w-8 p-0 opacity-70 hover:opacity-100 transition-smooth"
                    >
                      {deleteMut.isPending && deleteMut.variables === t.id ? (
                        <Loader2 className="w-3 h-3 animate-spin" />
                      ) : (
                        <Trash2 className="w-3 h-3" />
                      )}
                    </Button>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      )}
    </div>
  );
}

// ── Users Tab ─────────────────────────────────────────────────────────────────

interface UserRowProps {
  user: UserProfile;
  index: number;
}

function UserRow({ user, index }: UserRowProps) {
  const updateRole = useUpdateUserRole();
  const [selectedRole, setSelectedRole] = useState<string>(user.role as string);
  const [dirty, setDirty] = useState(false);

  function handleRoleChange(r: string) {
    setSelectedRole(r);
    setDirty(r !== (user.role as string));
  }

  async function handleSave() {
    try {
      await updateRole.mutateAsync({
        user: user.principal,
        role: selectedRole as UserRole,
      });
      setDirty(false);
      toast.success(
        `Role updated to ${selectedRole} for ${user.username || "user"}.`,
      );
    } catch {
      toast.error("Failed to update role.");
    }
  }

  return (
    <TableRow
      data-ocid={`admin.users.item.${index}`}
      className="border-b border-primary/10 hover:bg-primary/5 transition-colors"
    >
      <TableCell className="font-medium text-foreground">
        <div className="flex items-center gap-2 min-w-0">
          <div className="w-7 h-7 rounded-full bg-primary/20 flex items-center justify-center text-xs font-display font-bold text-primary flex-shrink-0">
            {(user.username || "?")[0].toUpperCase()}
          </div>
          <span className="truncate max-w-[140px]">
            {user.username || (
              <span className="text-muted-foreground italic">unnamed</span>
            )}
          </span>
        </div>
      </TableCell>
      <TableCell>
        <Badge
          variant="outline"
          className={cn(
            "text-xs border",
            ROLE_COLORS[user.role as string] ?? ROLE_COLORS.Free,
          )}
        >
          {ROLE_LABELS[user.role as string] ?? String(user.role)}
        </Badge>
      </TableCell>
      <TableCell>
        <Select value={selectedRole} onValueChange={handleRoleChange}>
          <SelectTrigger
            data-ocid={`admin.users.role_select.${index}`}
            className="glass h-8 text-xs w-32 border-primary/20 focus:border-primary/50"
          >
            <SelectValue />
          </SelectTrigger>
          <SelectContent className="glass border-primary/20">
            {Object.keys(ROLE_LABELS).map((r) => (
              <SelectItem key={r} value={r} className="text-xs">
                {ROLE_LABELS[r]}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </TableCell>
      <TableCell className="text-right">
        <Button
          type="button"
          size="sm"
          data-ocid={`admin.users.save_button.${index}`}
          onClick={handleSave}
          disabled={!dirty || updateRole.isPending}
          className={cn(
            "h-8 px-3 text-xs transition-smooth",
            dirty
              ? "bg-primary/20 hover:bg-primary/30 text-primary border border-primary/30"
              : "opacity-30 cursor-not-allowed",
          )}
        >
          {updateRole.isPending ? (
            <Loader2 className="w-3 h-3 animate-spin" />
          ) : (
            "Save"
          )}
        </Button>
      </TableCell>
    </TableRow>
  );
}

function UsersTab() {
  const { data: users = [], isLoading } = useAllUsers();

  if (isLoading) {
    return (
      <div data-ocid="admin.users.loading_state" className="space-y-3 py-4">
        {[1, 2, 3, 4].map((i) => (
          <Skeleton key={i} className="h-14 w-full rounded-lg" />
        ))}
      </div>
    );
  }

  if (users.length === 0) {
    return (
      <div
        data-ocid="admin.users.empty_state"
        className="flex flex-col items-center justify-center py-16 text-center"
      >
        <Users className="w-12 h-12 text-muted-foreground mb-4 opacity-40" />
        <p className="text-muted-foreground">No users registered yet.</p>
      </div>
    );
  }

  return (
    <div className="glass rounded-xl border border-primary/15 overflow-hidden">
      <Table>
        <TableHeader>
          <TableRow className="border-b border-primary/15 hover:bg-transparent">
            <TableHead className="text-muted-foreground font-mono text-xs uppercase tracking-widest">
              User
            </TableHead>
            <TableHead className="text-muted-foreground font-mono text-xs uppercase tracking-widest">
              Current Role
            </TableHead>
            <TableHead className="text-muted-foreground font-mono text-xs uppercase tracking-widest">
              Change Role
            </TableHead>
            <TableHead className="text-right text-muted-foreground font-mono text-xs uppercase tracking-widest">
              Save
            </TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {users.map((u, i) => (
            <UserRow key={u.principal.toText()} user={u} index={i + 1} />
          ))}
        </TableBody>
      </Table>
    </div>
  );
}

// ── Admin Page ────────────────────────────────────────────────────────────────

export default function AdminPage() {
  const { isAuthenticated } = useAuth();
  const { data: isAdmin, isLoading: checkingAdmin } = useIsAdmin();
  const { data: allTemplates = [] } = useAllTemplates();
  const { data: pendingTemplates = [] } = usePendingTemplates();
  const { data: allUsers = [] } = useAllUsers();

  const totalDownloads = allTemplates.reduce(
    (sum, t) => sum + t.downloadCount,
    0n,
  );

  // ── Auth guard ────────────────────────────────────────────────────────────
  if (!isAuthenticated || checkingAdmin) {
    return (
      <Layout>
        <div
          data-ocid="admin.loading_state"
          className="flex flex-col items-center justify-center min-h-[60vh] fade-in"
        >
          <div className="glass rounded-2xl p-10 border border-primary/20 text-center max-w-sm">
            {checkingAdmin ? (
              <>
                <Loader2 className="w-10 h-10 text-primary animate-spin mx-auto mb-4" />
                <p className="text-muted-foreground text-sm">
                  Verifying access…
                </p>
              </>
            ) : (
              <>
                <Lock className="w-10 h-10 text-muted-foreground mx-auto mb-4 opacity-60" />
                <p className="text-foreground font-display font-semibold text-lg">
                  Sign In Required
                </p>
                <p className="text-muted-foreground text-sm mt-2">
                  Please sign in to continue.
                </p>
              </>
            )}
          </div>
        </div>
      </Layout>
    );
  }

  if (!isAdmin) {
    return (
      <Layout>
        <div
          data-ocid="admin.error_state"
          className="flex flex-col items-center justify-center min-h-[60vh] fade-in"
        >
          <div className="glass rounded-2xl p-10 border border-destructive/30 text-center max-w-sm">
            <Shield className="w-12 h-12 text-destructive mx-auto mb-4 opacity-70" />
            <p className="text-foreground font-display font-semibold text-xl">
              Access Denied
            </p>
            <p className="text-muted-foreground text-sm mt-2">
              You don't have permission to view this page.
            </p>
          </div>
        </div>
      </Layout>
    );
  }

  return (
    <Layout>
      <div data-ocid="admin.page" className="fade-in space-y-8 pb-12">
        {/* Header */}
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-primary/20 flex items-center justify-center">
            <Shield className="w-5 h-5 text-primary" />
          </div>
          <div>
            <h1 className="text-2xl font-display font-bold text-foreground">
              Admin Dashboard
            </h1>
            <p className="text-muted-foreground text-sm">
              Platform management & content moderation
            </p>
          </div>
          {pendingTemplates.length > 0 && (
            <div className="ml-auto flex items-center gap-2 px-3 py-1.5 rounded-full bg-chart-3/15 border border-chart-3/30">
              <AlertTriangle className="w-3.5 h-3.5 text-chart-3" />
              <span className="text-xs font-mono text-chart-3">
                {pendingTemplates.length} pending
              </span>
            </div>
          )}
        </div>

        {/* Metrics */}
        <div
          data-ocid="admin.metrics.section"
          className="grid grid-cols-2 lg:grid-cols-4 gap-4"
        >
          <MetricCard
            label="Total Templates"
            value={allTemplates.length}
            icon={<FileVideo className="w-5 h-5 text-primary" />}
            glow="primary"
          />
          <MetricCard
            label="Pending Review"
            value={pendingTemplates.length}
            icon={<AlertTriangle className="w-5 h-5 text-chart-3" />}
            glow="warning"
          />
          <MetricCard
            label="Total Users"
            value={allUsers.length}
            icon={<Users className="w-5 h-5 text-secondary" />}
            glow="secondary"
          />
          <MetricCard
            label="Total Downloads"
            value={formatCount(totalDownloads)}
            icon={<Download className="w-5 h-5 text-chart-4" />}
            glow="success"
          />
        </div>

        {/* Tabs */}
        <Tabs defaultValue="pending" data-ocid="admin.tabs">
          <TabsList className="glass border border-primary/20 bg-card/50 p-1 rounded-xl">
            <TabsTrigger
              value="pending"
              data-ocid="admin.tabs.pending.tab"
              className="text-sm font-medium rounded-lg data-[state=active]:bg-primary/20 data-[state=active]:text-primary transition-smooth"
            >
              Pending Approvals
              {pendingTemplates.length > 0 && (
                <span className="ml-2 px-1.5 py-0.5 rounded-full bg-chart-3/30 text-chart-3 text-xs font-mono">
                  {pendingTemplates.length}
                </span>
              )}
            </TabsTrigger>
            <TabsTrigger
              value="templates"
              data-ocid="admin.tabs.templates.tab"
              className="text-sm font-medium rounded-lg data-[state=active]:bg-primary/20 data-[state=active]:text-primary transition-smooth"
            >
              All Templates
            </TabsTrigger>
            <TabsTrigger
              value="users"
              data-ocid="admin.tabs.users.tab"
              className="text-sm font-medium rounded-lg data-[state=active]:bg-primary/20 data-[state=active]:text-primary transition-smooth"
            >
              Users
            </TabsTrigger>
          </TabsList>

          <TabsContent value="pending" className="mt-6">
            <PendingTab />
          </TabsContent>
          <TabsContent value="templates" className="mt-6">
            <AllTemplatesTab />
          </TabsContent>
          <TabsContent value="users" className="mt-6">
            <UsersTab />
          </TabsContent>
        </Tabs>
      </div>
    </Layout>
  );
}
