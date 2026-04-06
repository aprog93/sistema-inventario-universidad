'use client';

import React, { useState, useEffect, useCallback } from 'react';
import {
  User,
  Key,
  Settings,
  Camera,
  Copy,
  Plus,
  Check,
  AlertTriangle,
  RefreshCw,
  Shield,
  Bell,
  Globe,
  Monitor,
  Trash2,
  CircleDot,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Switch } from '@/components/ui/switch';
import { Separator } from '@/components/ui/separator';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Skeleton } from '@/components/ui/skeleton';
import { toast } from 'sonner';

// ── Types ──────────────────────────────────────────────────────────────────

interface ApiKey {
  id: string;
  name: string;
  key: string;
  createdAt: string;
  status: 'Active' | 'Revoked';
}

type ScreenState = 'loading' | 'success' | 'error' | 'empty';

// ── Mock Data ──────────────────────────────────────────────────────────────

const MOCK_KEYS: ApiKey[] = [
  {
    id: '1',
    name: 'Production API Key',
    key: 'sk-prod-...a3f8',
    createdAt: '2024-12-01',
    status: 'Active',
  },
  {
    id: '2',
    name: 'Development Key',
    key: 'sk-dev-...b7e2',
    createdAt: '2024-11-15',
    status: 'Active',
  },
  {
    id: '3',
    name: 'Staging Environment',
    key: 'sk-stg-...c9d1',
    createdAt: '2024-10-28',
    status: 'Revoked',
  },
  {
    id: '4',
    name: 'CI/CD Pipeline',
    key: 'sk-ci-...e4f6',
    createdAt: '2024-09-20',
    status: 'Active',
  },
];

// ── Sub-components ─────────────────────────────────────────────────────────

function LoadingSkeleton() {
  return (
    <div className="space-y-6">
      <div className="flex items-center gap-4">
        <Skeleton className="h-20 w-20 rounded-full" />
        <div className="space-y-2">
          <Skeleton className="h-4 w-40" />
          <Skeleton className="h-4 w-28" />
        </div>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="space-y-2">
          <Skeleton className="h-4 w-24" />
          <Skeleton className="h-10 w-full" />
        </div>
        <div className="space-y-2">
          <Skeleton className="h-4 w-24" />
          <Skeleton className="h-10 w-full" />
        </div>
      </div>
      <div className="space-y-2">
        <Skeleton className="h-4 w-24" />
        <Skeleton className="h-10 w-full" />
      </div>
      <div className="flex gap-3">
        <Skeleton className="h-10 w-32" />
        <Skeleton className="h-10 w-24" />
      </div>
    </div>
  );
}

function ApiKeysSkeleton() {
  return (
    <div className="space-y-4">
      {[1, 2, 3].map((i) => (
        <div key={i} className="rounded-lg border border-ds-border bg-white p-4">
          <div className="flex items-center justify-between">
            <div className="space-y-2">
              <Skeleton className="h-4 w-36" />
              <Skeleton className="h-3 w-48" />
            </div>
            <div className="flex gap-2">
              <Skeleton className="h-8 w-8" />
              <Skeleton className="h-8 w-8" />
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}

function ErrorState({ message, onRetry }: { message: string; onRetry: () => void }) {
  return (
    <div className="flex flex-col items-center justify-center py-16 text-center">
      <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-ds-danger/10">
        <AlertTriangle className="h-8 w-8 text-ds-danger" />
      </div>
      <h3 className="mb-2 text-lg font-semibold text-ds-text">Something went wrong</h3>
      <p className="mb-6 max-w-md text-sm text-ds-text-secondary">{message}</p>
      <Button variant="outline" onClick={onRetry} className="gap-2">
        <RefreshCw className="h-4 w-4" />
        Retry
      </Button>
    </div>
  );
}

function EmptyState({
  icon: Icon,
  title,
  description,
  actionLabel,
  onAction,
}: {
  icon: React.ElementType;
  title: string;
  description: string;
  actionLabel: string;
  onAction: () => void;
}) {
  return (
    <div className="flex flex-col items-center justify-center py-16 text-center">
      <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-ds-secondary">
        <Icon className="h-8 w-8 text-ds-text-muted" />
      </div>
      <h3 className="mb-2 text-lg font-semibold text-ds-text">{title}</h3>
      <p className="mb-6 max-w-md text-sm text-ds-text-secondary">{description}</p>
      <Button onClick={onAction} className="gap-2 bg-ds-primary hover:bg-ds-primary-light text-white">
        <Plus className="h-4 w-4" />
        {actionLabel}
      </Button>
    </div>
  );
}

// ── Profile Tab ────────────────────────────────────────────────────────────

function ProfileTab({ state }: { state: ScreenState }) {
  const [profile, setProfile] = useState({
    fullName: 'John Doe',
    email: 'john.doe@company.com',
    role: 'Admin',
  });
  const [originalProfile, setOriginalProfile] = useState(profile);

  if (state === 'loading') return <LoadingSkeleton />;
  if (state === 'error') {
    return (
      <ErrorState
        message="Failed to load profile settings. Please try again."
        onRetry={() => toast.info('Retrying...')}
      />
    );
  }

  const handleSave = () => {
    toast.success('Profile updated successfully!');
    setOriginalProfile({ ...profile });
  };

  const handleCancel = () => {
    setProfile({ ...originalProfile });
    toast.info('Changes discarded.');
  };

  const hasChanges =
    profile.fullName !== originalProfile.fullName || profile.email !== originalProfile.email;

  return (
    <div className="space-y-6">
      {/* Avatar Section */}
      <div className="flex items-center gap-6">
        <div className="relative">
          <Avatar className="h-20 w-20">
            <AvatarImage src="" alt="Profile" />
            <AvatarFallback className="bg-ds-primary text-white text-xl font-semibold">
              JD
            </AvatarFallback>
          </Avatar>
          <Button
            size="icon"
            variant="outline"
            className="absolute -bottom-1 -right-1 h-7 w-7 rounded-full bg-white shadow-sm hover:bg-ds-secondary"
            onClick={() => toast.info('Avatar upload is not available in demo mode.')}
          >
            <Camera className="h-3.5 w-3.5" />
          </Button>
        </div>
        <div>
          <h3 className="text-lg font-semibold text-ds-text">{profile.fullName}</h3>
          <p className="text-sm text-ds-text-secondary">{profile.email}</p>
          <Badge className="mt-1 bg-ds-primary/10 text-ds-primary border-ds-primary/20">
            <Shield className="mr-1 h-3 w-3" />
            {profile.role}
          </Badge>
        </div>
      </div>

      <Separator />

      {/* Form Fields */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="space-y-2">
          <Label htmlFor="fullName" className="text-ds-text">
            Full Name
          </Label>
          <Input
            id="fullName"
            value={profile.fullName}
            onChange={(e) => setProfile({ ...profile, fullName: e.target.value })}
            placeholder="Enter your full name"
            className="border-ds-border"
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor="email" className="text-ds-text">
            Email
          </Label>
          <Input
            id="email"
            type="email"
            value={profile.email}
            onChange={(e) => setProfile({ ...profile, email: e.target.value })}
            placeholder="Enter your email"
            className="border-ds-border"
          />
        </div>
      </div>

      <div className="space-y-2">
        <Label className="text-ds-text">Role</Label>
        <div className="flex items-center gap-2">
          <Badge variant="secondary" className="px-3 py-1 text-sm">
            <CircleDot className="mr-1 h-3 w-3" />
            {profile.role}
          </Badge>
          <span className="text-xs text-ds-text-muted">Role is managed by your administrator</span>
        </div>
      </div>

      <Separator />

      {/* Action Buttons */}
      <div className="flex justify-end gap-3">
        <Button variant="outline" onClick={handleCancel} disabled={!hasChanges}>
          Cancel
        </Button>
        <Button
          onClick={handleSave}
          disabled={!hasChanges}
          className="bg-ds-primary hover:bg-ds-primary-light text-white"
        >
          Save Changes
        </Button>
      </div>
    </div>
  );
}

// ── API Keys Tab ───────────────────────────────────────────────────────────

function ApiKeysTab({ state }: { state: ScreenState }) {
  const [keys, setKeys] = useState<ApiKey[]>(MOCK_KEYS);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [revokeDialogOpen, setRevokeDialogOpen] = useState(false);
  const [keyToRevoke, setKeyToRevoke] = useState<ApiKey | null>(null);
  const [newKeyDialogOpen, setNewKeyDialogOpen] = useState(false);
  const [newKeyName, setNewKeyName] = useState('');

  if (state === 'loading') return <ApiKeysSkeleton />;
  if (state === 'error') {
    return (
      <ErrorState
        message="Failed to load API keys. Please check your connection and try again."
        onRetry={() => toast.info('Retrying...')}
      />
    );
  }

  if (state === 'empty') {
    return (
      <EmptyState
        icon={Key}
        title="No API keys yet"
        description="Create your first API key to start integrating with our services."
        actionLabel="Generate New Key"
        onAction={() => setNewKeyDialogOpen(true)}
      />
    );
  }

  const handleCopy = (key: ApiKey) => {
    navigator.clipboard?.writeText(key.key).catch(() => {});
    setCopiedId(key.id);
    toast.success('API key copied to clipboard!');
    setTimeout(() => setCopiedId(null), 2000);
  };

  const handleRevoke = () => {
    if (!keyToRevoke) return;
    setKeys((prev) =>
      prev.map((k) => (k.id === keyToRevoke.id ? { ...k, status: 'Revoked' as const } : k))
    );
    toast.success(`API key "${keyToRevoke.name}" has been revoked.`);
    setRevokeDialogOpen(false);
    setKeyToRevoke(null);
  };

  const handleGenerateKey = () => {
    const randomSuffix = Math.random().toString(36).substring(2, 6);
    const newKey: ApiKey = {
      id: Date.now().toString(),
      name: newKeyName || 'Untitled Key',
      key: `sk-new-...${randomSuffix}`,
      createdAt: new Date().toISOString().split('T')[0],
      status: 'Active',
    };
    setKeys((prev) => [newKey, ...prev]);
    toast.success('New API key generated successfully!');
    setNewKeyDialogOpen(false);
    setNewKeyName('');
  };

  return (
    <div className="space-y-4">
      {/* Header with Generate Button */}
      <div className="flex items-center justify-between">
        <div>
          <h3 className="text-lg font-semibold text-ds-text">API Keys</h3>
          <p className="text-sm text-ds-text-secondary">
            Manage your API keys for accessing services.
          </p>
        </div>
        <Dialog open={newKeyDialogOpen} onOpenChange={setNewKeyDialogOpen}>
          <DialogTrigger asChild>
            <Button className="gap-2 bg-ds-primary hover:bg-ds-primary-light text-white">
              <Plus className="h-4 w-4" />
              Generate New Key
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Generate New API Key</DialogTitle>
              <DialogDescription>
                Give your API key a descriptive name to easily identify it later.
              </DialogDescription>
            </DialogHeader>
            <div className="space-y-2 py-4">
              <Label htmlFor="keyName">Key Name</Label>
              <Input
                id="keyName"
                placeholder="e.g., Production API Key"
                value={newKeyName}
                onChange={(e) => setNewKeyName(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && handleGenerateKey()}
              />
            </div>
            <DialogFooter>
              <Button variant="outline" onClick={() => setNewKeyDialogOpen(false)}>
                Cancel
              </Button>
              <Button
                onClick={handleGenerateKey}
                disabled={!newKeyName.trim()}
                className="bg-ds-primary hover:bg-ds-primary-light text-white"
              >
                Generate Key
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>

      <Separator />

      {/* Keys List */}
      <div className="space-y-3 max-h-[500px] overflow-y-auto custom-scrollbar">
        {keys.map((apiKey) => (
          <div
            key={apiKey.id}
            className="rounded-lg border border-ds-border bg-white p-4 transition-shadow hover:shadow-sm"
          >
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="space-y-1 min-w-0">
                <div className="flex items-center gap-2">
                  <span className="font-medium text-ds-text truncate">{apiKey.name}</span>
                  <Badge
                    variant={apiKey.status === 'Active' ? 'default' : 'destructive'}
                    className={
                      apiKey.status === 'Active'
                        ? 'bg-ds-success/10 text-ds-success border-ds-success/20'
                        : 'bg-ds-danger/10 text-ds-danger border-ds-danger/20'
                    }
                  >
                    {apiKey.status}
                  </Badge>
                </div>
                <div className="flex items-center gap-3">
                  <code className="rounded bg-ds-secondary px-2 py-0.5 text-xs text-ds-text-secondary font-mono">
                    {apiKey.key}
                  </code>
                  <span className="text-xs text-ds-text-muted">
                    Created {apiKey.createdAt}
                  </span>
                </div>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => handleCopy(apiKey)}
                  className="gap-1.5"
                >
                  {copiedId === apiKey.id ? (
                    <>
                      <Check className="h-3.5 w-3.5 text-ds-success" />
                      Copied
                    </>
                  ) : (
                    <>
                      <Copy className="h-3.5 w-3.5" />
                      Copy
                    </>
                  )}
                </Button>
                {apiKey.status === 'Active' && (
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => {
                      setKeyToRevoke(apiKey);
                      setRevokeDialogOpen(true);
                    }}
                    className="gap-1.5 text-ds-danger hover:text-ds-danger border-ds-danger/30 hover:bg-ds-danger/10"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                    Revoke
                  </Button>
                )}
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Revoke Confirmation Dialog */}
      <Dialog open={revokeDialogOpen} onOpenChange={setRevokeDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <AlertTriangle className="h-5 w-5 text-ds-warning" />
              Revoke API Key
            </DialogTitle>
            <DialogDescription>
              Are you sure you want to revoke <strong>{keyToRevoke?.name}</strong>? This action
              cannot be undone. Any services using this key will lose access immediately.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="outline" onClick={() => setRevokeDialogOpen(false)}>
              Cancel
            </Button>
            <Button
              variant="destructive"
              onClick={handleRevoke}
              className="gap-2"
            >
              <Trash2 className="h-4 w-4" />
              Revoke Key
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}

// ── Preferences Tab ────────────────────────────────────────────────────────

function PreferencesTab({ state }: { state: ScreenState }) {
  const [preferences, setPreferences] = useState({
    theme: 'light',
    language: 'en',
    emailNotifications: true,
    pushNotifications: true,
    smsNotifications: false,
    defaultDashboard: 'overview',
  });

  if (state === 'loading') return <LoadingSkeleton />;
  if (state === 'error') {
    return (
      <ErrorState
        message="Failed to load preferences. Please try again."
        onRetry={() => toast.info('Retrying...')}
      />
    );
  }

  const handleSave = () => {
    toast.success('Preferences saved successfully!');
  };

  return (
    <div className="space-y-8">
      {/* Appearance */}
      <div className="space-y-4">
        <div className="flex items-center gap-2">
          <Monitor className="h-5 w-5 text-ds-primary" />
          <h3 className="text-lg font-semibold text-ds-text">Appearance</h3>
        </div>
        <div className="rounded-lg border border-ds-border bg-white p-4 space-y-4">
          <div className="flex items-center justify-between">
            <div className="space-y-0.5">
              <Label className="text-ds-text">Theme</Label>
              <p className="text-xs text-ds-text-muted">Toggle between light and dark mode</p>
            </div>
            <div className="flex items-center gap-3">
              <span className="text-sm text-ds-text-secondary">
                {preferences.theme === 'light' ? 'Light' : 'Dark'}
              </span>
              <Switch
                checked={preferences.theme === 'dark'}
                onCheckedChange={(checked) =>
                  setPreferences({ ...preferences, theme: checked ? 'dark' : 'light' })
                }
              />
            </div>
          </div>
          <Separator />
          <div className="flex items-center justify-between">
            <div className="space-y-0.5">
              <Label className="text-ds-text">Language</Label>
              <p className="text-xs text-ds-text-muted">Select your preferred language</p>
            </div>
            <Select
              value={preferences.language}
              onValueChange={(val) => setPreferences({ ...preferences, language: val })}
            >
              <SelectTrigger className="w-[180px] border-ds-border">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="en">English</SelectItem>
                <SelectItem value="zh">Chinese</SelectItem>
                <SelectItem value="ja">Japanese</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>
      </div>

      {/* Notifications */}
      <div className="space-y-4">
        <div className="flex items-center gap-2">
          <Bell className="h-5 w-5 text-ds-primary" />
          <h3 className="text-lg font-semibold text-ds-text">Notifications</h3>
        </div>
        <div className="rounded-lg border border-ds-border bg-white p-4 space-y-4">
          <div className="flex items-center justify-between">
            <div className="space-y-0.5">
              <Label className="text-ds-text">Email Notifications</Label>
              <p className="text-xs text-ds-text-muted">Receive updates via email</p>
            </div>
            <Switch
              checked={preferences.emailNotifications}
              onCheckedChange={(checked) =>
                setPreferences({ ...preferences, emailNotifications: checked })
              }
            />
          </div>
          <Separator />
          <div className="flex items-center justify-between">
            <div className="space-y-0.5">
              <Label className="text-ds-text">Push Notifications</Label>
              <p className="text-xs text-ds-text-muted">Get real-time browser notifications</p>
            </div>
            <Switch
              checked={preferences.pushNotifications}
              onCheckedChange={(checked) =>
                setPreferences({ ...preferences, pushNotifications: checked })
              }
            />
          </div>
          <Separator />
          <div className="flex items-center justify-between">
            <div className="space-y-0.5">
              <Label className="text-ds-text">SMS Notifications</Label>
              <p className="text-xs text-ds-text-muted">Receive text messages for critical alerts</p>
            </div>
            <Switch
              checked={preferences.smsNotifications}
              onCheckedChange={(checked) =>
                setPreferences({ ...preferences, smsNotifications: checked })
              }
            />
          </div>
        </div>
      </div>

      {/* Dashboard */}
      <div className="space-y-4">
        <div className="flex items-center gap-2">
          <Globe className="h-5 w-5 text-ds-primary" />
          <h3 className="text-lg font-semibold text-ds-text">Dashboard</h3>
        </div>
        <div className="rounded-lg border border-ds-border bg-white p-4 space-y-4">
          <div className="flex items-center justify-between">
            <div className="space-y-0.5">
              <Label className="text-ds-text">Default View</Label>
              <p className="text-xs text-ds-text-muted">Choose what you see when you open the dashboard</p>
            </div>
            <Select
              value={preferences.defaultDashboard}
              onValueChange={(val) => setPreferences({ ...preferences, defaultDashboard: val })}
            >
              <SelectTrigger className="w-[180px] border-ds-border">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="overview">Overview</SelectItem>
                <SelectItem value="analytics">Analytics</SelectItem>
                <SelectItem value="reports">Reports</SelectItem>
                <SelectItem value="activity">Activity Log</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>
      </div>

      <Separator />

      {/* Save Button */}
      <div className="flex justify-end">
        <Button
          onClick={handleSave}
          className="bg-ds-primary hover:bg-ds-primary-light text-white"
        >
          Save Preferences
        </Button>
      </div>
    </div>
  );
}

// ── Main Settings Screen ───────────────────────────────────────────────────

export function SettingsScreen() {
  const [screenState, setScreenState] = useState<ScreenState>('loading');
  const [activeTab, setActiveTab] = useState('profile');

  // Simulate initial loading
  useEffect(() => {
    const timer = setTimeout(() => {
      setScreenState('success');
    }, 1200);
    return () => clearTimeout(timer);
  }, []);

  const handleRetry = useCallback(() => {
    setScreenState('loading');
    toast.info('Loading settings...');
    setTimeout(() => {
      setScreenState('success');
    }, 1000);
  }, []);

  return (
    <div className="bg-ds-secondary">
      <div className="mx-auto max-w-4xl">
        {/* Page Header */}
        <div className="mb-8">
          <h1 className="text-2xl font-bold text-ds-text flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-ds-primary/10">
              <Settings className="h-5 w-5 text-ds-primary" />
            </div>
            Settings
          </h1>
          <p className="mt-2 text-sm text-ds-text-secondary">
            Manage your account settings, API keys, and application preferences.
          </p>
        </div>

        {/* Error State (full page) */}
        {screenState === 'error' && (
          <Card>
            <CardContent className="py-8">
              <ErrorState
                message="Failed to load settings page. Please check your connection."
                onRetry={handleRetry}
              />
            </CardContent>
          </Card>
        )}

        {/* Main Content */}
        {screenState !== 'error' && (
          <Card>
            <CardContent className="p-0">
              <Tabs
                value={activeTab}
                onValueChange={setActiveTab}
                className="w-full"
              >
                {/* Tab Header */}
                <div className="border-b border-ds-border px-6">
                  <TabsList className="h-auto bg-transparent p-0 gap-0">
                    <TabsTrigger
                      value="profile"
                      className="data-[state=active]:bg-transparent data-[state=active]:border-b-2 data-[state=active]:border-ds-primary data-[state=active]:text-ds-primary data-[state=active]:shadow-none rounded-none px-4 py-3 text-ds-text-secondary hover:text-ds-text transition-colors"
                    >
                      <User className="mr-2 h-4 w-4" />
                      Profile
                    </TabsTrigger>
                    <TabsTrigger
                      value="api-keys"
                      className="data-[state=active]:bg-transparent data-[state=active]:border-b-2 data-[state=active]:border-ds-primary data-[state=active]:text-ds-primary data-[state=active]:shadow-none rounded-none px-4 py-3 text-ds-text-secondary hover:text-ds-text transition-colors"
                    >
                      <Key className="mr-2 h-4 w-4" />
                      API Keys
                    </TabsTrigger>
                    <TabsTrigger
                      value="preferences"
                      className="data-[state=active]:bg-transparent data-[state=active]:border-b-2 data-[state=active]:border-ds-primary data-[state=active]:text-ds-primary data-[state=active]:shadow-none rounded-none px-4 py-3 text-ds-text-secondary hover:text-ds-text transition-colors"
                    >
                      <Settings className="mr-2 h-4 w-4" />
                      Preferences
                    </TabsTrigger>
                  </TabsList>
                </div>

                {/* Tab Content */}
                <div className="p-6">
                  {screenState === 'loading' ? (
                    <div className="space-y-6">
                      {/* Tab-specific loading skeletons */}
                      {activeTab === 'profile' && <LoadingSkeleton />}
                      {activeTab === 'api-keys' && <ApiKeysSkeleton />}
                      {activeTab === 'preferences' && <LoadingSkeleton />}
                    </div>
                  ) : (
                    <>
                      <TabsContent value="profile">
                        <ProfileTab state={screenState} />
                      </TabsContent>
                      <TabsContent value="api-keys">
                        <ApiKeysTab state={screenState} />
                      </TabsContent>
                      <TabsContent value="preferences">
                        <PreferencesTab state={screenState} />
                      </TabsContent>
                    </>
                  )}
                </div>
              </Tabs>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
}
