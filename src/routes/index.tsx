import { createFileRoute, useRouter } from '@tanstack/react-router'
import { useServerFn } from '@tanstack/react-start'
import {
  getJobs,
  getReporters,
  getEditors,
  createJob,
  assignReporter,
  assignEditor,
  updateJobStatus,
} from '../lib/api'
import { useState } from 'react'
import {
  Clock,
  MapPin,
  User,
  FileText,
  CheckCircle,
  Plus,
  DollarSign,
  Briefcase,
  Layers,
  Sparkles,
  MapPinned,
} from 'lucide-react'

export const Route = createFileRoute('/')({
  component: Dashboard,
  loader: async () => {
    const [jobs, reporters, editors] = await Promise.all([
      getJobs(),
      getReporters(),
      getEditors(),
    ])
    return { jobs, reporters, editors }
  },
})

function Dashboard() {
  const { jobs, reporters, editors } = Route.useLoaderData()
  const router = useRouter()
  const [isCreating, setIsCreating] = useState(false)
  const [loading, setLoading] = useState(false)
  const [selectedJob, setSelectedJob] = useState({
    id: '',
    caseName: '',
    duration: 0,
    locationType: 'physical',
    locationName: '',
  })

  const createJobFn = useServerFn(createJob)
  const assignReporterFn = useServerFn(assignReporter)
  const assignEditorFn = useServerFn(assignEditor)
  const updateJobStatusFn = useServerFn(updateJobStatus)

  const handleCreateJob = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    setLoading(true)
    await createJobFn({
      data: {
        caseName: selectedJob.caseName,
        duration: Number(selectedJob.duration),
        locationType: selectedJob.locationType,
        locationName: selectedJob.locationName,
      },
    })
    await router.invalidate()
    setIsCreating(false)
    setLoading(false)
  }

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>,
  ) => {
    setSelectedJob({
      ...selectedJob,
      [e.target.name]: e.target.value,
    })
  }

  const handleAssignReporter = async (jobId: string, reporterId: string) => {
    setLoading(true)
    await assignReporterFn({ data: { jobId, reporterId } })
    await router.invalidate()
    setLoading(false)
  }

  const handleAssignEditor = async (jobId: string, editorId: string) => {
    setLoading(true)
    await assignEditorFn({ data: { jobId, editorId } })
    await router.invalidate()
    setLoading(false)
  }

  const handleUpdateStatus = async (jobId: string, status: any) => {
    setLoading(true)
    await updateJobStatusFn({ data: { jobId, status } })
    await router.invalidate()
    setLoading(false)
  }

  const statusColors: Record<string, string> = {
    NEW: 'bg-emerald-500/20 text-emerald-300 border-emerald-500/30',
    ASSIGNED: 'bg-blue-500/20 text-blue-300 border-blue-500/30',
    TRANSCRIBED: 'bg-amber-500/20 text-amber-300 border-amber-500/30',
    REVIEWED: 'bg-purple-500/20 text-purple-300 border-purple-500/30',
    COMPLETED: 'bg-indigo-500/20 text-indigo-300 border-indigo-500/30',
  }

  const totalPayouts = jobs.reduce(
    (acc: number, job: any) => acc + (job.payouts?.total || 0),
    0,
  )

  return (
    <main className="min-h-screen bg-[#0a0a0e] text-slate-200 p-6 md:p-12 font-sans selection:bg-indigo-500/30 relative overflow-hidden">
      {/* Background Glows */}
      <div className="pointer-events-none absolute top-[-20%] left-[-10%] h-[600px] w-[600px] rounded-full bg-indigo-600/10 blur-[120px]" />
      <div className="pointer-events-none absolute bottom-[-20%] right-[-10%] h-[600px] w-[600px] rounded-full bg-blue-600/10 blur-[120px]" />

      <div className="max-w-7xl mx-auto relative z-10">
        {/* Header Section */}
        <header className="flex flex-col md:flex-row justify-between items-start md:items-center mb-12 gap-6">
          <div>
            <h1 className="text-4xl md:text-5xl font-bold tracking-tight text-white mb-2 flex items-center gap-3">
              <Layers className="text-indigo-400 w-10 h-10" />
              Court Reporting{' '}
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-indigo-400 to-cyan-400">
                Workflow
              </span>
            </h1>
            <p className="text-slate-400 text-lg">
              Manage transcription jobs, reporters, and editor assignments
              seamlessly.
            </p>
          </div>
          <button
            onClick={() => setIsCreating(!isCreating)}
            className="group relative inline-flex items-center gap-2 px-6 py-3 rounded-full bg-indigo-500/10 border border-indigo-500/30 text-indigo-300 font-medium hover:bg-indigo-500/20 transition-all duration-300 ease-out hover:scale-105 active:scale-95"
          >
            <Plus
              className={`w-5 h-5 transition-transform duration-300 ${isCreating ? 'rotate-45' : ''}`}
            />
            {isCreating ? 'Cancel' : 'New Job'}
            <div className="absolute inset-0 rounded-full opacity-0 group-hover:opacity-100 bg-gradient-to-r from-indigo-500/20 to-cyan-500/20 blur transition-opacity duration-300 -z-10" />
          </button>
        </header>

        {/* Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-12">
          <div className="glass-panel p-6 rounded-3xl border border-white/5 bg-white/5 backdrop-blur-xl relative overflow-hidden group">
            <div className="absolute top-0 right-0 w-32 h-32 bg-blue-500/10 rounded-full blur-3xl -mr-10 -mt-10 transition-all duration-500 group-hover:bg-blue-500/20" />
            <div className="flex items-center gap-4 mb-4">
              <div className="p-3 rounded-2xl bg-blue-500/20 text-blue-400">
                <Briefcase className="w-6 h-6" />
              </div>
              <h3 className="text-slate-400 font-medium">Total Jobs</h3>
            </div>
            <p className="text-4xl font-bold text-white">{jobs.length}</p>
          </div>

          <div className="glass-panel p-6 rounded-3xl border border-white/5 bg-white/5 backdrop-blur-xl relative overflow-hidden group">
            <div className="absolute top-0 right-0 w-32 h-32 bg-emerald-500/10 rounded-full blur-3xl -mr-10 -mt-10 transition-all duration-500 group-hover:bg-emerald-500/20" />
            <div className="flex items-center gap-4 mb-4">
              <div className="p-3 rounded-2xl bg-emerald-500/20 text-emerald-400">
                <CheckCircle className="w-6 h-6" />
              </div>
              <h3 className="text-slate-400 font-medium">Completed</h3>
            </div>
            <p className="text-4xl font-bold text-white">
              {
                jobs.filter((j: { status: string }) => j.status === 'COMPLETED')
                  .length
              }
            </p>
          </div>

          <div className="glass-panel p-6 rounded-3xl border border-white/5 bg-white/5 backdrop-blur-xl relative overflow-hidden group">
            <div className="absolute top-0 right-0 w-32 h-32 bg-purple-500/10 rounded-full blur-3xl -mr-10 -mt-10 transition-all duration-500 group-hover:bg-purple-500/20" />
            <div className="flex items-center gap-4 mb-4">
              <div className="p-3 rounded-2xl bg-purple-500/20 text-purple-400">
                <DollarSign className="w-6 h-6" />
              </div>
              <h3 className="text-slate-400 font-medium">
                Total Payouts (IDR)
              </h3>
            </div>
            <p className="text-4xl font-bold text-white">
              {totalPayouts.toLocaleString()}
            </p>
          </div>
        </div>

        {/* Create Job Form */}
        {isCreating && (
          <div className="mb-12 p-1 rounded-3xl bg-gradient-to-br from-indigo-500/30 via-purple-500/10 to-cyan-500/30 animate-in fade-in slide-in-from-top-4 duration-500">
            <div className="bg-[#0f0f13]/90 backdrop-blur-2xl rounded-[23px] p-8">
              <h2 className="text-2xl font-semibold text-white mb-6 flex items-center gap-2">
                <Sparkles className="w-5 h-5 text-indigo-400" /> Let's create a
                new job
              </h2>
              <form
                onSubmit={handleCreateJob}
                className="grid grid-cols-1 md:grid-cols-4 gap-6"
              >
                <div className="md:col-span-2 space-y-2">
                  <label className="text-sm font-medium text-slate-400">
                    Case Name
                  </label>
                  <input
                    required
                    name="caseName"
                    placeholder="e.g. State vs. Smith"
                    onChange={handleChange}
                    className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/50 transition-all"
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-medium text-slate-400">
                    Duration (mins)
                  </label>
                  <input
                    required
                    type="number"
                    name="duration"
                    min="1"
                    placeholder="120"
                    onChange={handleChange}
                    className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/50 transition-all"
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-medium text-slate-400">
                    Location Type
                  </label>
                  <select
                    name="locationType"
                    value={selectedJob.locationType}
                    onChange={handleChange}
                    className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-white focus:outline-none focus:ring-2 focus:ring-indigo-500/50 transition-all appearance-none"
                  >
                    <option value="physical" className="bg-[#1a1a24]">
                      Physical
                    </option>
                    <option value="remote" className="bg-[#1a1a24]">
                      Remote
                    </option>
                  </select>
                </div>
                {selectedJob.locationType === 'physical' && (
                  <div className="space-y-2">
                    <label className="text-sm font-medium text-slate-400">
                      Location Name
                    </label>
                    <input
                      type="text"
                      name="locationName"
                      placeholder="Jakarta"
                      onChange={handleChange}
                      className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/50 transition-all"
                    />
                  </div>
                )}
                <div className="md:col-span-4 flex justify-end mt-2">
                  <button
                    disabled={loading}
                    type="submit"
                    className="px-8 py-3 rounded-xl bg-gradient-to-r from-indigo-500 to-cyan-500 text-white font-medium hover:from-indigo-400 hover:to-cyan-400 transition-all duration-300 shadow-[0_0_20px_rgba(99,102,241,0.3)] hover:shadow-[0_0_30px_rgba(99,102,241,0.5)] disabled:opacity-50"
                  >
                    {loading ? 'Creating...' : 'Create Job'}
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        {/* Jobs List */}
        <div className="space-y-4">
          <h2 className="text-2xl font-semibold text-white mb-6 flex items-center gap-2">
            <FileText className="w-5 h-5 text-indigo-400" /> Active Jobs
          </h2>

          {jobs.length === 0 ? (
            <div className="text-center py-20 border border-dashed border-white/10 rounded-3xl bg-white/5">
              <p className="text-slate-400">
                No jobs found. Create one to get started!
              </p>
            </div>
          ) : (
            jobs.map((job: any) => (
              <div
                key={job.id}
                className="group p-6 rounded-2xl bg-white/[0.02] border border-white/5 hover:bg-white/[0.04] hover:border-white/10 transition-all duration-300 grid grid-cols-1 md:grid-cols-12 gap-6 items-center"
              >
                {/* Info */}
                <div className="md:col-span-4 space-y-2">
                  <div className="flex items-center gap-3">
                    <h3 className="text-lg font-medium text-white">
                      {job.caseName}
                    </h3>
                    <span
                      className={`px-3 py-1 rounded-full text-xs font-semibold border ${statusColors[job.status]}`}
                    >
                      {job.status}
                    </span>
                  </div>
                  <div className="flex items-center gap-4 text-sm text-slate-400">
                    <span className="flex items-center gap-1">
                      <Clock className="w-4 h-4" /> {job.duration}m
                    </span>
                    <span className="flex items-center gap-1 capitalize">
                      <MapPin className="w-4 h-4" /> {job.locationType}
                    </span>
                    {job.locationType === 'physical' && (
                      <span className="flex items-center gap-1 capitalize">
                        <MapPinned className="w-4 h-4" /> {job.locationName}
                      </span>
                    )}
                  </div>
                </div>

                {/* Assignments */}
                <div className="md:col-span-5 grid grid-cols-2 gap-4">
                  {/* Reporter */}
                  <div className="bg-black/20 rounded-xl p-3 border border-white/5">
                    <p className="text-xs text-slate-500 mb-2 font-medium">
                      REPORTER
                    </p>
                    {job.reporterId ? (
                      <div className="flex items-center gap-2 text-sm text-slate-300">
                        <User className="w-4 h-4 text-indigo-400" />{' '}
                        {job.reporter?.name}
                      </div>
                    ) : (
                      <select
                        onChange={(e) =>
                          handleAssignReporter(job.id, e.target.value)
                        }
                        className="w-full bg-white/5 border border-white/10 rounded-lg px-2 py-1.5 text-sm text-slate-300 focus:outline-none"
                        defaultValue=""
                      >
                        <option value="" disabled className="bg-[#1a1a24]">
                          Assign Reporter...
                        </option>
                        {reporters
                          .filter((r: any) => r.availability)
                          .sort((a: any, b: any) => {
                            if (job.locationType === 'physical') {
                              const aMatch =
                                a.locationName === job.locationName ? 1 : 0
                              const bMatch =
                                b.locationName === job.locationName ? 1 : 0
                              return bMatch - aMatch
                            }
                            return 0
                          })
                          .map((r: any) => (
                            <option
                              key={r.id}
                              value={r.id}
                              className="bg-[#1a1a24]"
                            >
                              {r.name} ({r.locationName})
                              {job.locationType === 'physical' &&
                              r.locationName === job.locationName
                                ? ' (Recommended)'
                                : ''}
                            </option>
                          ))}
                      </select>
                    )}
                  </div>

                  {/* Editor */}
                  <div className="bg-black/20 rounded-xl p-3 border border-white/5">
                    <p className="text-xs text-slate-500 mb-2 font-medium">
                      EDITOR
                    </p>
                    {job.editorId ? (
                      <div className="flex items-center gap-2 text-sm text-slate-300">
                        <User className="w-4 h-4 text-cyan-400" />{' '}
                        {job.editor?.name}
                      </div>
                    ) : (
                      <select
                        onChange={(e) =>
                          handleAssignEditor(job.id, e.target.value)
                        }
                        className="w-full bg-white/5 border border-white/10 rounded-lg px-2 py-1.5 text-sm text-slate-300 focus:outline-none"
                        defaultValue=""
                        disabled={!job.reporterId}
                      >
                        <option value="" disabled className="bg-[#1a1a24]">
                          {!job.reporterId
                            ? 'Waiting for reporter'
                            : 'Assign Editor...'}
                        </option>
                        {editors.map((ed: any) => (
                          <option
                            key={ed.id}
                            value={ed.id}
                            className="bg-[#1a1a24]"
                          >
                            {ed.name}
                          </option>
                        ))}
                      </select>
                    )}
                  </div>
                </div>

                {/* Actions & Payout */}
                <div className="md:col-span-3 flex flex-col items-end gap-3">
                  <div className="text-right">
                    <p className="text-xs text-slate-500 font-medium mb-1">
                      TOTAL PAYOUT
                    </p>
                    <p className="text-lg font-bold text-emerald-400">
                      IDR {job.payouts?.total.toLocaleString()}
                    </p>
                  </div>

                  {job.status === 'REVIEWED' && (
                    <button
                      onClick={() => handleUpdateStatus(job.id, 'COMPLETED')}
                      className="bg-indigo-500/10 border border-indigo-500/30 text-indigo-300 rounded-lg px-3 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/50 transition-all cursor-pointer"
                    >
                      Mark as Completed
                    </button>
                  )}
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </main>
  )
}
