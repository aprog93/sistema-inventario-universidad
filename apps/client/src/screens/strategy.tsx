'use client';

import React, { useState, useCallback } from 'react';
import {
  DollarSign,
  Clock,
  Shield,
  Target,
  TrendingUp,
  Play,
  RotateCcw,
  AlertCircle,
  ArrowRight,
  BarChart3,
  Activity,
  Droplets,
  PieChart,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Sparkles,
  LineChart,
} from 'lucide-react';
import { Card, CardHeader, CardTitle, CardContent, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';
import { Slider } from '@/components/ui/slider';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { Skeleton } from '@/components/ui/skeleton';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  BarChart,
  LineChart as RechartsLineChart,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Bar,
  RadarChart,
  Radar,
  PolarGrid,
  PolarAngleAxis,
  PolarRadiusAxis,
  Legend,
  Line,
} from 'recharts';
import { toast } from 'sonner';

// ─── Types ───────────────────────────────────────────────────────────────────

type TimeHorizon = '3mo' | '6mo' | '1yr' | '2yr' | '5yr';
type RiskLevel = 'conservative' | 'moderate' | 'aggressive';
type StrategyType = 'growth' | 'income' | 'balanced';
type MarketCondition = 'bull' | 'bear' | 'stable' | 'volatile';
type SimulationStatus = 'idle' | 'loading' | 'success' | 'error';
type Scenario = 'optimistic' | 'base' | 'pessimistic';

interface SimulationParams {
  investmentAmount: number;
  timeHorizon: TimeHorizon;
  riskLevel: RiskLevel;
  strategyType: StrategyType;
  marketCondition: MarketCondition;
}

interface ScenarioResult {
  scenario: string;
  expectedReturn: number;
  maxDrawdown: number;
  sharpeRatio: number;
  winRate: number;
  finalValue: number;
}

// ─── Mock Data ───────────────────────────────────────────────────────────────

const comparisonChartData = [
  { quarter: 'Q1', Growth: 12.5, Income: 4.2, Balanced: 8.1 },
  { quarter: 'Q2', Growth: 18.3, Income: 5.1, Balanced: 11.7 },
  { quarter: 'Q3', Growth: -3.2, Income: 3.8, Balanced: -0.5 },
  { quarter: 'Q4', Growth: 22.1, Income: 4.9, Balanced: 13.2 },
  { quarter: 'Q5', Growth: 15.8, Income: 5.5, Balanced: 10.4 },
  { quarter: 'Q6', Growth: 28.4, Income: 6.2, Balanced: 16.8 },
];

const radarData = [
  { metric: 'Risk', Growth: 85, Income: 30, Balanced: 55 },
  { metric: 'Return', Growth: 90, Income: 45, Balanced: 70 },
  { metric: 'Volatility', Growth: 80, Income: 20, Balanced: 50 },
  { metric: 'Liquidity', Growth: 60, Income: 85, Balanced: 75 },
  { metric: 'Diversification', Growth: 70, Income: 55, Balanced: 90 },
];

const scenarioResults: Record<Scenario, ScenarioResult> = {
  optimistic: {
    scenario: 'Optimistic',
    expectedReturn: 24.6,
    maxDrawdown: -8.3,
    sharpeRatio: 2.14,
    winRate: 72,
    finalValue: 124600,
  },
  base: {
    scenario: 'Base Case',
    expectedReturn: 14.2,
    maxDrawdown: -15.7,
    sharpeRatio: 1.38,
    winRate: 61,
    finalValue: 114200,
  },
  pessimistic: {
    scenario: 'Pessimistic',
    expectedReturn: -5.8,
    maxDrawdown: -28.4,
    sharpeRatio: 0.42,
    winRate: 45,
    finalValue: 94200,
  },
};

const keyMetrics = [
  {
    label: 'Expected Return',
    value: '14.2%',
    description: 'Annualized projected return',
    icon: <TrendingUp className="size-5 text-ds-success" />,
    trend: '+3.1% vs benchmark',
    trendUp: true,
  },
  {
    label: 'Max Drawdown',
    value: '-15.7%',
    description: 'Largest peak-to-trough decline',
    icon: <Activity className="size-5 text-ds-danger" />,
    trend: '-2.4% vs benchmark',
    trendUp: false,
  },
  {
    label: 'Sharpe Ratio',
    value: '1.38',
    description: 'Risk-adjusted return metric',
    icon: <LineChart className="size-5 text-ds-accent" />,
    trend: 'Above 1.0 threshold',
    trendUp: true,
  },
  {
    label: 'Win Rate',
    value: '61%',
    description: 'Positive return periods',
    icon: <Target className="size-5 text-ds-warning" />,
    trend: '+5% vs historical',
    trendUp: true,
  },
];

// ─── Scenario Badge Helper ───────────────────────────────────────────────────

function ScenarioBadge({ scenario }: { scenario: Scenario }) {
  const config: Record<Scenario, { className: string; icon: React.ReactNode }> = {
    optimistic: { className: 'bg-ds-success/10 text-ds-success border-ds-success/20', icon: <TrendingUp className="size-3" /> },
    base: { className: 'bg-ds-accent/10 text-ds-accent border-ds-accent/20', icon: <BarChart3 className="size-3" /> },
    pessimistic: { className: 'bg-ds-danger/10 text-ds-danger border-ds-danger/20', icon: <Activity className="size-3" /> },
  };
  const { className, icon } = config[scenario];
  return (
    <Badge variant="outline" className={className}>
      {icon}
      {scenarioResults[scenario].scenario}
    </Badge>
  );
}

// ─── Loading Skeleton ────────────────────────────────────────────────────────

function StrategyLoadingSkeleton() {
  return (
    <div className="space-y-6">
      {/* Parameter panel skeleton */}
      <Card className="bg-white border-ds-border shadow-sm">
        <CardHeader className="pb-3">
          <Skeleton className="h-5 w-40" />
          <Skeleton className="h-4 w-64" />
        </CardHeader>
        <CardContent className="space-y-5">
          {Array.from({ length: 5 }).map((_, i) => (
            <div key={i} className="space-y-2">
              <Skeleton className="h-4 w-28" />
              <Skeleton className="h-9 w-full" />
            </div>
          ))}
          <Skeleton className="h-10 w-full" />
        </CardContent>
      </Card>

      {/* Results skeleton */}
      <div className="space-y-4">
        <Skeleton className="h-6 w-48" />
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {Array.from({ length: 4 }).map((_, i) => (
            <Skeleton key={i} className="h-28 rounded-lg" />
          ))}
        </div>
        <Skeleton className="h-72 rounded-lg" />
        <Skeleton className="h-72 rounded-lg" />
      </div>
    </div>
  );
}

// ─── Empty State ─────────────────────────────────────────────────────────────

function StrategyEmptyState({ onRunSimulation }: { onRunSimulation: () => void }) {
  return (
    <div className="flex flex-col items-center justify-center py-16 px-4">
      <div className="rounded-full bg-ds-secondary p-6 mb-6">
        <BarChart3 className="size-12 text-ds-text-muted" />
      </div>
      <h3 className="text-lg font-semibold text-ds-text mb-2">Configure & Simulate</h3>
      <p className="text-ds-text-secondary text-center max-w-md mb-6">
        Set your investment parameters on the left and run the simulation to see projected returns, risk analysis, and strategy comparisons.
      </p>
      <Button onClick={onRunSimulation} className="gap-2 bg-ds-primary hover:bg-ds-primary-light text-white">
        <Play className="size-4" />
        Run Simulation
      </Button>
    </div>
  );
}

// ─── Error State ─────────────────────────────────────────────────────────────

function StrategyErrorState({ onRetry }: { onRetry: () => void }) {
  return (
    <div className="flex flex-col items-center justify-center py-16 px-4">
      <div className="rounded-full bg-ds-danger/10 p-6 mb-6">
        <AlertCircle className="size-12 text-ds-danger" />
      </div>
      <h3 className="text-lg font-semibold text-ds-text mb-2">Simulation Failed</h3>
      <p className="text-ds-text-secondary text-center max-w-md mb-6">
        An error occurred while running the simulation. Please check your parameters and try again.
      </p>
      <Button onClick={onRetry} variant="outline" className="gap-2 border-ds-primary text-ds-primary hover:bg-ds-primary/5">
        <RotateCcw className="size-4" />
        Retry Simulation
      </Button>
    </div>
  );
}

// ─── Parameter Panel ─────────────────────────────────────────────────────────

function ParameterPanel({
  params,
  onChange,
  onRun,
  isRunning,
}: {
  params: SimulationParams;
  onChange: (params: SimulationParams) => void;
  onRun: () => void;
  isRunning: boolean;
}) {
  const formatAmount = (amount: number) => {
    if (amount >= 1000000) return `$${(amount / 1000000).toFixed(1)}M`;
    if (amount >= 1000) return `$${(amount / 1000).toFixed(0)}K`;
    return `$${amount}`;
  };

  return (
    <Card className="bg-white border-ds-border shadow-sm">
      <CardHeader className="pb-3">
        <CardTitle className="text-base font-semibold text-ds-text flex items-center gap-2">
          <Sparkles className="size-4 text-ds-accent" />
          Simulation Parameters
        </CardTitle>
        <CardDescription>Configure your investment strategy parameters</CardDescription>
      </CardHeader>
      <CardContent className="space-y-5">
        {/* Investment Amount */}
        <div className="space-y-3">
          <Label htmlFor="investment" className="text-sm font-medium text-ds-text flex items-center gap-2">
            <DollarSign className="size-3.5 text-ds-accent" />
            Investment Amount
          </Label>
          <div className="flex items-center gap-3">
            <div className="relative flex-1">
              <span className="absolute left-3 top-1/2 -translate-y-1/2 text-sm text-ds-text-muted">$</span>
              <Input
                id="investment"
                type="number"
                value={params.investmentAmount}
                onChange={(e) => onChange({ ...params, investmentAmount: Math.max(0, Number(e.target.value)) })}
                className="pl-7"
                min={0}
                step={1000}
              />
            </div>
          </div>
          <Slider
            value={[params.investmentAmount]}
            onValueChange={([val]) => onChange({ ...params, investmentAmount: val })}
            min={1000}
            max={1000000}
            step={5000}
            className="w-full"
          />
          <div className="flex justify-between text-xs text-ds-text-muted">
            <span>$1K</span>
            <span className="font-medium text-ds-accent">{formatAmount(params.investmentAmount)}</span>
            <span>$1M</span>
          </div>
        </div>

        <Separator />

        {/* Time Horizon */}
        <div className="space-y-2">
          <Label className="text-sm font-medium text-ds-text flex items-center gap-2">
            <Clock className="size-3.5 text-ds-accent" />
            Time Horizon
          </Label>
          <Select value={params.timeHorizon} onValueChange={(val) => onChange({ ...params, timeHorizon: val as TimeHorizon })}>
            <SelectTrigger className="w-full">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="3mo">3 Months</SelectItem>
              <SelectItem value="6mo">6 Months</SelectItem>
              <SelectItem value="1yr">1 Year</SelectItem>
              <SelectItem value="2yr">2 Years</SelectItem>
              <SelectItem value="5yr">5 Years</SelectItem>
            </SelectContent>
          </Select>
        </div>

        {/* Risk Level */}
        <div className="space-y-2">
          <Label className="text-sm font-medium text-ds-text flex items-center gap-2">
            <Shield className="size-3.5 text-ds-accent" />
            Risk Level
          </Label>
          <Select value={params.riskLevel} onValueChange={(val) => onChange({ ...params, riskLevel: val as RiskLevel })}>
            <SelectTrigger className="w-full">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="conservative">
                <span className="flex items-center gap-2">
                  <span className="size-2 rounded-full bg-ds-success" />
                  Conservative
                </span>
              </SelectItem>
              <SelectItem value="moderate">
                <span className="flex items-center gap-2">
                  <span className="size-2 rounded-full bg-ds-warning" />
                  Moderate
                </span>
              </SelectItem>
              <SelectItem value="aggressive">
                <span className="flex items-center gap-2">
                  <span className="size-2 rounded-full bg-ds-danger" />
                  Aggressive
                </span>
              </SelectItem>
            </SelectContent>
          </Select>
        </div>

        {/* Strategy Type */}
        <div className="space-y-2">
          <Label className="text-sm font-medium text-ds-text flex items-center gap-2">
            <Target className="size-3.5 text-ds-accent" />
            Strategy Type
          </Label>
          <Select value={params.strategyType} onValueChange={(val) => onChange({ ...params, strategyType: val as StrategyType })}>
            <SelectTrigger className="w-full">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="growth">Growth</SelectItem>
              <SelectItem value="income">Income</SelectItem>
              <SelectItem value="balanced">Balanced</SelectItem>
            </SelectContent>
          </Select>
        </div>

        {/* Market Condition */}
        <div className="space-y-2">
          <Label className="text-sm font-medium text-ds-text flex items-center gap-2">
            <Activity className="size-3.5 text-ds-accent" />
            Market Condition
          </Label>
          <Select value={params.marketCondition} onValueChange={(val) => onChange({ ...params, marketCondition: val as MarketCondition })}>
            <SelectTrigger className="w-full">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="bull">Bull Market</SelectItem>
              <SelectItem value="bear">Bear Market</SelectItem>
              <SelectItem value="stable">Stable Market</SelectItem>
              <SelectItem value="volatile">Volatile Market</SelectItem>
            </SelectContent>
          </Select>
        </div>

        <Separator />

        <Button
          onClick={onRun}
          disabled={isRunning || params.investmentAmount <= 0}
          className="w-full gap-2 bg-ds-primary hover:bg-ds-primary-light text-white"
        >
          {isRunning ? (
            <>
              <div className="size-4 rounded-full border-2 border-white/30 border-t-white animate-spin" />
              Simulating...
            </>
          ) : (
            <>
              <Play className="size-4" />
              Run Simulation
            </>
          )}
        </Button>
      </CardContent>
    </Card>
  );
}

// ─── Key Metrics Cards ───────────────────────────────────────────────────────

function KeyMetricsCards() {
  return (
    <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
      {keyMetrics.map((metric, index) => (
        <Card key={index} className="bg-white border-ds-border shadow-sm">
          <CardContent className="p-4">
            <div className="flex items-start justify-between mb-2">
              <p className="text-xs text-ds-text-muted font-medium">{metric.label}</p>
              <div className="rounded-md bg-ds-secondary p-1.5">{metric.icon}</div>
            </div>
            <p className="text-xl font-bold text-ds-text">{metric.value}</p>
            <p className="text-xs text-ds-text-muted mt-0.5">{metric.description}</p>
            <p className={`text-xs mt-2 font-medium ${metric.trendUp ? 'text-ds-success' : 'text-ds-danger'}`}>
              {metric.trendUp ? '↑' : '↓'} {metric.trend}
            </p>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}

// ─── Comparison Bar Chart ────────────────────────────────────────────────────

function ComparisonChart() {
  return (
    <Card className="bg-white border-ds-border shadow-sm">
      <CardHeader className="pb-2">
        <CardTitle className="text-base font-semibold text-ds-text flex items-center gap-2">
          <BarChart3 className="size-4 text-ds-accent" />
          Strategy Comparison
        </CardTitle>
        <CardDescription>Projected returns across Growth, Income, and Balanced strategies</CardDescription>
      </CardHeader>
      <CardContent className="pt-2">
        <div className="h-72">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={comparisonChartData} margin={{ top: 5, right: 5, left: -20, bottom: 5 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#E5E7EB" vertical={false} />
              <XAxis dataKey="quarter" tick={{ fontSize: 12, fill: '#6B7280' }} axisLine={{ stroke: '#E5E7EB' }} tickLine={false} />
              <YAxis tick={{ fontSize: 12, fill: '#6B7280' }} axisLine={false} tickLine={false} tickFormatter={(val) => `${val}%`} />
              <Tooltip
                contentStyle={{
                  backgroundColor: '#fff',
                  border: '1px solid #E5E7EB',
                  borderRadius: '8px',
                  boxShadow: '0 4px 6px -1px rgba(0,0,0,0.1)',
                  fontSize: '13px',
                }}
                formatter={(value: number) => [`${value}%`, '']}
              />
              <Legend
                wrapperStyle={{ fontSize: '12px' }}
                iconType="circle"
                iconSize={8}
              />
              <Bar dataKey="Growth" fill="#1D9BF0" radius={[4, 4, 0, 0]} barSize={16} />
              <Bar dataKey="Income" fill="#10B981" radius={[4, 4, 0, 0]} barSize={16} />
              <Bar dataKey="Balanced" fill="#0B3C5D" radius={[4, 4, 0, 0]} barSize={16} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </CardContent>
    </Card>
  );
}

// ─── Radar Chart ─────────────────────────────────────────────────────────────

function StrategyRadarChart() {
  return (
    <Card className="bg-white border-ds-border shadow-sm">
      <CardHeader className="pb-2">
        <CardTitle className="text-base font-semibold text-ds-text flex items-center gap-2">
          <PieChart className="size-4 text-ds-accent" />
          Multi-Dimensional Comparison
        </CardTitle>
        <CardDescription>Strategy comparison across Risk, Return, Volatility, Liquidity & Diversification</CardDescription>
      </CardHeader>
      <CardContent className="pt-2">
        <div className="h-80">
          <ResponsiveContainer width="100%" height="100%">
            <RadarChart cx="50%" cy="50%" outerRadius="70%" data={radarData}>
              <PolarGrid stroke="#E5E7EB" />
              <PolarAngleAxis dataKey="metric" tick={{ fontSize: 12, fill: '#6B7280' }} />
              <PolarRadiusAxis angle={90} domain={[0, 100]} tick={{ fontSize: 10, fill: '#9CA3AF' }} tickCount={5} />
              <Radar name="Growth" dataKey="Growth" stroke="#1D9BF0" fill="#1D9BF0" fillOpacity={0.15} strokeWidth={2} />
              <Radar name="Income" dataKey="Income" stroke="#10B981" fill="#10B981" fillOpacity={0.1} strokeWidth={2} />
              <Radar name="Balanced" dataKey="Balanced" stroke="#0B3C5D" fill="#0B3C5D" fillOpacity={0.1} strokeWidth={2} />
              <Legend
                wrapperStyle={{ fontSize: '12px' }}
                iconType="circle"
                iconSize={8}
              />
              <Tooltip
                contentStyle={{
                  backgroundColor: '#fff',
                  border: '1px solid #E5E7EB',
                  borderRadius: '8px',
                  boxShadow: '0 4px 6px -1px rgba(0,0,0,0.1)',
                  fontSize: '13px',
                }}
              />
            </RadarChart>
          </ResponsiveContainer>
        </div>
      </CardContent>
    </Card>
  );
}

// ─── Scenario Results Table ──────────────────────────────────────────────────

function ScenarioResultsTable({
  activeScenario,
  onScenarioChange,
}: {
  activeScenario: Scenario;
  onScenarioChange: (s: Scenario) => void;
}) {
  const [expanded, setExpanded] = useState(true);
  const scenarios: Scenario[] = ['optimistic', 'base', 'pessimistic'];

  return (
    <Card className="bg-white border-ds-border shadow-sm">
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between">
          <div>
            <CardTitle className="text-base font-semibold text-ds-text flex items-center gap-2">
              <Activity className="size-4 text-ds-accent" />
              Scenario Analysis
            </CardTitle>
            <CardDescription className="mt-1">Projected outcomes under different market scenarios</CardDescription>
          </div>
          <Button
            variant="ghost"
            size="sm"
            onClick={() => setExpanded(!expanded)}
            className="text-ds-text-muted"
          >
            {expanded ? <ChevronUp className="size-4" /> : <ChevronDown className="size-4" />}
          </Button>
        </div>
      </CardHeader>
      {expanded && (
        <CardContent className="space-y-4">
          {/* Scenario Toggle */}
          <div className="flex flex-wrap gap-2">
            {scenarios.map((s) => (
              <button
                key={s}
                onClick={() => onScenarioChange(s)}
                className={`rounded-lg px-4 py-2 text-sm font-medium transition-all duration-200 ${
                  activeScenario === s
                    ? 'bg-ds-primary text-white shadow-sm'
                    : 'bg-ds-secondary text-ds-text-secondary hover:bg-ds-secondary/80'
                }`}
              >
                {scenarioResults[s].scenario}
              </button>
            ))}
          </div>

          {/* Active Scenario Details */}
          <div className="rounded-lg border border-ds-border overflow-hidden">
            <div className="bg-ds-primary/5 px-4 py-3">
              <div className="flex items-center justify-between">
                <p className="text-sm font-semibold text-ds-text">{scenarioResults[activeScenario].scenario}</p>
                <ScenarioBadge scenario={activeScenario} />
              </div>
            </div>
            <div className="divide-y divide-ds-border">
              {[
                { label: 'Expected Return', value: `${scenarioResults[activeScenario].expectedReturn > 0 ? '+' : ''}${scenarioResults[activeScenario].expectedReturn}%`, color: scenarioResults[activeScenario].expectedReturn >= 0 ? 'text-ds-success' : 'text-ds-danger' },
                { label: 'Max Drawdown', value: `${scenarioResults[activeScenario].maxDrawdown}%`, color: 'text-ds-danger' },
                { label: 'Sharpe Ratio', value: scenarioResults[activeScenario].sharpeRatio.toString(), color: scenarioResults[activeScenario].sharpeRatio >= 1 ? 'text-ds-success' : 'text-ds-warning' },
                { label: 'Win Rate', value: `${scenarioResults[activeScenario].winRate}%`, color: scenarioResults[activeScenario].winRate >= 55 ? 'text-ds-success' : 'text-ds-warning' },
                { label: 'Projected Final Value', value: `$${scenarioResults[activeScenario].finalValue.toLocaleString()}`, color: scenarioResults[activeScenario].finalValue >= 100000 ? 'text-ds-success' : 'text-ds-danger' },
              ].map((row) => (
                <div key={row.label} className="flex items-center justify-between px-4 py-3">
                  <span className="text-sm text-ds-text-secondary">{row.label}</span>
                  <span className={`text-sm font-semibold ${row.color}`}>{row.value}</span>
                </div>
              ))}
            </div>
          </div>

          {/* All Scenarios Comparison Table */}
          <div className="overflow-x-auto custom-scrollbar rounded-lg border border-ds-border">
            <table className="w-full text-sm">
              <thead>
                <tr className="bg-ds-secondary/60">
                  <th className="text-left px-4 py-2.5 text-xs font-semibold text-ds-text-muted uppercase tracking-wider">Metric</th>
                  <th className="text-right px-4 py-2.5 text-xs font-semibold text-ds-success uppercase tracking-wider">Optimistic</th>
                  <th className="text-right px-4 py-2.5 text-xs font-semibold text-ds-accent uppercase tracking-wider">Base Case</th>
                  <th className="text-right px-4 py-2.5 text-xs font-semibold text-ds-danger uppercase tracking-wider">Pessimistic</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-ds-border">
                {[
                  { label: 'Expected Return', optimistic: '+24.6%', base: '+14.2%', pessimistic: '-5.8%' },
                  { label: 'Max Drawdown', optimistic: '-8.3%', base: '-15.7%', pessimistic: '-28.4%' },
                  { label: 'Sharpe Ratio', optimistic: '2.14', base: '1.38', pessimistic: '0.42' },
                  { label: 'Win Rate', optimistic: '72%', base: '61%', pessimistic: '45%' },
                  { label: 'Final Value', optimistic: '$124,600', base: '$114,200', pessimistic: '$94,200' },
                ].map((row) => (
                  <tr key={row.label} className="hover:bg-ds-secondary/30 transition-colors">
                    <td className="px-4 py-3 text-ds-text-secondary font-medium">{row.label}</td>
                    <td className="px-4 py-3 text-right text-ds-text font-medium">{row.optimistic}</td>
                    <td className="px-4 py-3 text-right text-ds-text font-medium">{row.base}</td>
                    <td className="px-4 py-3 text-right text-ds-text font-medium">{row.pessimistic}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </CardContent>
      )}
    </Card>
  );
}

// ─── Results Panel ───────────────────────────────────────────────────────────

function ResultsPanel({ activeScenario, onScenarioChange }: { activeScenario: Scenario; onScenarioChange: (s: Scenario) => void }) {
  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h3 className="text-base font-semibold text-ds-text flex items-center gap-2">
          <BarChart3 className="size-5 text-ds-accent" />
          Simulation Results
        </h3>
        <Badge variant="secondary" className="bg-ds-accent/10 text-ds-accent">
          <CheckCircle2 className="size-3" />
          Completed
        </Badge>
      </div>
      <KeyMetricsCards />
      <ComparisonChart />
      <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
        <StrategyRadarChart />
        <ScenarioResultsTable activeScenario={activeScenario} onScenarioChange={onScenarioChange} />
      </div>
    </div>
  );
}

// ─── Main Component ──────────────────────────────────────────────────────────

export function StrategyScreen() {
  const [status, setStatus] = useState<SimulationStatus>('idle');
  const [isRunning, setIsRunning] = useState(false);
  const [activeScenario, setActiveScenario] = useState<Scenario>('base');
  const [params, setParams] = useState<SimulationParams>({
    investmentAmount: 100000,
    timeHorizon: '1yr',
    riskLevel: 'moderate',
    strategyType: 'balanced',
    marketCondition: 'stable',
  });

  const runSimulation = useCallback(() => {
    if (params.investmentAmount <= 0) {
      toast.error('Please enter a valid investment amount');
      return;
    }

    setIsRunning(true);
    setStatus('loading');

    setTimeout(() => {
      setIsRunning(false);
      setStatus('success');
      toast.success('Simulation completed!', {
        description: `Strategy simulation for $${params.investmentAmount.toLocaleString()} over ${params.timeHorizon} period.`,
      });
    }, 1500);
  }, [params.investmentAmount, params.timeHorizon]);

  const handleRetry = useCallback(() => {
    setStatus('idle');
    toast.info('Ready for a new simulation');
  }, []);

  const scrollToResults = useCallback(() => {
    runSimulation();
  }, [runSimulation]);

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-ds-text flex items-center gap-2">
            <LineChart className="size-6 text-ds-primary" />
            Strategy Simulation
          </h2>
          <p className="text-sm text-ds-text-secondary mt-1">
            Model and compare different investment strategies under various market conditions
          </p>
        </div>
        {status === 'success' && (
          <Button onClick={handleRetry} variant="outline" className="gap-2 border-ds-primary text-ds-primary hover:bg-ds-primary/5 shrink-0">
            <RotateCcw className="size-4" />
            New Simulation
          </Button>
        )}
      </div>

      {/* Loading State */}
      {status === 'loading' && <StrategyLoadingSkeleton />}

      {/* Empty State (before any simulation) */}
      {status === 'idle' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Parameter Panel */}
          <div className="lg:col-span-4">
            <ParameterPanel params={params} onChange={setParams} onRun={runSimulation} isRunning={isRunning} />
          </div>
          {/* Empty Results */}
          <div className="lg:col-span-8">
            <Card className="bg-white border-ds-border shadow-sm min-h-[400px] flex items-center justify-center">
              <StrategyEmptyState onRunSimulation={scrollToResults} />
            </Card>
          </div>
        </div>
      )}

      {/* Error State */}
      {status === 'error' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-4">
            <ParameterPanel params={params} onChange={setParams} onRun={runSimulation} isRunning={isRunning} />
          </div>
          <div className="lg:col-span-8">
            <StrategyErrorState onRetry={runSimulation} />
          </div>
        </div>
      )}

      {/* Success / Results */}
      {status === 'success' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Parameter Panel (sticky) */}
          <div className="lg:col-span-4">
            <div className="lg:sticky lg:top-6">
              <ParameterPanel params={params} onChange={setParams} onRun={runSimulation} isRunning={isRunning} />
            </div>
          </div>
          {/* Results */}
          <div className="lg:col-span-8">
            <ResultsPanel activeScenario={activeScenario} onScenarioChange={setActiveScenario} />
          </div>
        </div>
      )}
    </div>
  );
}

export default StrategyScreen;
