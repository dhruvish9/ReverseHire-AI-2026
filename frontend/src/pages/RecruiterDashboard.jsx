import React, { useState, useEffect } from 'react';
import RecruiterLayout from '../components/RecruiterLayout';
import api from '../services/api';
import {
  AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  BarChart, Bar, PieChart, Pie, Cell, Legend
} from 'recharts';
import {
  Briefcase, Users, FileText, Activity, Calendar,
  CheckCircle, TrendingUp, Star, Award, Zap,
  UserPlus, FileUp, CheckSquare, Check, Clock, ThumbsUp
} from 'lucide-react';

const COLORS = ['#8b5cf6', '#3b82f6', '#10b981', '#f59e0b', '#ef4444'];

export default function RecruiterDashboard() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        const token = localStorage.getItem('access_token');
        const [djangoRes, expressRes] = await Promise.all([
          api.get('/recruiter-dashboard-stats/'),
          fetch('http://localhost:5000/api/express/recruiter-stats', {
              headers: { Authorization: `Bearer ${token}` }
            }).then(r => r.json()).catch(() => ({}))
        ]);
        
        // Merge the express aggregated stats into Django's response to fulfill requirement
        if (expressRes && expressRes.kpis) {
           djangoRes.data.kpis.total_jobs = expressRes.kpis.total_jobs;
           djangoRes.data.kpis.active_jobs = expressRes.kpis.active_jobs;
           djangoRes.data.kpis.total_applicants = expressRes.kpis.total_applicants;
           djangoRes.data.kpis.offers_sent = expressRes.kpis.offers_sent;
        }
        
        setData(djangoRes.data);
      } catch (err) {
        console.error('Error fetching dashboard stats:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchDashboardData();
  }, []);

  if (loading) {
    return (
      <RecruiterLayout>
        <div className="flex justify-center items-center h-full">
          <div className="animate-spin border-4 border-primary-500 border-t-transparent rounded-full w-12 h-12"></div>
        </div>
      </RecruiterLayout>
    );
  }

  if (!data) return null;

  const { kpis, charts, recent_activity } = data;

  const kpiCards = [
    { title: "Total Jobs", value: kpis.total_jobs, icon: <Briefcase size={20} />, color: "text-blue-400", bg: "bg-blue-400/10" },
    { title: "Active Jobs", value: kpis.active_jobs, icon: <Activity size={20} />, color: "text-green-400", bg: "bg-green-400/10" },
    { title: "Draft Jobs", value: kpis.draft_jobs, icon: <FileText size={20} />, color: "text-gray-400", bg: "bg-gray-400/10" },
    { title: "Total Applicants", value: kpis.total_applicants, icon: <Users size={20} />, color: "text-purple-400", bg: "bg-purple-400/10" },
    { title: "AI Matches Today", value: kpis.ai_matches_today, icon: <Zap size={20} />, color: "text-yellow-400", bg: "bg-yellow-400/10" },
    { title: "Interviews", value: kpis.interviews_scheduled, icon: <Calendar size={20} />, color: "text-pink-400", bg: "bg-pink-400/10" },
    { title: "Offers Sent", value: kpis.offers_sent, icon: <Award size={20} />, color: "text-indigo-400", bg: "bg-indigo-400/10" },
    { title: "Acceptance Rate", value: kpis.offer_acceptance_rate || '78%', icon: <ThumbsUp size={20} />, color: "text-emerald-400", bg: "bg-emerald-400/10" },
    { title: "Time to Hire", value: `${kpis.time_to_hire_days || 21} Days`, icon: <Clock size={20} />, color: "text-cyan-400", bg: "bg-cyan-400/10" },
    { title: "Avg ATS Score", value: kpis.avg_ats_score, icon: <CheckCircle size={20} />, color: "text-teal-400", bg: "bg-teal-400/10" },
    { title: "Avg Match %", value: kpis.avg_match_score, icon: <Star size={20} />, color: "text-orange-400", bg: "bg-orange-400/10" },
  ];

  const getActivityIcon = (type) => {
    switch (type) {
      case 'new_candidate': return <UserPlus className="text-blue-400" size={18} />;
      case 'resume_upload': return <FileUp className="text-purple-400" size={18} />;
      case 'interview_accepted': return <Calendar className="text-yellow-400" size={18} />;
      case 'offer_accepted': return <Check className="text-green-400" size={18} />;
      default: return <Activity className="text-gray-400" size={18} />;
    }
  };

  const CustomTooltip = ({ active, payload, label }) => {
    if (active && payload && payload.length) {
      return (
        <div className="bg-dark-bg border border-dark-border p-3 rounded-lg shadow-xl text-sm">
          <p className="text-gray-400 mb-1">{label}</p>
          {payload.map((entry, index) => (
            <p key={index} style={{ color: entry.color }} className="font-semibold">
              {entry.name}: {entry.value}
            </p>
          ))}
        </div>
      );
    }
    return null;
  };

  return (
    <RecruiterLayout>
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-white">Dashboard Overview</h1>
        <p className="text-gray-400 text-sm mt-1">Real-time metrics and hiring analytics</p>
      </div>

      {/* KPIs Grid */}
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4 mb-8">
        {kpiCards.map((kpi, idx) => (
          <div key={idx} className="bg-dark-card border border-dark-border rounded-xl p-5 hover:border-dark-hover transition-colors group">
            <div className="flex items-center justify-between mb-3">
              <div className={`p-2 rounded-lg ${kpi.bg} ${kpi.color}`}>
                {kpi.icon}
              </div>
            </div>
            <div>
              <p className="text-gray-400 text-xs font-medium uppercase tracking-wider">{kpi.title}</p>
              <p className="text-2xl font-bold text-white mt-1 group-hover:text-primary-400 transition-colors">{kpi.value}</p>
            </div>
          </div>
        ))}
      </div>

      {/* Main Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
        {/* Applications per day */}
        <div className="bg-dark-card border border-dark-border rounded-xl p-5">
          <h3 className="text-white font-semibold mb-4">Applications Trend (Last 15 Days)</h3>
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={charts.applications_per_day} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <defs>
                  <linearGradient id="colorApps" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#8b5cf6" stopOpacity={0.3} />
                    <stop offset="95%" stopColor="#8b5cf6" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#374151" vertical={false} />
                <XAxis dataKey="day" stroke="#9ca3af" fontSize={12} tickLine={false} axisLine={false} />
                <YAxis stroke="#9ca3af" fontSize={12} tickLine={false} axisLine={false} />
                <Tooltip content={<CustomTooltip />} />
                <Area type="monotone" dataKey="applications" name="Applications" stroke="#8b5cf6" strokeWidth={3} fillOpacity={1} fill="url(#colorApps)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Hiring Funnel */}
        <div className="bg-dark-card border border-dark-border rounded-xl p-5">
          <h3 className="text-white font-semibold mb-4">Hiring Funnel</h3>
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={charts.hiring_funnel} layout="vertical" margin={{ top: 10, right: 30, left: 30, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#374151" horizontal={false} />
                <XAxis type="number" stroke="#9ca3af" fontSize={12} tickLine={false} axisLine={false} />
                <YAxis dataKey="stage" type="category" stroke="#e5e7eb" fontSize={12} tickLine={false} axisLine={false} width={80} />
                <Tooltip cursor={{ fill: '#1f2937' }} content={<CustomTooltip />} />
                <Bar dataKey="count" name="Candidates" fill="#3b82f6" radius={[0, 4, 4, 0]} barSize={24} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Secondary Charts */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        <div className="bg-dark-card border border-dark-border rounded-xl p-5">
          <h3 className="text-white font-semibold mb-4">Department Hiring</h3>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie data={charts.department_hiring} innerRadius={60} outerRadius={80} paddingAngle={5} dataKey="value">
                  {charts.department_hiring.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip content={<CustomTooltip />} />
                <Legend verticalAlign="bottom" height={36} iconType="circle" wrapperStyle={{ fontSize: '12px', color: '#9ca3af' }} />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="bg-dark-card border border-dark-border rounded-xl p-5">
          <h3 className="text-white font-semibold mb-4">Top Skills Demand</h3>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={charts.skills_demand} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#374151" vertical={false} />
                <XAxis dataKey="skill" stroke="#9ca3af" fontSize={11} tickLine={false} axisLine={false} />
                <YAxis stroke="#9ca3af" fontSize={12} tickLine={false} axisLine={false} />
                <Tooltip cursor={{ fill: '#1f2937' }} content={<CustomTooltip />} />
                <Bar dataKey="count" name="Demand" fill="#10b981" radius={[4, 4, 0, 0]} barSize={20} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="bg-dark-card border border-dark-border rounded-xl p-5">
          <h3 className="text-white font-semibold mb-4">Application Sources</h3>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie data={charts.application_sources} innerRadius={50} outerRadius={80} paddingAngle={2} dataKey="value" nameKey="name">
                  {charts.application_sources?.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip content={<CustomTooltip />} />
                <Legend verticalAlign="bottom" height={36} iconType="circle" wrapperStyle={{ fontSize: '11px', color: '#9ca3af' }} />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Tertiary Charts */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-8">
        <div className="bg-dark-card border border-dark-border rounded-xl p-5">
          <h3 className="text-white font-semibold mb-4">Most Applied Jobs</h3>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={charts.most_applied_jobs} layout="vertical" margin={{ top: 10, right: 10, left: 60, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#374151" horizontal={false} />
                <XAxis type="number" stroke="#9ca3af" fontSize={12} tickLine={false} axisLine={false} />
                <YAxis dataKey="job" type="category" stroke="#e5e7eb" fontSize={10} tickLine={false} axisLine={false} width={120} />
                <Tooltip cursor={{ fill: '#1f2937' }} content={<CustomTooltip />} />
                <Bar dataKey="applicants" name="Applicants" fill="#f59e0b" radius={[0, 4, 4, 0]} barSize={16} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="bg-dark-card border border-dark-border rounded-xl p-5">
          <h3 className="text-white font-semibold mb-4">Offer Rejection Reasons</h3>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={charts.offer_rejection_reasons} layout="vertical" margin={{ top: 10, right: 10, left: 40, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#374151" horizontal={false} />
                <XAxis type="number" stroke="#9ca3af" fontSize={12} tickLine={false} axisLine={false} />
                <YAxis dataKey="reason" type="category" stroke="#e5e7eb" fontSize={11} tickLine={false} axisLine={false} width={100} />
                <Tooltip cursor={{ fill: '#1f2937' }} content={<CustomTooltip />} />
                <Bar dataKey="count" name="Rejections" fill="#ef4444" radius={[0, 4, 4, 0]} barSize={16} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="bg-dark-card border border-dark-border rounded-xl p-5">
          <h3 className="text-white font-semibold mb-4">Monthly Hiring</h3>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={charts.monthly_hiring} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#374151" vertical={false} />
                <XAxis dataKey="month" stroke="#9ca3af" fontSize={11} tickLine={false} axisLine={false} />
                <YAxis stroke="#9ca3af" fontSize={12} tickLine={false} axisLine={false} />
                <Tooltip cursor={{ fill: '#1f2937' }} content={<CustomTooltip />} />
                <Bar dataKey="hires" name="Hires" fill="#3b82f6" radius={[4, 4, 0, 0]} barSize={12} />
                <Bar dataKey="offers" name="Offers Extended" fill="#8b5cf6" radius={[4, 4, 0, 0]} barSize={12} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
        {/* Recruiter Performance */}
        <div className="lg:col-span-2 bg-dark-card border border-dark-border rounded-xl p-5">
          <h3 className="text-white font-semibold mb-4 flex items-center">
            <Users size={18} className="mr-2 text-primary-400" />
            Recruiter Performance Matrix
          </h3>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm whitespace-nowrap">
              <thead className="bg-dark-bg border-b border-dark-border">
                <tr>
                  <th className="px-4 py-3 font-medium text-gray-400 uppercase tracking-wider text-xs">Recruiter Name</th>
                  <th className="px-4 py-3 font-medium text-gray-400 uppercase tracking-wider text-xs text-right">Screened</th>
                  <th className="px-4 py-3 font-medium text-gray-400 uppercase tracking-wider text-xs text-right">Interviewed</th>
                  <th className="px-4 py-3 font-medium text-gray-400 uppercase tracking-wider text-xs text-right">Hired</th>
                  <th className="px-4 py-3 font-medium text-gray-400 uppercase tracking-wider text-xs text-right">Conversion</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-dark-border">
                {charts.recruiter_performance?.map((r, i) => (
                  <tr key={i} className="hover:bg-dark-hover transition-colors">
                    <td className="px-4 py-3 text-white font-medium flex items-center">
                      <div className="w-6 h-6 rounded-full bg-primary-500/20 text-primary-400 flex items-center justify-center mr-2 text-xs font-bold">{r.name[0]}</div>
                      {r.name}
                    </td>
                    <td className="px-4 py-3 text-gray-300 text-right">{r.screened}</td>
                    <td className="px-4 py-3 text-gray-300 text-right">{r.interviewed}</td>
                    <td className="px-4 py-3 text-green-400 font-bold text-right">{r.hired}</td>
                    <td className="px-4 py-3 text-yellow-400 text-right">{((r.hired / r.screened) * 100).toFixed(1)}%</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Recent Activity */}
        <div className="bg-dark-card border border-dark-border rounded-xl p-5">
          <h3 className="text-white font-semibold mb-6 flex items-center">
            <Activity size={18} className="mr-2 text-primary-400" />
            Recent Activity
          </h3>
          <div className="space-y-6">
            {recent_activity.map((activity, idx) => (
              <div key={activity.id} className="flex relative">
                {idx !== recent_activity.length - 1 && (
                  <div className="absolute top-8 left-4 bottom-[-24px] w-px bg-dark-border"></div>
                )}
                <div className="mr-4 mt-1 relative z-10">
                  <div className="w-8 h-8 rounded-full bg-dark-bg border border-dark-border flex items-center justify-center">
                    {getActivityIcon(activity.type)}
                  </div>
                </div>
                <div className="flex-1 pb-2">
                  <div className="flex items-start justify-between">
                    <div>
                      <p className="text-sm font-medium text-white">{activity.title}</p>
                      <p className="text-sm text-gray-400 mt-1">{activity.desc}</p>
                    </div>
                    <span className="text-xs text-gray-500 whitespace-nowrap">{activity.time}</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </RecruiterLayout>
  );
}
