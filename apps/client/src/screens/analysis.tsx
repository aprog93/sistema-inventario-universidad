'use client';

import React, { useState, useCallback, useRef } from 'react';
import {
  Upload,
  FileText,
  X,
  TrendingUp,
  ScanSearch,
  AlertTriangle,
  Play,
  CheckCircle2,
  ArrowRight,
  Sparkles,
  BarChart3,
  LineChart,
  Lightbulb,
  Target,
  AlertCircle,
  RotateCcw,
  Brain,
  Zap,
  Eye,
} from 'lucide-react';
import { Card, CardHeader, CardTitle, CardContent, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { Separator } from '@/components/ui/separator';
import { Skeleton } from '@/components/ui/skeleton';
import {
  LineChart as RechartsLineChart,
  BarChart,
  Line,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Area,
  AreaChart,
} from 'recharts';
import { toast } from 'sonner';

// ─── Types ───────────────────────────────────────────────────────────────────

type AnalysisType = 'trend' | 'pattern' | 'anomaly';
type AnalysisStatus = 'idle' | 'empty' | 'loading' | 'success' | 'error';

interface UploadedFile {
  id: string;
  name: string;
  size: string;
  type: string;
}

interface DetectedPattern {
  id: number;
  name: string;
  confidence: number;
  description: string;
  icon: React.ReactNode;
}

interface Recommendation {
  id: number;
  title: string;
  description: string;
  priority: 'High' | 'Medium' | 'Low';
}

// ─── Mock Data ───────────────────────────────────────────────────────────────

const mockChartData = [
  { month: 'Jan', value: 42, baseline: 35 },
  { month: 'Feb', value: 58, baseline: 38 },
  { month: 'Mar', value: 51, baseline: 42 },
  { month: 'Apr', value: 67, baseline: 45 },
  { month: 'May', value: 73, baseline: 48 },
  { month: 'Jun', value: 62, baseline: 52 },
  { month: 'Jul', value: 85, baseline: 55 },
  { month: 'Aug', value: 91, baseline: 58 },
  { month: 'Sep', value: 78, baseline: 60 },
  { month: 'Oct', value: 95, baseline: 63 },
  { month: 'Nov', value: 102, baseline: 66 },
  { month: 'Dec', value: 110, baseline: 70 },
];

const mockPatterns: DetectedPattern[] = [
  {
    id: 1,
    name: 'Upward Momentum Shift',
    confidence: 94,
    description: 'Consistent price appreciation detected over the last 3 quarters with increasing volume.',
    icon: <TrendingUp className="size-5 text-ds-accent" />,
  },
  {
    id: 2,
    name: 'Seasonal Reversal Pattern',
    confidence: 87,
    description: 'Recurring price reversal observed every Q2-Q3 transition period.',
    icon: <RotateCcw className="size-5 text-ds-success" />,
  },
  {
    id: 3,
    name: 'Volume Divergence Signal',
    confidence: 81,
    description: 'Price movement diverging from volume trends, indicating potential trend weakening.',
    icon: <AlertTriangle className="size-5 text-ds-warning" />,
  },
  {
    id: 4,
    name: 'Convergence Zone Detected',
    confidence: 76,
    description: 'Multiple technical indicators converging within a narrow range, suggesting breakout potential.',
    icon: <Target className="size-5 text-ds-primary" />,
  },
  {
    id: 5,
    name: 'Correlation Breakdown',
    confidence: 72,
    description: 'Historical correlation between paired assets showing signs of decoupling.',
    icon: <Zap className="size-5 text-ds-danger" />,
  },
];

const mockRecommendations: Recommendation[] = [
  {
    id: 1,
    title: 'Increase Position Size',
    description: 'Based on the strong upward momentum and high confidence pattern, consider scaling into the current position with a 15-20% increase.',
    priority: 'High',
  },
  {
    id: 2,
    title: 'Set Volatility Alerts',
    description: 'Implement automated alerts for when implied volatility drops below 15% to capture potential option opportunities.',
    priority: 'Medium',
  },
  {
    id: 3,
    title: 'Hedge Seasonal Exposure',
    description: 'Prepare protective positions ahead of the Q2-Q3 seasonal reversal pattern to mitigate downside risk.',
    priority: 'High',
  },
  {
    id: 4,
    title: 'Review Correlation Models',
    description: 'Recalibrate risk models to account for the detected correlation breakdown between primary paired assets.',
    priority: 'Low',
  },
];

const mockSummaryStats = [
  { label: 'Patterns Detected', value: '5', change: '+2 from last analysis', icon: <ScanSearch className="size-5 text-ds-accent" /> },
  { label: 'Avg. Confidence', value: '82%', change: '+7% improvement', icon: <Brain className="size-5 text-ds-success" /> },
  { label: 'Data Points Analyzed', value: '12.4K', change: '3-month dataset', icon: <BarChart3 className="size-5 text-ds-primary" /> },
  { label: 'Risk Signals', value: '2', change: '1 high priority', icon: <AlertTriangle className="size-5 text-ds-warning" /> },
];

// ─── Priority Badge Helper ───────────────────────────────────────────────────

function PriorityBadge({ priority }: { priority: 'High' | 'Medium' | 'Low' }) {
  const variantClasses: Record<string, string> = {
    High: 'bg-ds-danger/10 text-ds-danger border-ds-danger/20',
    Medium: 'bg-ds-warning/10 text-ds-warning border-ds-warning/20',
    Low: 'bg-ds-accent/10 text-ds-accent border-ds-accent/20',
  };
  return (
    <Badge variant="outline" className={variantClasses[priority]}>
      {priority}
    </Badge>
  );
}

// ─── Loading Skeleton View ───────────────────────────────────────────────────

function AnalysisLoadingSkeleton() {
  return (
    <div className="space-y-6">
      {/* Header skeleton */}
      <div className="flex items-center justify-between">
        <div className="space-y-2">
          <Skeleton className="h-6 w-48" />
          <Skeleton className="h-4 w-72" />
        </div>
        <Skeleton className="h-9 w-28" />
      </div>

      {/* Progress skeleton */}
      <div className="space-y-2">
        <Skeleton className="h-3 w-full" />
        <div className="flex justify-between">
          <Skeleton className="h-4 w-32" />
          <Skeleton className="h-4 w-20" />
        </div>
      </div>

      {/* Stats cards skeleton */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {Array.from({ length: 4 }).map((_, i) => (
          <Skeleton key={i} className="h-28 rounded-lg" />
        ))}
      </div>

      {/* Chart skeleton */}
      <Skeleton className="h-72 rounded-lg" />

      {/* Patterns skeleton */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {Array.from({ length: 4 }).map((_, i) => (
          <Skeleton key={i} className="h-24 rounded-lg" />
        ))}
      </div>
    </div>
  );
}

// ─── Empty State ─────────────────────────────────────────────────────────────

function AnalysisEmptyState({ onUploadClick }: { onUploadClick: () => void }) {
  return (
    <div className="flex flex-col items-center justify-center py-16 px-4">
      <div className="rounded-full bg-ds-secondary p-6 mb-6">
        <Upload className="size-12 text-ds-text-muted" />
      </div>
      <h3 className="text-lg font-semibold text-ds-text mb-2">No Data to Analyze</h3>
      <p className="text-ds-text-secondary text-center max-w-md mb-6">
        Upload your data files to get started. We support CSV, JSON, and Excel formats for comprehensive analysis.
      </p>
      <Button onClick={onUploadClick} className="gap-2 bg-ds-primary hover:bg-ds-primary-light text-white">
        <Upload className="size-4" />
        Upload Files
      </Button>
    </div>
  );
}

// ─── Error State ─────────────────────────────────────────────────────────────

function AnalysisErrorState({ onRetry }: { onRetry: () => void }) {
  return (
    <div className="flex flex-col items-center justify-center py-16 px-4">
      <div className="rounded-full bg-ds-danger/10 p-6 mb-6">
        <AlertCircle className="size-12 text-ds-danger" />
      </div>
      <h3 className="text-lg font-semibold text-ds-text mb-2">Analysis Failed</h3>
      <p className="text-ds-text-secondary text-center max-w-md mb-6">
        An unexpected error occurred during analysis. This could be due to invalid data format or a processing issue. Please try again.
      </p>
      <Button onClick={onRetry} variant="outline" className="gap-2 border-ds-primary text-ds-primary hover:bg-ds-primary/5">
        <RotateCcw className="size-4" />
        Retry Analysis
      </Button>
    </div>
  );
}

// ─── File Upload Zone ────────────────────────────────────────────────────────

function FileUploadZone({
  files,
  onFilesChange,
  maxFiles = 5,
}: {
  files: UploadedFile[];
  onFilesChange: (files: UploadedFile[]) => void;
  maxFiles?: number;
}) {
  const [isDragging, setIsDragging] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  const handleDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(true);
  }, []);

  const handleDragLeave = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
  }, []);

  const addFiles = useCallback(
    (newFiles: FileList) => {
      const fileArray = Array.from(newFiles);
      if (files.length + fileArray.length > maxFiles) {
        toast.error(`Maximum ${maxFiles} files allowed`);
        return;
      }
      const formattedFiles: UploadedFile[] = fileArray.map((f, i) => ({
        id: `${Date.now()}-${i}`,
        name: f.name,
        size: f.size > 1048576 ? `${(f.size / 1048576).toFixed(1)} MB` : `${(f.size / 1024).toFixed(1)} KB`,
        type: f.name.split('.').pop()?.toUpperCase() || 'Unknown',
      }));
      onFilesChange([...files, ...formattedFiles]);
    },
    [files, maxFiles, onFilesChange]
  );

  const handleDrop = useCallback(
    (e: React.DragEvent) => {
      e.preventDefault();
      e.stopPropagation();
      setIsDragging(false);
      if (e.dataTransfer.files.length > 0) {
        addFiles(e.dataTransfer.files);
      }
    },
    [addFiles]
  );

  const handleClick = useCallback(() => {
    inputRef.current?.click();
  }, []);

  const handleInputChange = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      if (e.target.files && e.target.files.length > 0) {
        addFiles(e.target.files);
      }
      e.target.value = '';
    },
    [addFiles]
  );

  const removeFile = useCallback(
    (id: string) => {
      onFilesChange(files.filter((f) => f.id !== id));
    },
    [files, onFilesChange]
  );

  return (
    <div className="space-y-4">
      <div
        onClick={handleClick}
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
        className={`
          relative cursor-pointer rounded-lg border-2 border-dashed p-8 transition-all duration-200 text-center
          ${isDragging
            ? 'border-ds-accent bg-ds-accent/5 scale-[1.01]'
            : 'border-ds-border bg-white hover:border-ds-accent/50 hover:bg-ds-accent/5'
          }
        `}
      >
        <input ref={inputRef} type="file" multiple className="hidden" onChange={handleInputChange} accept=".csv,.json,.xlsx,.xls" />
        <div className="flex flex-col items-center gap-3">
          <div className={`rounded-full p-3 transition-colors ${isDragging ? 'bg-ds-accent/10' : 'bg-ds-secondary'}`}>
            <Upload className={`size-6 ${isDragging ? 'text-ds-accent' : 'text-ds-text-muted'}`} />
          </div>
          <div>
            <p className="text-sm font-medium text-ds-text">
              {isDragging ? 'Drop files here' : 'Drop files here or click to browse'}
            </p>
            <p className="text-xs text-ds-text-muted mt-1">Supports CSV, JSON, XLSX • Max {maxFiles} files</p>
          </div>
        </div>
      </div>

      {files.length > 0 && (
        <div className="space-y-2">
          <p className="text-sm font-medium text-ds-text-secondary">
            {files.length} file{files.length > 1 ? 's' : ''} selected
          </p>
          <div className="max-h-48 overflow-y-auto custom-scrollbar space-y-2">
            {files.map((file) => (
              <div
                key={file.id}
                className="flex items-center justify-between gap-3 rounded-lg bg-ds-secondary/60 px-4 py-2.5"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <FileText className="size-4 text-ds-accent shrink-0" />
                  <div className="min-w-0">
                    <p className="text-sm text-ds-text truncate">{file.name}</p>
                    <p className="text-xs text-ds-text-muted">{file.size} • {file.type}</p>
                  </div>
                </div>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={(e) => {
                    e.stopPropagation();
                    removeFile(file.id);
                  }}
                  className="shrink-0 text-ds-text-muted hover:text-ds-danger h-8 w-8 p-0"
                >
                  <X className="size-4" />
                </Button>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

// ─── Analysis Type Selector ──────────────────────────────────────────────────

function AnalysisTypeSelector({
  value,
  onChange,
}: {
  value: AnalysisType;
  onChange: (type: AnalysisType) => void;
}) {
  const types: { value: AnalysisType; label: string; icon: React.ReactNode; description: string }[] = [
    {
      value: 'trend',
      label: 'Trend Analysis',
      icon: <TrendingUp className="size-4" />,
      description: 'Identify market trends and directional movements',
    },
    {
      value: 'pattern',
      label: 'Pattern Detection',
      icon: <Eye className="size-4" />,
      description: 'Discover recurring patterns and formations',
    },
    {
      value: 'anomaly',
      label: 'Anomaly Detection',
      icon: <AlertTriangle className="size-4" />,
      description: 'Spot outliers and unusual market behavior',
    },
  ];

  return (
    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
      {types.map((type) => (
        <button
          key={type.value}
          onClick={() => onChange(type.value)}
          className={`
            flex items-start gap-3 rounded-lg border p-4 text-left transition-all duration-200
            ${value === type.value
              ? 'border-ds-accent bg-ds-accent/5 shadow-sm ring-1 ring-ds-accent/20'
              : 'border-ds-border bg-white hover:border-ds-accent/30 hover:bg-ds-accent/5'
            }
          `}
        >
          <div className={`rounded-md p-2 ${value === type.value ? 'bg-ds-accent/10 text-ds-accent' : 'bg-ds-secondary text-ds-text-muted'}`}>
            {type.icon}
          </div>
          <div className="min-w-0">
            <p className={`text-sm font-medium ${value === type.value ? 'text-ds-accent' : 'text-ds-text'}`}>
              {type.label}
            </p>
            <p className="text-xs text-ds-text-muted mt-0.5">{type.description}</p>
          </div>
        </button>
      ))}
    </div>
  );
}

// ─── Summary Stats ───────────────────────────────────────────────────────────

function SummaryStats() {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
      {mockSummaryStats.map((stat, index) => (
        <Card key={index} className="bg-white border-ds-border shadow-sm">
          <CardContent className="p-4">
            <div className="flex items-start justify-between">
              <div className="space-y-1">
                <p className="text-xs text-ds-text-muted font-medium">{stat.label}</p>
                <p className="text-2xl font-bold text-ds-text">{stat.value}</p>
                <p className="text-xs text-ds-text-secondary">{stat.change}</p>
              </div>
              <div className="rounded-md bg-ds-secondary p-2">{stat.icon}</div>
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}

// ─── Analysis Chart ──────────────────────────────────────────────────────────

function AnalysisChart() {
  return (
    <Card className="bg-white border-ds-border shadow-sm">
      <CardHeader className="pb-2">
        <CardTitle className="text-base font-semibold text-ds-text flex items-center gap-2">
          <LineChart className="size-4 text-ds-accent" />
          Analysis Results
        </CardTitle>
        <CardDescription>Performance trend over 12 months with baseline comparison</CardDescription>
      </CardHeader>
      <CardContent className="pt-2">
        <div className="h-72">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={mockChartData} margin={{ top: 5, right: 5, left: -20, bottom: 5 }}>
              <defs>
                <linearGradient id="valueGradient" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#1D9BF0" stopOpacity={0.15} />
                  <stop offset="95%" stopColor="#1D9BF0" stopOpacity={0} />
                </linearGradient>
                <linearGradient id="baselineGradient" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#9CA3AF" stopOpacity={0.1} />
                  <stop offset="95%" stopColor="#9CA3AF" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#E5E7EB" vertical={false} />
              <XAxis dataKey="month" tick={{ fontSize: 12, fill: '#6B7280' }} axisLine={{ stroke: '#E5E7EB' }} tickLine={false} />
              <YAxis tick={{ fontSize: 12, fill: '#6B7280' }} axisLine={false} tickLine={false} />
              <Tooltip
                contentStyle={{
                  backgroundColor: '#fff',
                  border: '1px solid #E5E7EB',
                  borderRadius: '8px',
                  boxShadow: '0 4px 6px -1px rgba(0,0,0,0.1)',
                  fontSize: '13px',
                }}
              />
              <Area type="monotone" dataKey="value" name="Actual" stroke="#1D9BF0" strokeWidth={2} fill="url(#valueGradient)" />
              <Area type="monotone" dataKey="baseline" name="Baseline" stroke="#9CA3AF" strokeWidth={1.5} strokeDasharray="5 5" fill="url(#baselineGradient)" />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </CardContent>
    </Card>
  );
}

// ─── Detected Patterns ───────────────────────────────────────────────────────

function DetectedPatterns() {
  return (
    <div className="space-y-4">
      <div className="flex items-center gap-2">
        <Sparkles className="size-5 text-ds-accent" />
        <h3 className="text-base font-semibold text-ds-text">Detected Patterns</h3>
        <Badge variant="secondary" className="ml-auto bg-ds-accent/10 text-ds-accent">
          {mockPatterns.length} found
        </Badge>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
        {mockPatterns.map((pattern) => (
          <Card key={pattern.id} className="bg-white border-ds-border shadow-sm hover:shadow-md transition-shadow">
            <CardContent className="p-4">
              <div className="flex items-start gap-3">
                <div className="rounded-md bg-ds-secondary p-2 shrink-0 mt-0.5">
                  {pattern.icon}
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between gap-2 mb-1">
                    <p className="text-sm font-medium text-ds-text truncate">{pattern.name}</p>
                    <Badge
                      variant="outline"
                      className={`shrink-0 ${
                        pattern.confidence >= 85
                          ? 'border-ds-success/30 text-ds-success bg-ds-success/5'
                          : pattern.confidence >= 75
                            ? 'border-ds-accent/30 text-ds-accent bg-ds-accent/5'
                            : 'border-ds-warning/30 text-ds-warning bg-ds-warning/5'
                      }`}
                    >
                      {pattern.confidence}%
                    </Badge>
                  </div>
                  <p className="text-xs text-ds-text-secondary leading-relaxed">{pattern.description}</p>
                  <div className="mt-2">
                    <div className="h-1.5 rounded-full bg-ds-secondary overflow-hidden">
                      <div
                        className={`h-full rounded-full transition-all duration-500 ${
                          pattern.confidence >= 85 ? 'bg-ds-success' : pattern.confidence >= 75 ? 'bg-ds-accent' : 'bg-ds-warning'
                        }`}
                        style={{ width: `${pattern.confidence}%` }}
                      />
                    </div>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}

// ─── Recommendations ─────────────────────────────────────────────────────────

function Recommendations() {
  return (
    <div className="space-y-4">
      <div className="flex items-center gap-2">
        <Lightbulb className="size-5 text-ds-warning" />
        <h3 className="text-base font-semibold text-ds-text">Recommendations</h3>
        <Badge variant="secondary" className="ml-auto bg-ds-warning/10 text-ds-warning">
          {mockRecommendations.length} actions
        </Badge>
      </div>
      <div className="space-y-3">
        {mockRecommendations.map((rec) => (
          <Card key={rec.id} className="bg-white border-ds-border shadow-sm">
            <CardContent className="p-4">
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-start gap-3 min-w-0">
                  <div className="mt-0.5 rounded-full bg-ds-secondary p-1.5 shrink-0">
                    <ArrowRight className="size-3.5 text-ds-text-secondary" />
                  </div>
                  <div className="min-w-0">
                    <p className="text-sm font-medium text-ds-text">{rec.title}</p>
                    <p className="text-xs text-ds-text-secondary mt-1 leading-relaxed">{rec.description}</p>
                  </div>
                </div>
                <PriorityBadge priority={rec.priority} />
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}

// ─── Analysis Progress ───────────────────────────────────────────────────────

function AnalysisProgress({ progress, step }: { progress: number; step: string }) {
  return (
    <div className="space-y-4">
      <div className="flex items-center gap-3 rounded-lg bg-ds-primary/5 border border-ds-primary/10 p-4">
        <div className="relative">
          <div className="size-10 rounded-full border-3 border-ds-accent border-t-transparent animate-spin" />
        </div>
        <div className="flex-1 min-w-0">
          <p className="text-sm font-medium text-ds-text">Running Analysis...</p>
          <p className="text-xs text-ds-text-secondary">{step}</p>
        </div>
        <span className="text-sm font-semibold text-ds-accent">{Math.round(progress)}%</span>
      </div>
      <Progress value={progress} className="h-2 [&>div]:bg-gradient-to-r [&>div]:from-ds-accent [&>div]:to-ds-primary" />
    </div>
  );
}

// ─── Main Component ──────────────────────────────────────────────────────────

export function AnalysisScreen() {
  const [status, setStatus] = useState<AnalysisStatus>('empty');
  const [analysisType, setAnalysisType] = useState<AnalysisType>('trend');
  const [uploadedFiles, setUploadedFiles] = useState<UploadedFile[]>([]);
  const [progress, setProgress] = useState(0);
  const [currentStep, setCurrentStep] = useState('');
  const uploadZoneRef = useRef<HTMLDivElement>(null);

  const scrollToUpload = useCallback(() => {
    uploadZoneRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
  }, []);

  const runAnalysis = useCallback(() => {
    if (uploadedFiles.length === 0) {
      toast.error('Please upload files before running analysis');
      return;
    }

    setStatus('loading');
    setProgress(0);

    const steps = [
      'Parsing uploaded files...',
      'Preprocessing data...',
      'Running trend analysis...',
      'Detecting patterns...',
      'Generating recommendations...',
      'Finalizing results...',
    ];

    let stepIndex = 0;
    const interval = setInterval(() => {
      setProgress((prev) => {
        const increment = Math.random() * 8 + 2;
        const next = Math.min(prev + increment, 100);

        if (next > (stepIndex + 1) * (100 / steps.length) && stepIndex < steps.length - 1) {
          stepIndex++;
          setCurrentStep(steps[stepIndex]);
        }

        if (next >= 100) {
          clearInterval(interval);
          setTimeout(() => {
            setStatus('success');
            toast.success('Analysis completed successfully!', {
              description: `${mockPatterns.length} patterns detected with ${mockRecommendations.length} recommendations.`,
            });
          }, 300);
        }

        return next;
      });
    }, 100);
  }, [uploadedFiles]);

  const handleRetry = useCallback(() => {
    setStatus('empty');
    setProgress(0);
    setCurrentStep('');
    toast.info('Ready to retry analysis');
  }, []);

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-ds-text flex items-center gap-2">
            <Brain className="size-6 text-ds-primary" />
            AI Analysis
          </h2>
          <p className="text-sm text-ds-text-secondary mt-1">
            Upload your data and run AI-powered analysis to uncover patterns and insights
          </p>
        </div>
        {status === 'empty' && uploadedFiles.length > 0 && (
          <Button onClick={runAnalysis} className="gap-2 bg-ds-primary hover:bg-ds-primary-light text-white shrink-0">
            <Play className="size-4" />
            Run Analysis
          </Button>
        )}
        {status === 'success' && (
          <Button onClick={handleRetry} variant="outline" className="gap-2 border-ds-primary text-ds-primary hover:bg-ds-primary/5 shrink-0">
            <RotateCcw className="size-4" />
            New Analysis
          </Button>
        )}
      </div>

      {/* Empty State */}
      {status === 'empty' && uploadedFiles.length === 0 && (
        <AnalysisEmptyState onUploadClick={scrollToUpload} />
      )}

      {/* Upload & Configuration (when files are present but not running) */}
      {(status === 'empty') && (
        <div className="space-y-6" ref={uploadZoneRef}>
          {/* File Upload */}
          <Card className="bg-white border-ds-border shadow-sm">
            <CardHeader className="pb-3">
              <CardTitle className="text-base font-semibold text-ds-text flex items-center gap-2">
                <Upload className="size-4 text-ds-accent" />
                Data Upload
              </CardTitle>
              <CardDescription>Upload your data files for AI analysis</CardDescription>
            </CardHeader>
            <CardContent>
              <FileUploadZone files={uploadedFiles} onFilesChange={setUploadedFiles} />
            </CardContent>
          </Card>

          {/* Analysis Type */}
          {uploadedFiles.length > 0 && (
            <>
              <Separator />
              <div className="space-y-3">
                <h3 className="text-base font-semibold text-ds-text flex items-center gap-2">
                  <ScanSearch className="size-5 text-ds-accent" />
                  Analysis Type
                </h3>
                <AnalysisTypeSelector value={analysisType} onChange={setAnalysisType} />
              </div>
            </>
          )}
        </div>
      )}

      {/* Loading State */}
      {status === 'loading' && (
        <div className="space-y-6">
          <AnalysisProgress progress={progress} step={currentStep} />
          <AnalysisLoadingSkeleton />
        </div>
      )}

      {/* Error State */}
      {status === 'error' && <AnalysisErrorState onRetry={handleRetry} />}

      {/* Success / Results */}
      {status === 'success' && (
        <div className="space-y-6">
          {/* Success Banner */}
          <div className="flex items-center gap-3 rounded-lg bg-ds-success/5 border border-ds-success/20 p-4">
            <CheckCircle2 className="size-5 text-ds-success shrink-0" />
            <div className="min-w-0">
              <p className="text-sm font-medium text-ds-text">Analysis Complete</p>
              <p className="text-xs text-ds-text-secondary">
                Analyzed {uploadedFiles.length} file{uploadedFiles.length > 1 ? 's' : ''} using {analysisType === 'trend' ? 'Trend Analysis' : analysisType === 'pattern' ? 'Pattern Detection' : 'Anomaly Detection'} mode
              </p>
            </div>
          </div>

          <Tabs defaultValue="overview" className="space-y-6">
            <TabsList className="bg-ds-secondary">
              <TabsTrigger value="overview">Overview</TabsTrigger>
              <TabsTrigger value="patterns">Patterns</TabsTrigger>
              <TabsTrigger value="recommendations">Recommendations</TabsTrigger>
            </TabsList>

            <TabsContent value="overview" className="space-y-6">
              <SummaryStats />
              <AnalysisChart />
            </TabsContent>

            <TabsContent value="patterns">
              <DetectedPatterns />
            </TabsContent>

            <TabsContent value="recommendations">
              <Recommendations />
            </TabsContent>
          </Tabs>
        </div>
      )}
    </div>
  );
}

export default AnalysisScreen;
