import { useState, useEffect } from 'react';
import { Upload, CheckCircle2, XCircle, Lightbulb, Play, Send, Award, History } from 'lucide-react';
import api from '../api';

export default function AnalyzerView() {
  const [targetRole, setTargetRole] = useState('');
  const [jobDescription, setJobDescription] = useState('');
  const [resumeFile, setResumeFile] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  // Stores analysis result + interview state
  const [result, setResult] = useState(null);
  const [interviewStarted, setInterviewStarted] = useState(false);
  const [answers, setAnswers] = useState([]);
  const [evaluation, setEvaluation] = useState(null);
  const [history, setHistory] = useState({ recent_analyses: [], interview_history: [] });

  const fetchDashboard = async () => {
    try {
      const res = await api.get('dashboard/');
      setHistory(res.data);
    } catch (err) {
      console.error('Failed to load history', err);
    }
  };

  useEffect(() => {
    fetchDashboard();
  }, []);

  const handleAnalyze = async (e) => {
    e.preventDefault();
    if (!resumeFile) return setError('Please select a PDF resume first.');

    setLoading(true);
    setError('');
    setResult(null);
    setInterviewStarted(false);
    setEvaluation(null);

    const formData = new FormData();
    formData.append('resume', resumeFile);
    formData.append('target_role', targetRole);
    formData.append('job_description', jobDescription);

    try {
      const res = await api.post('analyze/', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      setResult(res.data);
      setAnswers(res.data.interview_questions.map((q) => ({ question: q, user_answer: '' })));
      fetchDashboard();
    } catch (err) {
      setError(err.response?.data?.error || 'Analysis failed. Check your Gemini API key or PDF file.');
    } finally {
      setLoading(false);
    }
  };

  const handleAnswerChange = (index, value) => {
    const updated = [...answers];
    updated[index].user_answer = value;
    setAnswers(updated);
  };

  const handleSubmitInterview = async () => {
    setLoading(true);
    setError('');
    try {
      const res = await api.post(`interview/${result.session_id}/submit/`, { answers });
      setEvaluation(res.data);
      fetchDashboard();
    } catch {
      setError('Failed to evaluate interview answers.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-5xl mx-auto p-6 space-y-8">
      {/* Upload & Job Description Card */}
      <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-6">
        <h2 className="text-lg font-semibold text-slate-800 mb-4">1. Scan Resume Against Job Description</h2>

        {error && (
          <div className="bg-red-50 text-red-600 text-sm p-3 rounded-lg mb-4 border border-red-100">
            {error}
          </div>
        )}

        <form onSubmit={handleAnalyze} className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Target Job Role</label>
              <input
                type="text"
                required
                value={targetRole}
                onChange={(e) => setTargetRole(e.target.value)}
                placeholder="e.g., Data Analyst, Python Developer, UI/UX Designer..."
                className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Upload Resume (PDF only)</label>
              <label className="flex flex-col items-center justify-center border-2 border-dashed border-slate-300 rounded-xl p-6 cursor-pointer hover:border-indigo-500 hover:bg-indigo-50/30 transition">
                <Upload className="w-8 h-8 text-indigo-500 mb-2" />
                <span className="text-sm font-medium text-slate-700">
                  {resumeFile ? resumeFile.name : 'Click to choose PDF file'}
                </span>
                <input
                  type="file"
                  accept=".pdf"
                  onChange={(e) => setResumeFile(e.target.files[0])}
                  className="hidden"
                />
              </label>
            </div>
          </div>

          <div className="flex flex-col">
            <label className="block text-sm font-medium text-slate-700 mb-1">Paste Job Description</label>
            <textarea
              required
              rows={6}
              value={jobDescription}
              onChange={(e) => setJobDescription(e.target.value)}
              placeholder="Paste the required skills, responsibilities, and qualifications here..."
              className="w-full flex-1 px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:outline-none text-sm"
            />
            <button
              type="submit"
              disabled={loading}
              className="mt-4 bg-indigo-600 hover:bg-indigo-700 text-white font-medium py-2.5 px-6 rounded-lg transition cursor-pointer"
            >
              {loading && !result ? 'Analyzing Resume with AI...' : 'Analyze Resume & Generate Questions'}
            </button>
          </div>
        </form>
      </div>

      {/* ATS Analysis Result */}
      {result && (
        <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-6 space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-100 pb-4">
            <div>
              <h2 className="text-lg font-semibold text-slate-800">2. ATS Match & Skill-Gap Report</h2>
              <p className="text-sm text-slate-500">Tailored for {targetRole}</p>
            </div>
            <div className="flex items-center gap-3 bg-indigo-50 px-4 py-2 rounded-xl border border-indigo-100">
              <span className="text-sm font-medium text-indigo-900">ATS Score:</span>
              <span className="text-2xl font-bold text-indigo-600">{result.ats_score}%</span>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <h3 className="text-sm font-semibold text-emerald-700 flex items-center gap-1.5 mb-2">
                <CheckCircle2 className="w-4 h-4" /> Matched Skills
              </h3>
              <div className="flex flex-wrap gap-2">
                {result.matched_skills.map((skill, idx) => (
                  <span key={idx} className="bg-emerald-50 text-emerald-700 border border-emerald-200 text-xs font-medium px-2.5 py-1 rounded-full">
                    {skill}
                  </span>
                ))}
              </div>
            </div>

            <div>
              <h3 className="text-sm font-semibold text-rose-700 flex items-center gap-1.5 mb-2">
                <XCircle className="w-4 h-4" /> Missing / Recommended Skills
              </h3>
              <div className="flex flex-wrap gap-2">
                {result.missing_skills.map((skill, idx) => (
                  <span key={idx} className="bg-rose-50 text-rose-700 border border-rose-200 text-xs font-medium px-2.5 py-1 rounded-full">
                    {skill}
                  </span>
                ))}
              </div>
            </div>
          </div>

          <div className="bg-amber-50/70 border border-amber-200 rounded-xl p-4">
            <h3 className="text-sm font-semibold text-amber-900 flex items-center gap-1.5 mb-2">
              <Lightbulb className="w-4 h-4 text-amber-600" /> Actionable Resume Tips
            </h3>
            <ul className="list-disc list-inside text-sm text-amber-900 space-y-1">
              {result.improvement_tips.map((tip, idx) => (
                <li key={idx}>{tip}</li>
              ))}
            </ul>
          </div>

          {!interviewStarted && (
            <button
              onClick={() => setInterviewStarted(true)}
              className="flex items-center gap-2 bg-slate-900 hover:bg-slate-800 text-white font-medium py-2.5 px-5 rounded-lg transition cursor-pointer"
            >
              <Play className="w-4 h-4" /> Start Tailored Mock Interview (5 Questions)
            </button>
          )}
        </div>
      )}

      {/* Mock Interview Room */}
      {interviewStarted && !evaluation && (
        <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-6 space-y-6">
          <h2 className="text-lg font-semibold text-slate-800">3. AI Technical Mock Interview</h2>
          <div className="space-y-5">
            {answers.map((item, idx) => (
              <div key={idx} className="p-4 bg-slate-50 rounded-xl border border-slate-200 space-y-2">
                <p className="font-medium text-slate-800 text-sm">
                  Q{idx + 1}. {item.question}
                </p>
                <textarea
                  rows={3}
                  value={item.user_answer}
                  onChange={(e) => handleAnswerChange(idx, e.target.value)}
                  placeholder="Type your clear, structured answer here..."
                  className="w-full p-2.5 bg-white border border-slate-300 rounded-lg text-sm focus:ring-2 focus:ring-indigo-500 focus:outline-none"
                />
              </div>
            ))}
          </div>

          <button
            onClick={handleSubmitInterview}
            disabled={loading}
            className="flex items-center gap-2 bg-indigo-600 hover:bg-indigo-700 text-white font-medium py-2.5 px-6 rounded-lg transition cursor-pointer"
          >
            <Send className="w-4 h-4" />
            <span>{loading ? 'Grading Your Answers...' : 'Submit Interview for AI Grading'}</span>
          </button>
        </div>
      )}

      {/* 3. Graded Interview Feedback */}
      {evaluation && (
        <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-6 space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-100 pb-4">
            <div className="flex items-center gap-2">
              <Award className="w-6 h-6 text-indigo-600" />
              <h2 className="text-lg font-semibold text-slate-800">3. Interview Evaluation Report</h2>
            </div>
            <div className="bg-emerald-50 text-emerald-700 border border-emerald-200 px-4 py-1.5 rounded-xl font-bold">
              Score: {evaluation.total_points} / {evaluation.max_points} ({evaluation.overall_score}%)
            </div>
          </div>

          <div className="space-y-4">
            {evaluation.evaluated_answers.map((ev, idx) => (
              <div key={idx} className="p-4 rounded-xl border border-slate-200 bg-slate-50/50 space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <p className="font-semibold text-slate-800 text-sm">
                    Q{idx + 1}. {ev.question}
                  </p>
                  <span className="text-xs font-bold bg-indigo-100 text-indigo-700 px-2.5 py-1 rounded-full shrink-0">
                    {ev.score}/10
                  </span>
                </div>
                <p className="text-xs text-slate-600">
                  <span className="font-semibold text-slate-700">Your Answer:</span>{' '}
                  {ev.user_answer || '(No answer provided)'}
                </p>
                <p className="text-xs text-amber-800 bg-amber-50 p-2 rounded-lg border border-amber-100">
                  <span className="font-semibold">Feedback:</span> {ev.feedback}
                </p>
                <p className="text-xs text-emerald-800 bg-emerald-50 p-2 rounded-lg border border-emerald-100">
                  <span className="font-semibold">Ideal Answer:</span> {ev.ideal_answer}
                </p>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* 4. Past Activity History */}
      {(history.recent_analyses.length > 0 || history.interview_history.length > 0) && (
        <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-6 space-y-4">
          <h2 className="text-lg font-semibold text-slate-800 flex items-center gap-2">
            <History className="w-5 h-5 text-slate-500" /> Your Recent Scans & Interviews
          </h2>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-400 mb-2">
                Resume Scans
              </h3>
              <div className="space-y-2">
                {history.recent_analyses.map((a) => (
                  <div
                    key={a.id}
                    className="flex items-center justify-between p-3 bg-slate-50 rounded-lg border border-slate-100 text-sm"
                  >
                    <span className="font-medium text-slate-700">{a.target_role}</span>
                    <span className="font-bold text-indigo-600">{a.ats_score}% ATS</span>
                  </div>
                ))}
              </div>
            </div>

            <div>
              <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-400 mb-2">
                Completed Interviews
              </h3>
              <div className="space-y-2">
                {history.interview_history.map((i) => (
                  <div
                    key={i.id}
                    className="flex items-center justify-between p-3 bg-slate-50 rounded-lg border border-slate-100 text-sm"
                  >
                    <span className="font-medium text-slate-700">
                      {i.role} ({i.date})
                    </span>
                    <span className="font-bold text-emerald-600">{i.score}%</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}